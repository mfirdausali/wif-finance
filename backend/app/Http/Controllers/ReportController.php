<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\PaymentVoucher;
use App\Models\VoucherPayment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * Profitability Report (FR-6.1)
     * Revenue - COGS + FX Gain/Loss = Gross Profit
     */
    public function profitability(Request $request): JsonResponse
    {
        // Filter by date range if provided
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        // Revenue: Sum of all invoices
        $revenueQuery = Invoice::where('status', '!=', 'cancelled');
        if ($startDate) {
            $revenueQuery->where('invoice_date', '>=', $startDate);
        }
        if ($endDate) {
            $revenueQuery->where('invoice_date', '<=', $endDate);
        }
        $totalRevenue = (float) $revenueQuery->sum('total_myr');

        // COGS: Sum of all payment vouchers (at spot rate cost)
        $cogsQuery = PaymentVoucher::query();
        if ($startDate) {
            $cogsQuery->where('bill_date', '>=', $startDate);
        }
        if ($endDate) {
            $cogsQuery->where('bill_date', '<=', $endDate);
        }
        $totalCogs = (float) $cogsQuery->sum('amount_functional');

        // FX Gain/Loss: Sum of all voucher payments
        $fxQuery = VoucherPayment::query();
        if ($startDate || $endDate) {
            $fxQuery->whereHas('voucher', function ($q) use ($startDate, $endDate) {
                if ($startDate) {
                    $q->where('bill_date', '>=', $startDate);
                }
                if ($endDate) {
                    $q->where('bill_date', '<=', $endDate);
                }
            });
        }
        $totalFxGainLoss = (float) $fxQuery->sum('fx_gain_loss');

        // Calculate gross profit
        $grossProfit = $totalRevenue - $totalCogs + $totalFxGainLoss;

        // Get detailed breakdowns
        $invoices = Invoice::where('status', '!=', 'cancelled')
            ->when($startDate, fn($q) => $q->where('invoice_date', '>=', $startDate))
            ->when($endDate, fn($q) => $q->where('invoice_date', '<=', $endDate))
            ->orderBy('invoice_date', 'desc')
            ->get(['id', 'invoice_number', 'invoice_date', 'customer_name', 'total_myr', 'status']);

        $vouchers = PaymentVoucher::with('vendor')
            ->when($startDate, fn($q) => $q->where('bill_date', '>=', $startDate))
            ->when($endDate, fn($q) => $q->where('bill_date', '<=', $endDate))
            ->orderBy('bill_date', 'desc')
            ->get(['id', 'vendor_id', 'bill_date', 'amount_foreign', 'spot_rate', 'amount_functional', 'status']);

        $fxTransactions = VoucherPayment::with('voucher.vendor')
            ->when($startDate || $endDate, function ($q) use ($startDate, $endDate) {
                $q->whereHas('voucher', function ($subQ) use ($startDate, $endDate) {
                    if ($startDate) {
                        $subQ->where('bill_date', '>=', $startDate);
                    }
                    if ($endDate) {
                        $subQ->where('bill_date', '<=', $endDate);
                    }
                });
            })
            ->orderBy('payment_date', 'desc')
            ->get();

        return response()->json([
            'summary' => [
                'total_revenue' => $totalRevenue,
                'total_cogs' => $totalCogs,
                'total_fx_gain_loss' => $totalFxGainLoss,
                'fx_result' => $totalFxGainLoss > 0 ? 'Net FX Gain' : ($totalFxGainLoss < 0 ? 'Net FX Loss' : 'No FX Impact'),
                'gross_profit' => $grossProfit,
                'profit_margin_percentage' => $totalRevenue > 0 ? round(($grossProfit / $totalRevenue) * 100, 2) : 0,
            ],
            'details' => [
                'invoices' => $invoices,
                'vouchers' => $vouchers->map(fn($v) => [
                    'id' => $v->id,
                    'vendor' => $v->vendor->name,
                    'bill_date' => $v->bill_date->format('Y-m-d'),
                    'amount_jpy' => (float) $v->amount_foreign,
                    'spot_rate' => (float) $v->spot_rate,
                    'amount_myr' => (float) $v->amount_functional,
                    'status' => $v->status,
                ]),
                'fx_transactions' => $fxTransactions->map(fn($fx) => [
                    'id' => $fx->id,
                    'vendor' => $fx->voucher->vendor->name,
                    'payment_date' => $fx->payment_date->format('Y-m-d'),
                    'booked_amount' => (float) $fx->voucher->amount_functional,
                    'paid_amount' => (float) $fx->cash_paid_functional,
                    'fx_gain_loss' => (float) $fx->fx_gain_loss,
                    'result' => $fx->fx_gain_loss > 0 ? 'Gain' : ($fx->fx_gain_loss < 0 ? 'Loss' : 'Neutral'),
                ]),
            ],
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
        ]);
    }

    /**
     * FX Buffer Report (FR-6.2)
     * Compare Admin Rate Cost vs Spot Rate Cost
     */
    public function fxBuffer(Request $request): JsonResponse
    {
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');

        // Get quotations with their admin rate costs
        $quotations = DB::table('quotations')
            ->select([
                'id',
                'quote_number',
                'quote_date',
                'customer_name',
                'admin_rate',
                'total_jpy',
                'total_myr_cost',
                'total_myr_sales',
                'status',
            ])
            ->when($startDate, fn($q) => $q->where('quote_date', '>=', $startDate))
            ->when($endDate, fn($q) => $q->where('quote_date', '<=', $endDate))
            ->orderBy('quote_date', 'desc')
            ->get();

        // Get payment vouchers with their spot rate costs
        $vouchers = DB::table('payment_vouchers as pv')
            ->join('vendors as v', 'pv.vendor_id', '=', 'v.id')
            ->select([
                'pv.id',
                'v.name as vendor_name',
                'pv.bill_date',
                'pv.amount_foreign',
                'pv.spot_rate',
                'pv.amount_functional',
            ])
            ->when($startDate, fn($q) => $q->where('pv.bill_date', '>=', $startDate))
            ->when($endDate, fn($q) => $q->where('pv.bill_date', '<=', $endDate))
            ->orderBy('pv.bill_date', 'desc')
            ->get();

        // Calculate summary statistics
        $totalQuotedJpy = $quotations->sum('total_jpy');
        $totalQuotedMyrCost = $quotations->sum('total_myr_cost');
        $avgAdminRate = $totalQuotedJpy > 0 ? $totalQuotedMyrCost / $totalQuotedJpy : 0;

        $totalVoucherJpy = $vouchers->sum('amount_foreign');
        $totalVoucherMyrCost = $vouchers->sum('amount_functional');
        $avgSpotRate = $totalVoucherJpy > 0 ? $totalVoucherMyrCost / $totalVoucherJpy : 0;

        // Calculate buffer (difference between admin rate and spot rate costs)
        $fxBuffer = $totalQuotedMyrCost - $totalVoucherMyrCost;
        $bufferPercentage = $totalVoucherMyrCost > 0 ? round(($fxBuffer / $totalVoucherMyrCost) * 100, 2) : 0;

        return response()->json([
            'summary' => [
                'total_quoted_jpy' => $totalQuotedJpy,
                'total_quoted_myr_cost' => $totalQuotedMyrCost,
                'avg_admin_rate' => round($avgAdminRate, 6),
                'total_voucher_jpy' => $totalVoucherJpy,
                'total_voucher_myr_cost' => $totalVoucherMyrCost,
                'avg_spot_rate' => round($avgSpotRate, 6),
                'fx_buffer' => $fxBuffer,
                'buffer_percentage' => $bufferPercentage,
                'interpretation' => $fxBuffer > 0
                    ? "Admin rate provides a {$bufferPercentage}% safety buffer"
                    : ($fxBuffer < 0
                        ? "Warning: Spot rates are higher than admin rate by {$bufferPercentage}%"
                        : "Admin rate matches spot rate exactly"),
            ],
            'details' => [
                'quotations' => $quotations,
                'vouchers' => $vouchers,
            ],
            'filters' => [
                'start_date' => $startDate,
                'end_date' => $endDate,
            ],
        ]);
    }

    /**
     * Dashboard summary
     */
    public function dashboard(): JsonResponse
    {
        $totalRevenue = (float) Invoice::where('status', '!=', 'cancelled')->sum('total_myr');
        $totalCogs = (float) PaymentVoucher::sum('amount_functional');
        $totalFxGainLoss = (float) VoucherPayment::sum('fx_gain_loss');
        $grossProfit = $totalRevenue - $totalCogs + $totalFxGainLoss;

        $unpaidVouchersCount = PaymentVoucher::where('status', 'unpaid')->count();
        $unpaidVouchersTotal = (float) PaymentVoucher::where('status', 'unpaid')->sum('amount_functional');

        $unpaidInvoicesCount = Invoice::where('status', 'unpaid')->count();
        $unpaidInvoicesTotal = (float) Invoice::where('status', 'unpaid')->sum('total_myr');

        $pendingQuotations = DB::table('quotations')
            ->whereIn('status', ['draft', 'sent'])
            ->count();

        return response()->json([
            'financial_summary' => [
                'total_revenue' => $totalRevenue,
                'total_cogs' => $totalCogs,
                'total_fx_gain_loss' => $totalFxGainLoss,
                'gross_profit' => $grossProfit,
            ],
            'operational_summary' => [
                'unpaid_vouchers' => [
                    'count' => $unpaidVouchersCount,
                    'total_myr' => $unpaidVouchersTotal,
                ],
                'unpaid_invoices' => [
                    'count' => $unpaidInvoicesCount,
                    'total_myr' => $unpaidInvoicesTotal,
                ],
                'pending_quotations' => $pendingQuotations,
            ],
        ]);
    }
}
