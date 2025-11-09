<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('voucher_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('voucher_id')->constrained('payment_vouchers')->restrictOnDelete();
            $table->date('payment_date');
            $table->decimal('cash_paid_functional', 15, 2); // Actual MYR paid
            $table->decimal('fx_gain_loss', 15, 2); // amount_functional - cash_paid_functional
            $table->string('payment_method', 50)->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('voucher_id');
            $table->index('payment_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('voucher_payments');
    }
};
