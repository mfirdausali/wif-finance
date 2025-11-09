<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotations', function (Blueprint $table) {
            $table->id();
            $table->string('quote_number', 50)->unique();
            $table->date('quote_date');
            $table->decimal('admin_rate', 10, 6);
            $table->decimal('total_jpy', 15, 2)->default(0);
            $table->decimal('total_myr_cost', 15, 2)->default(0);
            $table->decimal('markup_percentage', 5, 2)->default(0);
            $table->decimal('total_myr_sales', 15, 2)->default(0);
            $table->string('status', 20)->default('draft');
            $table->string('customer_name');
            $table->string('customer_email')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('customer_name');
            $table->index('quote_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotations');
    }
};
