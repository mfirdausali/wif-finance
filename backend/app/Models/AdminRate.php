<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdminRate extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'rate',
        'updated_at',
    ];

    protected $casts = [
        'rate' => 'decimal:6',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the current admin rate
     */
    public static function getCurrentRate(): ?float
    {
        $adminRate = self::first();
        return $adminRate ? (float) $adminRate->rate : null;
    }

    /**
     * Update the admin rate
     */
    public static function updateRate(float $rate): void
    {
        $adminRate = self::first();
        if ($adminRate) {
            $adminRate->update([
                'rate' => $rate,
                'updated_at' => now(),
            ]);
        } else {
            self::create([
                'rate' => $rate,
                'updated_at' => now(),
            ]);
        }
    }
}
