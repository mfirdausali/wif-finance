import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Admin Rate API
export const adminRateApi = {
  get: () => apiClient.get('/admin-rate'),
  update: (rate: number) => apiClient.put('/admin-rate', { rate }),
};

// Spot Rate API
export const spotRateApi = {
  getAll: () => apiClient.get('/spot-rates'),
  getByDate: (date: string) => apiClient.get(`/spot-rates/${date}`),
  create: (data: { rate_date: string; rate: number }) => apiClient.post('/spot-rates', data),
  delete: (id: number) => apiClient.delete(`/spot-rates/${id}`),
};

// Vendor API
export const vendorApi = {
  getAll: () => apiClient.get('/vendors'),
  getById: (id: number) => apiClient.get(`/vendors/${id}`),
  create: (data: any) => apiClient.post('/vendors', data),
  update: (id: number, data: any) => apiClient.put(`/vendors/${id}`, data),
  delete: (id: number) => apiClient.delete(`/vendors/${id}`),
};

// Payment Voucher API
export const voucherApi = {
  getAll: (params?: { status?: string }) => apiClient.get('/vouchers', { params }),
  getById: (id: number) => apiClient.get(`/vouchers/${id}`),
  create: (data: { vendor_id: number; bill_date: string; amount_foreign: number; notes?: string }) =>
    apiClient.post('/vouchers', data),
  update: (id: number, data: any) => apiClient.put(`/vouchers/${id}`, data),
  delete: (id: number) => apiClient.delete(`/vouchers/${id}`),
  recordPayment: (voucherId: number, data: { payment_date: string; cash_paid_functional: number; payment_method?: string; notes?: string }) =>
    apiClient.post(`/vouchers/${voucherId}/payments`, data),
  getPayments: (voucherId: number) => apiClient.get(`/vouchers/${voucherId}/payments`),
};

// Quotation API
export const quotationApi = {
  getAll: (params?: { status?: string }) => apiClient.get('/quotations', { params }),
  getById: (id: number) => apiClient.get(`/quotations/${id}`),
  create: (data: any) => apiClient.post('/quotations', data),
  updateStatus: (id: number, status: string) => apiClient.patch(`/quotations/${id}/status`, { status }),
  delete: (id: number) => apiClient.delete(`/quotations/${id}`),
};

// Invoice API
export const invoiceApi = {
  getAll: (params?: { status?: string }) => apiClient.get('/invoices', { params }),
  getById: (id: number) => apiClient.get(`/invoices/${id}`),
  create: (data: any) => apiClient.post('/invoices', data),
  createFromQuotation: (quotationId: number, data: { invoice_number: string; invoice_date: string; payment_due_date?: string; notes?: string }) =>
    apiClient.post(`/invoices/from-quotation/${quotationId}`, data),
  updateStatus: (id: number, status: string) => apiClient.patch(`/invoices/${id}/status`, { status }),
  delete: (id: number) => apiClient.delete(`/invoices/${id}`),
};

// Report API
export const reportApi = {
  dashboard: () => apiClient.get('/reports/dashboard'),
  profitability: (params?: { start_date?: string; end_date?: string }) =>
    apiClient.get('/reports/profitability', { params }),
  fxBuffer: (params?: { start_date?: string; end_date?: string }) =>
    apiClient.get('/reports/fx-buffer', { params }),
};

export default apiClient;
