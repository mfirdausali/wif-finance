<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Quotation extends Model
{
    protected $fillable = [
        'quote_number',
        'quote_date',
        'admin_rate',
        'total_jpy',
        'total_myr_cost',
        'markup_percentage',
        'total_myr_sales',
        'status',
        'customer_name',
        'customer_email',
        'notes',
    ];

    protected $casts = [
        'quote_date' => 'date',
        'admin_rate' => 'decimal:6',
        'total_jpy' => 'decimal:2',
        'total_myr_cost' => 'decimal:2',
        'markup_percentage' => 'decimal:2',
        'total_myr_sales' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get all items for this quotation
     */
    public function items(): HasMany
    {
        return $this->hasMany(QuotationItem::class)->orderBy('line_order');
    }

    /**
     * Get the invoice created from this quotation
     */
    public function invoice(): HasOne
    {
        return $this->hasOne(Invoice::class);
    }

    /**
     * Calculate totals based on items
     */
    public function calculateTotals(): void
    {
        $totalJpy = $this->items->sum('amount_jpy');
        $totalMyrCost = $this->items->sum('amount_myr');

        $this->total_jpy = $totalJpy;
        $this->total_myr_cost = $totalMyrCost;
        $this->total_myr_sales = $totalMyrCost * (1 + ($this->markup_percentage / 100));
        $this->save();
    }

    /**
     * Mark quotation as invoiced
     */
    public function markAsInvoiced(): void
    {
        $this->update(['status' => 'invoiced']);
    }
}
