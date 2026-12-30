import API_BASE_URL from '../api.js';

/**
 * Settings API Service
 *
 * NOTE: The current backend (`server/routes/index.js`) only exposes GET /api/health.
 * No admin password change, institute settings, course CRUD, or batch CRUD endpoints exist yet.
 */

export const SETTINGS_BACKEND_LIMITATIONS = {
  password: 'PUT /api/auth/change-password is not implemented in the backend.',
  institute: 'GET/PUT /api/settings/institute is not implemented in the backend.',
  courses: 'GET/POST/PUT /api/courses is not implemented in the backend.',
  batches: 'GET/POST/PUT /api/batches is not implemented in the backend.',
};

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const error = new Error(`Request failed (${response.status}): ${response.statusText}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export const settingsService = {
  changePassword: (payload) =>
    request('/auth/change-password', { method: 'PUT', body: JSON.stringify(payload) }),
  getInstitute: () => request('/settings/institute'),
  updateInstitute: (payload) =>
    request('/settings/institute', { method: 'PUT', body: JSON.stringify(payload) }),
  getCourses: () => request('/courses'),
  getBatches: () => request('/batches'),
};
