import API_BASE_URL from '../api.js';

export const REPORT_BACKEND_LIMITATIONS = {
  monthlyFees: 'Monthly fee collection report endpoint is not available.',
  pendingFees: 'Pending fees report endpoint is not available.',
  courseStudents: 'Course-wise students report endpoint is not available.',
  admissions: 'Student registration report endpoint is not available.',
};

async function request(path, token) {
  if (!token) {
    throw new Error('Login token is missing. Please login again.');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(result.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export const reportService = {
  getMonthlyFeeCollection: (token) =>
    request('/reports/monthly-fee-collection', token),

  getPendingFees: (token) =>
    request('/reports/pending-fees', token),

  getCourseWiseStudents: (token) =>
    request('/reports/course-wise-students', token),

  getAdmissions: (token) =>
    request('/reports/admissions', token),
};
