# WIF Finance System

A comprehensive finance management system for handling Malaysia-Japan cross-border transactions with foreign exchange (FX) gain/loss tracking.

## Overview

This system helps manage the complete lifecycle of Japan-Malaysia business transactions:
- Exchange rate management (Admin Rate & Historical Spot Rates)
- Vendor management
- Payment vouchers (bills from Japanese vendors in JPY)
- Sales quotations with markup
- Invoice generation
- Profitability reporting with FX gain/loss analysis
- FX buffer analysis

## Key Features

### 1. Exchange Rate Management (FR-1)
- **Admin Rate**: Conservative rate used for quotations to build in a safety buffer
- **Historical Spot Rates**: Actual market rates for specific dates, used for payment vouchers
- Date-specific rate tracking for accurate FX calculations

### 2. Vendor Management
- Manage Japanese vendor information
- Track all payment vouchers per vendor
- Contact information management

### 3. Quotation Module (FR-3)
- Create sales quotations using Admin Rate
- Add multiple line items in JPY
- Automatic MYR cost calculation using Admin Rate
- Apply markup percentage for final sales price
- Track quotation status (draft, sent, accepted, rejected, invoiced)

### 4. Invoice Module (FR-4)
- Convert accepted quotations to invoices
- Track payment status
- Payment due date management
- Revenue tracking in MYR

### 5. Payment Voucher System (FR-5)
**Critical FX Logic:**
- Records bills from Japanese vendors in JPY
- Automatically fetches spot rate for bill date
- Calculates MYR cost at spot rate (booked amount)
- When payment is made:
  - Records actual MYR paid
  - **Calculates FX Gain/Loss**:
    - `FX Gain/Loss = Booked Amount (MYR) - Actual Paid (MYR)`
    - Positive = FX Gain (paid less MYR than booked)
    - Negative = FX Loss (paid more MYR than booked)

### 6. Profitability Report (FR-6.1)
**Formula:** `Gross Profit = Revenue - COGS + FX Gain/Loss`
- **Revenue**: Sum of all invoices (MYR)
- **COGS**: Sum of payment vouchers at spot rate cost (MYR)
- **FX Gain/Loss**: Sum of realized FX gains/losses from payments
- Shows profit margin percentage
- Detailed breakdown of all transactions

### 7. FX Buffer Report (FR-6.2)
- Compares Admin Rate costs vs Spot Rate costs
- Shows the internal safety buffer
- Helps validate pricing strategy
- Alerts if spot rates exceed admin rate

## Technology Stack

### Backend
- **Framework**: Laravel 11 (PHP 8.1+)
- **Database**: PostgreSQL
- **API**: RESTful JSON API

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Ant Design 5
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Date Handling**: Day.js

## Project Structure

```
wif-finance/
├── backend/
│   ├── app/
│   │   ├── Http/Controllers/     # API Controllers
│   │   │   ├── AdminRateController.php
│   │   │   ├── SpotRateController.php
│   │   │   ├── VendorController.php
│   │   │   ├── PaymentVoucherController.php
│   │   │   ├── VoucherPaymentController.php
│   │   │   ├── QuotationController.php
│   │   │   ├── InvoiceController.php
│   │   │   └── ReportController.php
│   │   └── Models/               # Eloquent Models
│   │       ├── AdminRate.php
│   │       ├── HistoricalSpotRate.php
│   │       ├── Vendor.php
│   │       ├── PaymentVoucher.php
│   │       ├── VoucherPayment.php
│   │       ├── Quotation.php
│   │       ├── QuotationItem.php
│   │       ├── Invoice.php
│   │       └── InvoiceItem.php
│   ├── database/migrations/      # Database migrations
│   ├── routes/api.php            # API routes
│   └── .env.example              # Environment config example
│
├── frontend/
│   ├── src/
│   │   ├── pages/               # React pages
│   │   │   ├── Dashboard.tsx
│   │   │   ├── AdminRates.tsx
│   │   │   ├── Vendors.tsx
│   │   │   ├── Vouchers.tsx
│   │   │   ├── Quotations.tsx
│   │   │   ├── Invoices.tsx
│   │   │   ├── ProfitabilityReport.tsx
│   │   │   └── FxBufferReport.tsx
│   │   ├── services/api.ts      # API client
│   │   ├── App.tsx              # Main app component
│   │   └── main.tsx             # Entry point
│   ├── package.json
│   └── vite.config.ts
│
└── DATABASE_SCHEMA.md           # Database schema documentation
```

## Database Schema

### Core Tables

1. **admin_rates** - Single row table storing the current admin rate
2. **historical_spot_rates** - Date-specific spot rates for FX calculations
3. **vendors** - Japanese vendor information
4. **payment_vouchers** - Bills from vendors (JPY → MYR at spot rate)
5. **voucher_payments** - Payment records with FX gain/loss
6. **quotations** - Sales quotes with admin rate costing
7. **quotation_items** - Line items in quotations
8. **invoices** - Customer invoices (revenue)
9. **invoice_items** - Line items in invoices

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for detailed schema with ERD.

## Installation & Setup

### Prerequisites
- PHP 8.1 or higher
- Composer
- Node.js 18+ and npm
- PostgreSQL 13+

### Backend Setup

1. **Configure Database:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env and set your PostgreSQL credentials
   ```

2. **Install Dependencies:**
   ```bash
   composer install
   ```

3. **Run Migrations:**
   ```bash
   php artisan migrate
   ```

4. **Start Development Server:**
   ```bash
   php artisan serve
   # Backend API will be available at http://localhost:8000
   ```

### Frontend Setup

1. **Install Dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure API URL (if needed):**
   ```bash
   # Create .env file in frontend directory
   echo "VITE_API_URL=http://localhost:8000/api" > .env
   ```

3. **Start Development Server:**
   ```bash
   npm run dev
   # Frontend will be available at http://localhost:5173
   ```

## API Endpoints

### Admin Rate Management
- `GET /api/admin-rate` - Get current admin rate
- `PUT /api/admin-rate` - Update admin rate

### Spot Rates
- `GET /api/spot-rates` - Get all spot rates
- `GET /api/spot-rates/{date}` - Get rate for specific date
- `POST /api/spot-rates` - Create/update spot rate
- `DELETE /api/spot-rates/{id}` - Delete spot rate

### Vendors
- `GET /api/vendors` - List all vendors
- `POST /api/vendors` - Create vendor
- `PUT /api/vendors/{id}` - Update vendor
- `DELETE /api/vendors/{id}` - Delete vendor

### Payment Vouchers
- `GET /api/vouchers` - List all vouchers
- `POST /api/vouchers` - Create voucher (auto-fetches spot rate)
- `POST /api/vouchers/{id}/payments` - Record payment (calculates FX gain/loss)

### Quotations
- `GET /api/quotations` - List all quotations
- `POST /api/quotations` - Create quotation (uses admin rate)
- `PATCH /api/quotations/{id}/status` - Update status

### Invoices
- `GET /api/invoices` - List all invoices
- `POST /api/invoices/from-quotation/{id}` - Convert quotation to invoice
- `PATCH /api/invoices/{id}/status` - Update status

### Reports
- `GET /api/reports/dashboard` - Overall dashboard summary
- `GET /api/reports/profitability?start_date=&end_date=` - Profitability report
- `GET /api/reports/fx-buffer?start_date=&end_date=` - FX buffer analysis

## Usage Workflow

### 1. Initial Setup
1. Navigate to **Admin → Exchange Rates**
2. Set the **Admin Rate** (e.g., 0.030000 for 1 JPY = 0.03 MYR)
3. Add **Historical Spot Rates** for relevant dates

### 2. Vendor Management
1. Go to **Vendors**
2. Add Japanese vendors with contact information

### 3. Create Sales Quotation
1. Navigate to **Quotations**
2. Create new quotation
3. Add line items with JPY amounts
4. System automatically calculates MYR cost using Admin Rate
5. Apply markup percentage for sales price
6. Send to customer

### 4. Convert to Invoice
1. Mark quotation as "Accepted"
2. Go to **Invoices**
3. Click "Create from Quotation"
4. Generate invoice with unique invoice number

### 5. Record Vendor Bill
1. Go to **Payment Vouchers**
2. Create new voucher
3. Select vendor and bill date
4. Enter JPY amount
5. System fetches spot rate for that date
6. Calculates MYR cost automatically

### 6. Record Payment (FX Calculation)
1. When paying a voucher, click "Record Payment"
2. Enter actual MYR amount paid
3. System calculates FX gain/loss:
   - If you paid LESS MYR than booked → FX Gain
   - If you paid MORE MYR than booked → FX Loss

### 7. View Reports
- **Dashboard**: Overall financial and operational summary
- **Profitability Report**: Revenue - COGS + FX Impact = Gross Profit
- **FX Buffer Report**: Validate that Admin Rate provides adequate buffer

## Business Logic Examples

### Example 1: Payment Voucher with FX Gain

**Scenario:** Bill received on 2024-01-15 for ¥100,000

1. Spot rate on 2024-01-15: 0.029500 (1 JPY = 0.029500 MYR)
2. Booked cost: ¥100,000 × 0.029500 = **MYR 2,950.00**
3. Actual payment on 2024-02-01: **MYR 2,900.00**
4. FX Gain: 2,950.00 - 2,900.00 = **+MYR 50.00** (Gain!)

### Example 2: Quotation with Admin Rate Buffer

**Scenario:** Customer quote for tour services

1. Admin Rate: 0.030000 (conservative)
2. Actual market spot rate: 0.029500
3. Tour costs from vendor: ¥100,000
4. Quotation cost: ¥100,000 × 0.030000 = **MYR 3,000.00**
5. Actual voucher cost: ¥100,000 × 0.029500 = **MYR 2,950.00**
6. Built-in buffer: 3,000 - 2,950 = **MYR 50.00**

## Security Considerations

- Input validation on all API endpoints
- Prevents deletion of paid vouchers/invoices
- Foreign key constraints maintain data integrity
- Transaction wrapping for critical operations

## Future Enhancements

- User authentication and role-based access control
- PDF generation for invoices and quotations
- Email notifications
- Multi-currency support beyond JPY-MYR
- Audit trail for all transactions
- Automated exchange rate fetching from external APIs
- Payment tracking for invoices
- Tour/project linking for better tracking

## Support

For issues or questions, please contact the development team or create an issue in the repository.

## License

Proprietary - All rights reserved
