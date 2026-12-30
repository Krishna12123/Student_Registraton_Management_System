import API_BASE_URL from '../api.js';

/**
 * Reports & Analytics API Service
 *
 * NOTE: The current backend (`server/routes/index.js`) only exposes GET /api/health.
 * No report aggregation endpoints exist yet. These functions call the existing
 * API_BASE_URL and surface explicit errors instead of returning invented data.
 */

export const REPORT_BACKEND_LIMITATIONS = {
  monthlyFees: 'GET /api/reports/monthly-fee-collection is not implemented in the backend.',
  pendingFees: 'GET /api/reports/pending-fees is not implemented in the backend.',
  courseStudents: 'GET /api/reports/course-wise-students is not implemented in the backend.',
  admissions: 'GET /api/reports/admissions is not implemented in the backend.',
};

async function request(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!response.ok) {
    const error = new Error(`Request failed (${response.status}): ${response.statusText}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export const reportService = {
  getMonthlyFeeCollection: () => request('/reports/monthly-fee-collection'),
  getPendingFees: () => request('/reports/pending-fees'),
  getCourseWiseStudents: () => request('/reports/course-wise-students'),
  getAdmissions: () => request('/reports/admissions'),
};
