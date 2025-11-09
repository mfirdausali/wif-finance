<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Quotation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class InvoiceController extends Controller
{
    /**
     * Get all invoices
     */
    public function index(Request $request): JsonResponse
    {
        $query = Invoice::with('items');

        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $invoices = $query->orderBy('invoice_date', 'desc')->get();

        return response()->json([
            'invoices' => $invoices,
        ]);
    }

    /**
     * Get a specific invoice
     */
    public function show(int $id): JsonResponse
    {
        $invoice = Invoice::with(['items', 'quotation'])->find($id);

        if (!$invoice) {
            return response()->json([
                'message' => 'Invoice not found',
            ], 404);
        }

        return response()->json([
            'invoice' => $invoice,
        ]);
    }

    /**
     * Convert a quotation to an invoice (FR-4)
     */
    public function createFromQuotation(Request $request, int $quotationId): JsonResponse
    {
        $quotation = Quotation::with('items')->find($quotationId);

        if (!$quotation) {
            return response()->json([
                'message' => 'Quotation not found',
            ], 404);
        }

        if ($quotation->status === 'invoiced') {
            return response()->json([
                'message' => 'This quotation has already been invoiced',
            ], 422);
        }

        $validator = Validator::make($request->all(), [
            'invoice_number' => 'required|string|max:50|unique:invoices',
            'invoice_date' => 'required|date',
            'payment_due_date' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        DB::beginTransaction();

        try {
            // Create invoice from quotation
            $invoice = Invoice::create([
                'quotation_id' => $quotation->id,
                'invoice_number' => $request->input('invoice_number'),
                'invoice_date' => $request->input('invoice_date'),
                'total_myr' => $quotation->total_myr_sales,
                'status' => 'unpaid',
                'customer_name' => $quotation->customer_name,
                'customer_email' => $quotation->customer_email,
                'payment_due_date' => $request->input('payment_due_date'),
                'notes' => $request->input('notes'),
            ]);

            // Copy quotation items to invoice items
            foreach ($quotation->items as $index => $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'description' => $item->description,
                    'amount_myr' => $item->amount_myr * (1 + ($quotation->markup_percentage / 100)),
                    'line_order' => $index,
                    'created_at' => now(),
                ]);
            }

            // Mark quotation as invoiced
            $quotation->markAsInvoiced();

            DB::commit();

            $invoice->load('items');

            return response()->json([
                'message' => 'Invoice created successfully from quotation',
                'invoice' => $invoice,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Failed to create invoice',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Create a standalone invoice (not from quotation)
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'invoice_number' => 'required|string|max:50|unique:invoices',
            'invoice_date' => 'required|date',
            'customer_name' => 'required|string|max:255',
            'customer_email' => 'nullable|email|max:255',
            'payment_due_date' => 'nullable|date',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string',
            'items.*.amount_myr' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        DB::beginTransaction();

        try {
            // Calculate total
            $totalMyr = 0;
            foreach ($request->input('items') as $item) {
                $totalMyr += (float) $item['amount_myr'];
            }

            // Create invoice
            $invoice = Invoice::create([
                'quotation_id' => null,
                'invoice_number' => $request->input('invoice_number'),
                'invoice_date' => $request->input('invoice_date'),
                'total_myr' => $totalMyr,
                'status' => 'unpaid',
                'customer_name' => $request->input('customer_name'),
                'customer_email' => $request->input('customer_email'),
                'payment_due_date' => $request->input('payment_due_date'),
                'notes' => $request->input('notes'),
            ]);

            // Create invoice items
            foreach ($request->input('items') as $index => $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'description' => $item['description'],
                    'amount_myr' => (float) $item['amount_myr'],
                    'line_order' => $index,
                    'created_at' => now(),
                ]);
            }

            DB::commit();

            $invoice->load('items');

            return response()->json([
                'message' => 'Invoice created successfully',
                'invoice' => $invoice,
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Failed to create invoice',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update invoice status
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $invoice = Invoice::find($id);

        if (!$invoice) {
            return response()->json([
                'message' => 'Invoice not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:unpaid,paid,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $invoice->update(['status' => $request->input('status')]);

        return response()->json([
            'message' => 'Invoice status updated successfully',
            'invoice' => $invoice,
        ]);
    }

    /**
     * Delete an invoice
     */
    public function destroy(int $id): JsonResponse
    {
        $invoice = Invoice::find($id);

        if (!$invoice) {
            return response()->json([
                'message' => 'Invoice not found',
            ], 404);
        }

        if ($invoice->isPaid()) {
            return response()->json([
                'message' => 'Cannot delete a paid invoice',
            ], 422);
        }

        $invoice->delete();

        return response()->json([
            'message' => 'Invoice deleted successfully',
        ]);
    }
}
