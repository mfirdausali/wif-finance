<?php

namespace App\Http\Controllers;

use App\Models\HistoricalSpotRate;
use App\Models\PaymentVoucher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentVoucherController extends Controller
{
    /**
     * Get all payment vouchers
     */
    public function index(Request $request): JsonResponse
    {
        $query = PaymentVoucher::with('vendor');

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $vouchers = $query->orderBy('bill_date', 'desc')->get();

        return response()->json([
            'vouchers' => $vouchers->map(fn($v) => [
                'id' => $v->id,
                'vendor' => $v->vendor,
                'bill_date' => $v->bill_date->format('Y-m-d'),
                'amount_foreign' => (float) $v->amount_foreign,
                'spot_rate' => (float) $v->spot_rate,
                'amount_functional' => (float) $v->amount_functional,
                'status' => $v->status,
                'notes' => $v->notes,
                'created_at' => $v->created_at,
            ]),
        ]);
    }

    /**
     * Get a specific payment voucher
     */
    public function show(int $id): JsonResponse
    {
        $voucher = PaymentVoucher::with(['vendor', 'payments'])->find($id);

        if (!$voucher) {
            return response()->json([
                'message' => 'Payment voucher not found',
            ], 404);
        }

        return response()->json([
            'voucher' => [
                'id' => $voucher->id,
                'vendor' => $voucher->vendor,
                'bill_date' => $voucher->bill_date->format('Y-m-d'),
                'amount_foreign' => (float) $voucher->amount_foreign,
                'spot_rate' => (float) $voucher->spot_rate,
                'amount_functional' => (float) $voucher->amount_functional,
                'status' => $voucher->status,
                'notes' => $voucher->notes,
                'payments' => $voucher->payments,
                'created_at' => $voucher->created_at,
            ],
        ]);
    }

    /**
     * Create a new payment voucher
     * CRITICAL: Must look up spot rate for bill_date
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'vendor_id' => 'required|exists:vendors,id',
            'bill_date' => 'required|date',
            'amount_foreign' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        // CRITICAL: Look up spot rate for bill_date
        $billDate = $request->input('bill_date');
        $spotRate = HistoricalSpotRate::getRateForDate($billDate);

        if ($spotRate === null) {
            return response()->json([
                'message' => "No spot rate found for date: {$billDate}. Please add the spot rate first.",
            ], 422);
        }

        // Calculate MYR amount
        $amountForeign = (float) $request->input('amount_foreign');
        $amountFunctional = $amountForeign * $spotRate;

        $voucher = PaymentVoucher::create([
            'vendor_id' => $request->input('vendor_id'),
            'bill_date' => $billDate,
            'amount_foreign' => $amountForeign,
            'spot_rate' => $spotRate,
            'amount_functional' => $amountFunctional,
            'status' => 'unpaid',
            'notes' => $request->input('notes'),
        ]);

        $voucher->load('vendor');

        return response()->json([
            'message' => 'Payment voucher created successfully',
            'voucher' => [
                'id' => $voucher->id,
                'vendor' => $voucher->vendor,
                'bill_date' => $voucher->bill_date->format('Y-m-d'),
                'amount_foreign' => (float) $voucher->amount_foreign,
                'spot_rate' => (float) $voucher->spot_rate,
                'amount_functional' => (float) $voucher->amount_functional,
                'status' => $voucher->status,
                'notes' => $voucher->notes,
            ],
        ], 201);
    }

    /**
     * Update a payment voucher
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $voucher = PaymentVoucher::find($id);

        if (!$voucher) {
            return response()->json([
                'message' => 'Payment voucher not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'notes' => 'nullable|string',
            'status' => 'sometimes|in:unpaid,paid',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $voucher->update($request->only(['notes', 'status']));

        return response()->json([
            'message' => 'Payment voucher updated successfully',
            'voucher' => $voucher,
        ]);
    }

    /**
     * Delete a payment voucher
     */
    public function destroy(int $id): JsonResponse
    {
        $voucher = PaymentVoucher::find($id);

        if (!$voucher) {
            return response()->json([
                'message' => 'Payment voucher not found',
            ], 404);
        }

        if ($voucher->isPaid()) {
            return response()->json([
                'message' => 'Cannot delete a paid voucher',
            ], 422);
        }

        $voucher->delete();

        return response()->json([
            'message' => 'Payment voucher deleted successfully',
        ]);
    }
}
