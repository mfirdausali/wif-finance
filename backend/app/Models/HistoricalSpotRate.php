<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HistoricalSpotRate extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'rate_date',
        'rate',
        'created_at',
    ];

    protected $casts = [
        'rate_date' => 'date',
        'rate' => 'decimal:6',
        'created_at' => 'datetime',
    ];

    /**
     * Get rate for a specific date
     */
    public static function getRateForDate(string $date): ?float
    {
        $spotRate = self::where('rate_date', $date)->first();
        return $spotRate ? (float) $spotRate->rate : null;
    }

    /**
     * Create or update a spot rate for a date
     */
    public static function setRateForDate(string $date, float $rate): self
    {
        return self::updateOrCreate(
            ['rate_date' => $date],
            ['rate' => $rate, 'created_at' => now()]
        );
    }
}
