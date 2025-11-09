<?php

namespace App\Http\Controllers;

use App\Models\PaymentVoucher;
use App\Models\VoucherPayment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class VoucherPaymentController extends Controller
{
    /**
     * Record a payment for a voucher
     * CRITICAL: Calculates FX Gain/Loss
     */
    public function store(Request $request, int $voucherId): JsonResponse
    {
        $voucher = PaymentVoucher::find($voucherId);

        if (!$voucher) {
            return response()->json([
                'message' => 'Payment voucher not found',
            ], 404);
        }

        if ($voucher->isPaid()) {
            return response()->json([
                'message' => 'This voucher has already been paid',
            ], 422);
        }

        $validator = Validator::make($request->all(), [
            'payment_date' => 'required|date',
            'cash_paid_functional' => 'required|numeric|min:0',
            'payment_method' => 'nullable|string|max:50',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $cashPaidFunctional = (float) $request->input('cash_paid_functional');

        // CRITICAL: Calculate FX Gain/Loss
        // Positive = Gain (paid less MYR than booked)
        // Negative = Loss (paid more MYR than booked)
        $fxGainLoss = VoucherPayment::calculateFxGainLoss(
            (float) $voucher->amount_functional,
            $cashPaidFunctional
        );

        DB::beginTransaction();

        try {
            // Create the payment record
            $payment = VoucherPayment::create([
                'voucher_id' => $voucherId,
                'payment_date' => $request->input('payment_date'),
                'cash_paid_functional' => $cashPaidFunctional,
                'fx_gain_loss' => $fxGainLoss,
                'payment_method' => $request->input('payment_method'),
                'notes' => $request->input('notes'),
                'created_at' => now(),
            ]);

            // Mark voucher as paid
            $voucher->markAsPaid();

            DB::commit();

            return response()->json([
                'message' => 'Payment recorded successfully',
                'payment' => [
                    'id' => $payment->id,
                    'voucher_id' => $payment->voucher_id,
                    'payment_date' => $payment->payment_date->format('Y-m-d'),
                    'cash_paid_functional' => (float) $payment->cash_paid_functional,
                    'fx_gain_loss' => (float) $payment->fx_gain_loss,
                    'payment_method' => $payment->payment_method,
                    'notes' => $payment->notes,
                ],
                'fx_summary' => [
                    'amount_booked' => (float) $voucher->amount_functional,
                    'amount_paid' => $cashPaidFunctional,
                    'fx_gain_loss' => $fxGainLoss,
                    'result' => $fxGainLoss > 0 ? 'FX Gain' : ($fxGainLoss < 0 ? 'FX Loss' : 'No FX Impact'),
                ],
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Failed to record payment',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get all payments for a voucher
     */
    public function index(int $voucherId): JsonResponse
    {
        $voucher = PaymentVoucher::find($voucherId);

        if (!$voucher) {
            return response()->json([
                'message' => 'Payment voucher not found',
            ], 404);
        }

        $payments = $voucher->payments;

        return response()->json([
            'payments' => $payments->map(fn($p) => [
                'id' => $p->id,
                'payment_date' => $p->payment_date->format('Y-m-d'),
                'cash_paid_functional' => (float) $p->cash_paid_functional,
                'fx_gain_loss' => (float) $p->fx_gain_loss,
                'payment_method' => $p->payment_method,
                'notes' => $p->notes,
                'created_at' => $p->created_at,
            ]),
        ]);
    }
}
