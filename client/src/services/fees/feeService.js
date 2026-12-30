import API_BASE_URL from '../api.js';

/**
 * Fees Management API Service
 *
 * NOTE: The current backend (`server/routes/index.js`) only exposes GET /api/health.
 * No fee structure, installment, due-date, or payment history endpoints exist yet.
 * These functions follow the existing API_BASE_URL convention and fail explicitly
 * rather than returning fake payment confirmations or invented fee amounts.
 */

export const FEE_BACKEND_LIMITATIONS = {
  summary: 'GET /api/fees/summary is not implemented in the backend.',
  structures: 'GET /api/fees/structures is not implemented in the backend.',
  installments: 'GET /api/fees/installments is not implemented in the backend.',
  payments: 'GET /api/fees/payments is not implemented in the backend.',
  studentFee: 'GET /api/fees/students/:id is not implemented in the backend.',
  receipt: 'Receipt download endpoint is not implemented in the backend.',
};

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = new Error(`Request failed (${response.status}): ${response.statusText}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export const feeService = {
  getSummary: () => request('/fees/summary'),
  getStructures: () => request('/fees/structures'),
  getInstallments: () => request('/fees/installments'),
  getPayments: () => request('/fees/payments'),
  getStudentFeeProfile: (studentId) =>
    request(`/fees/students/${encodeURIComponent(studentId)}`),
};
