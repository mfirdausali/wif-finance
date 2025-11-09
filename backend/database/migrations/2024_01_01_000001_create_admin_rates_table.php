<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admin_rates', function (Blueprint $table) {
            $table->id();
            $table->decimal('rate', 10, 6);
            $table->timestamp('updated_at')->useCurrent();
        });

        // Insert default admin rate (100 JPY = 3.00 MYR, so 1 JPY = 0.03 MYR)
        DB::table('admin_rates')->insert([
            'rate' => 0.030000,
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('admin_rates');
    }
};
