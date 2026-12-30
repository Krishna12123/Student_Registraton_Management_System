import API_BASE_URL from '../api.js';

/**
 * Fee Receipt API Service
 *
 * NOTE: The current backend (`server/routes/index.js`) only exposes GET /api/health.
 * No receipt listing, receipt generation, or receipt number endpoints exist yet.
 * Receipts must NEVER have client-generated receipt numbers to avoid duplicates.
 */

export const RECEIPT_BACKEND_LIMITATIONS = {
  list: 'GET /api/receipts is not implemented in the backend.',
  detail: 'GET /api/receipts/:receiptNumber is not implemented in the backend.',
  generation: 'Backend automatic receipt number generation is not yet implemented.',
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

export const receiptService = {
  getAll: () => request('/receipts'),
  getByNumber: (receiptNumber) =>
    request(`/receipts/${encodeURIComponent(receiptNumber)}`),
};
