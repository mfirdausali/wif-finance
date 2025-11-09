<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuotationItem extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'quotation_id',
        'description',
        'amount_jpy',
        'amount_myr',
        'line_order',
        'created_at',
    ];

    protected $casts = [
        'amount_jpy' => 'decimal:2',
        'amount_myr' => 'decimal:2',
        'created_at' => 'datetime',
    ];

    /**
     * Get the quotation for this item
     */
    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
    }
}
