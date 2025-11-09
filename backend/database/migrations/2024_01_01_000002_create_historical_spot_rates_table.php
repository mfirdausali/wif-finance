<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('historical_spot_rates', function (Blueprint $table) {
            $table->id();
            $table->date('rate_date')->unique();
            $table->decimal('rate', 10, 6);
            $table->timestamp('created_at')->useCurrent();

            $table->index('rate_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('historical_spot_rates');
    }
};
