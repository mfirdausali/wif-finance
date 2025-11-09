# WIF Finance System - Database Schema

## Overview
This schema supports Malaysia-Japan transaction management with FX gain/loss tracking.

## Entity Relationship Diagram

```mermaid
erDiagram
    AdminRate ||--o{ Quotations : uses
    HistoricalSpotRates ||--o{ PaymentVouchers : "valued_at"
    HistoricalSpotRates ||--o{ VoucherPayments : "paid_at"
    Vendors ||--o{ PaymentVouchers : "bills_from"
    PaymentVouchers ||--o{ VoucherPayments : "paid_by"
    Quotations ||--o{ QuotationItems : contains
    Quotations ||--o| Invoices : "converts_to"
    Invoices ||--o{ InvoiceItems : contains

    AdminRate {
        bigint id PK
        decimal rate "JPY to MYR rate"
        timestamp updated_at
    }

    HistoricalSpotRates {
        bigint id PK
        date rate_date UK
        decimal rate "JPY to MYR rate"
        timestamp created_at
    }

    Vendors {
        bigint id PK
        string name
        string country "JP"
        string contact_email
        string contact_phone
        timestamp created_at
    }

    PaymentVouchers {
        bigint id PK
        bigint vendor_id FK
        date bill_date
        decimal amount_foreign "JPY amount"
        decimal spot_rate "rate on bill_date"
        decimal amount_functional "MYR equivalent"
        string status "unpaid/paid"
        text notes
        timestamp created_at
    }

    VoucherPayments {
        bigint id PK
        bigint voucher_id FK
        date payment_date
        decimal cash_paid_functional "Actual MYR paid"
        decimal fx_gain_loss "Realized FX gain/loss"
        string payment_method
        text notes
        timestamp created_at
    }

    Quotations {
        bigint id PK
        string quote_number UK
        date quote_date
        decimal admin_rate "Rate used for costing"
        decimal total_jpy "Sum of items"
        decimal total_myr_cost "Internal cost"
        decimal markup_percentage
        decimal total_myr_sales "Final sales price"
        string status "draft/sent/accepted/rejected"
        string customer_name
        string customer_email
        text notes
        timestamp created_at
    }

    QuotationItems {
        bigint id PK
        bigint quotation_id FK
        string description
        decimal amount_jpy
        decimal amount_myr "JPY * admin_rate"
        integer line_order
        timestamp created_at
    }

    Invoices {
        bigint id PK
        bigint quotation_id FK
        string invoice_number UK
        date invoice_date
        decimal total_myr "Revenue"
        string status "unpaid/paid"
        string customer_name
        string customer_email
        date payment_due_date
        text notes
        timestamp created_at
    }

    InvoiceItems {
        bigint id PK
        bigint invoice_id FK
        string description
        decimal amount_myr
        integer line_order
        timestamp created_at
    }
```

## PostgreSQL Schema

```sql
-- Admin Rate (Single Row Table)
CREATE TABLE admin_rates (
    id BIGSERIAL PRIMARY KEY,
    rate DECIMAL(10, 6) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Historical Spot Rates
CREATE TABLE historical_spot_rates (
    id BIGSERIAL PRIMARY KEY,
    rate_date DATE NOT NULL UNIQUE,
    rate DECIMAL(10, 6) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_spot_rates_date ON historical_spot_rates(rate_date);

-- Vendors
CREATE TABLE vendors (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    country VARCHAR(2) NOT NULL DEFAULT 'JP',
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Payment Vouchers (Bills from Japanese Vendors)
CREATE TABLE payment_vouchers (
    id BIGSERIAL PRIMARY KEY,
    vendor_id BIGINT NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
    bill_date DATE NOT NULL,
    amount_foreign DECIMAL(15, 2) NOT NULL, -- JPY amount
    spot_rate DECIMAL(10, 6) NOT NULL, -- Rate on bill_date
    amount_functional DECIMAL(15, 2) NOT NULL, -- MYR equivalent
    status VARCHAR(20) NOT NULL DEFAULT 'unpaid',
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_voucher_status CHECK (status IN ('unpaid', 'paid'))
);

CREATE INDEX idx_vouchers_vendor ON payment_vouchers(vendor_id);
CREATE INDEX idx_vouchers_date ON payment_vouchers(bill_date);
CREATE INDEX idx_vouchers_status ON payment_vouchers(status);

-- Voucher Payments (Actual Payments with FX Gain/Loss)
CREATE TABLE voucher_payments (
    id BIGSERIAL PRIMARY KEY,
    voucher_id BIGINT NOT NULL REFERENCES payment_vouchers(id) ON DELETE RESTRICT,
    payment_date DATE NOT NULL,
    cash_paid_functional DECIMAL(15, 2) NOT NULL, -- Actual MYR paid
    fx_gain_loss DECIMAL(15, 2) NOT NULL, -- amount_functional - cash_paid_functional
    payment_method VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_voucher ON voucher_payments(voucher_id);
CREATE INDEX idx_payments_date ON voucher_payments(payment_date);

-- Quotations
CREATE TABLE quotations (
    id BIGSERIAL PRIMARY KEY,
    quote_number VARCHAR(50) NOT NULL UNIQUE,
    quote_date DATE NOT NULL,
    admin_rate DECIMAL(10, 6) NOT NULL,
    total_jpy DECIMAL(15, 2) NOT NULL DEFAULT 0,
    total_myr_cost DECIMAL(15, 2) NOT NULL DEFAULT 0,
    markup_percentage DECIMAL(5, 2) NOT NULL DEFAULT 0,
    total_myr_sales DECIMAL(15, 2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_quote_status CHECK (status IN ('draft', 'sent', 'accepted', 'rejected', 'invoiced'))
);

CREATE INDEX idx_quotations_customer ON quotations(customer_name);
CREATE INDEX idx_quotations_date ON quotations(quote_date);

-- Quotation Items
CREATE TABLE quotation_items (
    id BIGSERIAL PRIMARY KEY,
    quotation_id BIGINT NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    amount_jpy DECIMAL(15, 2) NOT NULL,
    amount_myr DECIMAL(15, 2) NOT NULL,
    line_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quote_items_quotation ON quotation_items(quotation_id);

-- Invoices
CREATE TABLE invoices (
    id BIGSERIAL PRIMARY KEY,
    quotation_id BIGINT REFERENCES quotations(id) ON DELETE SET NULL,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    invoice_date DATE NOT NULL,
    total_myr DECIMAL(15, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'unpaid',
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255),
    payment_due_date DATE,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_invoice_status CHECK (status IN ('unpaid', 'paid', 'cancelled'))
);

CREATE INDEX idx_invoices_customer ON invoices(customer_name);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
CREATE INDEX idx_invoices_status ON invoices(status);

-- Invoice Items
CREATE TABLE invoice_items (
    id BIGSERIAL PRIMARY KEY,
    invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    amount_myr DECIMAL(15, 2) NOT NULL,
    line_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_invoice_items_invoice ON invoice_items(invoice_id);

-- Insert default admin rate
INSERT INTO admin_rates (rate, updated_at) VALUES (0.030000, CURRENT_TIMESTAMP);
```

## Key Business Logic

### FX Gain/Loss Calculation
1. When a voucher is created:
   - `amount_functional = amount_foreign * spot_rate` (booked cost in MYR)

2. When payment is made:
   - `fx_gain_loss = amount_functional - cash_paid_functional`
   - Positive = FX Gain (paid less MYR than booked)
   - Negative = FX Loss (paid more MYR than booked)

### Profitability Calculation
- **Revenue**: Sum of all Invoices (total_myr)
- **COGS**: Sum of all PaymentVouchers (amount_functional)
- **FX Impact**: Sum of all VoucherPayments (fx_gain_loss)
- **Gross Profit**: Revenue - COGS + FX Impact

### FX Buffer Report
- **Admin Rate Cost**: Used in Quotations (conservative estimate)
- **Spot Rate Cost**: Actual cost in PaymentVouchers
- **Buffer**: Shows internal margin protection
