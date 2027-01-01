import API_BASE_URL from '../api.js';

/**
 * Student Management API Service
 *
 * NOTE: The current backend (`server/routes/index.js`) only exposes GET /api/health.
 * No student CRUD, deactivation, or admission history endpoints exist yet.
 * These functions follow the existing API_BASE_URL convention and fail explicitly
 * rather than returning fake backend success responses.
 */

export const BACKEND_LIMITATIONS = {
  list: 'GET /api/students is not implemented in the backend.',
  detail: 'GET /api/students/:id is not implemented in the backend.',
  update: 'PUT /api/students/:id is not implemented in the backend.',
  delete: 'DELETE /api/students/:id is not implemented in the backend.',
  deactivate: 'PATCH /api/students/:id/status is not implemented in the backend.',
  history: 'GET /api/students/:id/admission-history is not implemented in the backend.',
};

async function request(path, options = {}) {
  const token = localStorage.getItem('ecs_admin_token');
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = new Error(`Request failed (${response.status}): ${response.statusText}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export const studentService = {
  getAll: () => request('/students'),
  getById: (id) => request(`/students/${encodeURIComponent(id)}`),
  update: (id, payload) =>
    request(`/students/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deactivate: (id) =>
    request(`/students/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Inactive' }),
    }),
  remove: (id) =>
    request(`/students/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  getAdmissionHistory: (id) =>
    request(`/students/${encodeURIComponent(id)}/admission-history`),
};
