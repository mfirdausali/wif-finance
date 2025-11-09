<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentVoucher extends Model
{
    protected $fillable = [
        'vendor_id',
        'bill_date',
        'amount_foreign',
        'spot_rate',
        'amount_functional',
        'status',
        'notes',
    ];

    protected $casts = [
        'bill_date' => 'date',
        'amount_foreign' => 'decimal:2',
        'spot_rate' => 'decimal:6',
        'amount_functional' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the vendor for this voucher
     */
    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    /**
     * Get all payments for this voucher
     */
    public function payments(): HasMany
    {
        return $this->hasMany(VoucherPayment::class, 'voucher_id');
    }

    /**
     * Mark voucher as paid
     */
    public function markAsPaid(): void
    {
        $this->update(['status' => 'paid']);
    }

    /**
     * Check if voucher is paid
     */
    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }
}
