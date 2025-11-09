<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vendor extends Model
{
    protected $fillable = [
        'name',
        'country',
        'contact_email',
        'contact_phone',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get all payment vouchers for this vendor
     */
    public function paymentVouchers(): HasMany
    {
        return $this->hasMany(PaymentVoucher::class);
    }
}
