<?php

use App\Http\Controllers\AdminRateController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PaymentVoucherController;
use App\Http\Controllers\QuotationController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SpotRateController;
use App\Http\Controllers\VendorController;
use App\Http\Controllers\VoucherPaymentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - WIF Finance System
|--------------------------------------------------------------------------
*/

// Admin Rate Management (FR-1)
Route::prefix('admin-rate')->group(function () {
    Route::get('/', [AdminRateController::class, 'index']);
    Route::put('/', [AdminRateController::class, 'update']);
});

// Historical Spot Rates (FR-1)
Route::prefix('spot-rates')->group(function () {
    Route::get('/', [SpotRateController::class, 'index']);
    Route::get('/{date}', [SpotRateController::class, 'show']);
    Route::post('/', [SpotRateController::class, 'store']);
    Route::delete('/{id}', [SpotRateController::class, 'destroy']);
});

// Vendors
Route::prefix('vendors')->group(function () {
    Route::get('/', [VendorController::class, 'index']);
    Route::get('/{id}', [VendorController::class, 'show']);
    Route::post('/', [VendorController::class, 'store']);
    Route::put('/{id}', [VendorController::class, 'update']);
    Route::delete('/{id}', [VendorController::class, 'destroy']);
});

// Payment Vouchers (FR-5)
Route::prefix('vouchers')->group(function () {
    Route::get('/', [PaymentVoucherController::class, 'index']);
    Route::get('/{id}', [PaymentVoucherController::class, 'show']);
    Route::post('/', [PaymentVoucherController::class, 'store']);
    Route::put('/{id}', [PaymentVoucherController::class, 'update']);
    Route::delete('/{id}', [PaymentVoucherController::class, 'destroy']);

    // Voucher Payments (FR-5.6)
    Route::get('/{voucher_id}/payments', [VoucherPaymentController::class, 'index']);
    Route::post('/{voucher_id}/payments', [VoucherPaymentController::class, 'store']);
});

// Quotations (FR-3)
Route::prefix('quotations')->group(function () {
    Route::get('/', [QuotationController::class, 'index']);
    Route::get('/{id}', [QuotationController::class, 'show']);
    Route::post('/', [QuotationController::class, 'store']);
    Route::patch('/{id}/status', [QuotationController::class, 'updateStatus']);
    Route::delete('/{id}', [QuotationController::class, 'destroy']);
});

// Invoices (FR-4)
Route::prefix('invoices')->group(function () {
    Route::get('/', [InvoiceController::class, 'index']);
    Route::get('/{id}', [InvoiceController::class, 'show']);
    Route::post('/', [InvoiceController::class, 'store']);
    Route::post('/from-quotation/{quotation_id}', [InvoiceController::class, 'createFromQuotation']);
    Route::patch('/{id}/status', [InvoiceController::class, 'updateStatus']);
    Route::delete('/{id}', [InvoiceController::class, 'destroy']);
});

// Reports (FR-6)
Route::prefix('reports')->group(function () {
    Route::get('/dashboard', [ReportController::class, 'dashboard']);
    Route::get('/profitability', [ReportController::class, 'profitability']);
    Route::get('/fx-buffer', [ReportController::class, 'fxBuffer']);
});
