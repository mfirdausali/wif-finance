<?php

namespace App\Http\Controllers;

use App\Models\AdminRate;
use App\Models\Quotation;
use App\Models\QuotationItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class QuotationController extends Controller
{
    /**
     * Get all quotations
     */
    public function index(Request $request): JsonResponse
    {
        $query = Quotation::with('items');

        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $quotations = $query->orderBy('quote_date', 'desc')->get();

        return response()->json([
            'quotations' => $quotations,
        ]);
    }

    /**
     * Get a specific quotation
     */
    public function show(int $id): JsonResponse
    {
        $quotation = Quotation::with(['items', 'invoice'])->find($id);

        if (!$quotation) {
            return response()->json([
                'message' => 'Quotation not found',
            ], 404);
        }

        return response()->json([
            'quotation' => $quotation,
        ]);
    }

    /**
     * Create a new quotation
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'quote_number' => 'required|string|max:50|unique:quotations',
            'quote_date' => 'required|date',
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'nullable|email|max:255',
            'markup_percentage' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string',
            'items.*.amount_jpy' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Get current admin rate
        $adminRate = AdminRate::getCurrentRate();

        if ($adminRate === null) {
            return response()->json([
                'message' => 'Admin rate not set. Please configure the admin rate first.',
            ], 422);
        }

        DB::beginTransaction();

        try {
            // Calculate totals
            $totalJpy = 0;
            $totalMyrCost = 0;

            foreach ($request->input('items') as $item) {
                $amountJpy = (float) $item['amount_jpy'];
                $totalJpy += $amountJpy;
                $totalMyrCost += $amountJpy * $adminRate;
            }

            $markupPercentage = (float) $request->input('markup_percentage');
            $totalMyrSales = $totalMyrCost * (1 + ($markupPercentage / 100));

            // Create quotation
            $quotation = Quotation::create([
                'quote_number' => $request->input('quote_number'),
                'quote_date' => $request->input('quote_date'),
                'admin_rate' => $adminRate,
                'total_jpy' => $totalJpy,
                'total_myr_cost' => $totalMyrCost,
                'markup_percentage' => $markupPercentage,
                'total_myr_sales' => $totalMyrSales,
                'status' => 'draft',
                'customer_name' => $request->input('customer_name'),
                'customer_email' => $request->input('customer_email'),
                'notes' => $request->input('notes'),
            ]);

            // Create quotation items
            foreach ($request->input('items') as $index => $item) {
                $amountJpy = (float) $item['amount_jpy'];
                $amountMyr = $amountJpy * $adminRate;

                QuotationItem::create([
                    'quotation_id' => $quotation->id,
                    'description' => $item['description'],
                    'amount_jpy' => $amountJpy,
                    'amount_myr' => $amountMyr,
                    'line_order' => $index,
                    'created_at' => now(),
                ]);
            }

            DB::commit();

            $quotation->load('items');

            return response()->json([
                'message' => 'Quotation created successfully',
                'quotation' => $quotation,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Failed to create quotation',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update quotation status
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $quotation = Quotation::find($id);

        if (!$quotation) {
            return response()->json([
                'message' => 'Quotation not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:draft,sent,accepted,rejected,invoiced',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $quotation->update(['status' => $request->input('status')]);

        return response()->json([
            'message' => 'Quotation status updated successfully',
            'quotation' => $quotation,
        ]);
    }

    /**
     * Delete a quotation
     */
    public function destroy(int $id): JsonResponse
    {
        $quotation = Quotation::find($id);

        if (!$quotation) {
            return response()->json([
                'message' => 'Quotation not found',
            ], 404);
        }

        if ($quotation->status === 'invoiced') {
            return response()->json([
                'message' => 'Cannot delete a quotation that has been invoiced',
            ], 422);
        }

        $quotation->delete();

        return response()->json([
            'message' => 'Quotation deleted successfully',
        ]);
    }
}
