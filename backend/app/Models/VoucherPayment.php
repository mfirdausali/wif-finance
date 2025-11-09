<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VoucherPayment extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'voucher_id',
        'payment_date',
        'cash_paid_functional',
        'fx_gain_loss',
        'payment_method',
        'notes',
        'created_at',
    ];

    protected $casts = [
        'payment_date' => 'date',
        'cash_paid_functional' => 'decimal:2',
        'fx_gain_loss' => 'decimal:2',
        'created_at' => 'datetime',
    ];

    /**
     * Get the voucher for this payment
     */
    public function voucher(): BelongsTo
    {
        return $this->belongsTo(PaymentVoucher::class, 'voucher_id');
    }

    /**
     * Calculate FX gain/loss
     * Positive = Gain (paid less MYR than booked)
     * Negative = Loss (paid more MYR than booked)
     */
    public static function calculateFxGainLoss(float $amountFunctional, float $cashPaidFunctional): float
    {
        return $amountFunctional - $cashPaidFunctional;
    }
}
