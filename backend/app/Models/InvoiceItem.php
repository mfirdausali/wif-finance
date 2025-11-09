<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InvoiceItem extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'invoice_id',
        'description',
        'amount_myr',
        'line_order',
        'created_at',
    ];

    protected $casts = [
        'amount_myr' => 'decimal:2',
        'created_at' => 'datetime',
    ];

    /**
     * Get the invoice for this item
     */
    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
