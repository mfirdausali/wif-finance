<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quotation_id')->nullable()->constrained()->nullOnDelete();
            $table->string('invoice_number', 50)->unique();
            $table->date('invoice_date');
            $table->decimal('total_myr', 15, 2);
            $table->string('status', 20)->default('unpaid');
            $table->string('customer_name');
            $table->string('customer_email')->nullable();
            $table->date('payment_due_date')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('customer_name');
            $table->index('invoice_date');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
