import API_BASE_URL from '../api.js';

export const SETTINGS_BACKEND_LIMITATIONS = {
  password: 'Change password endpoint is not yet implemented.',
  institute: 'Institute settings endpoints are not yet implemented.',
  courses: '',
  batches: '',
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

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(result.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export const settingsService = {
  changePassword: (payload) =>
    request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getInstitute: () => request('/settings/institute'),

  updateInstitute: (payload) =>
    request('/settings/institute', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getCourses: () => request('/courses'),

  createCourse: (payload) =>
    request('/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCourse: (id, payload) =>
    request(`/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteCourse: (id) =>
    request(`/courses/${id}`, {
      method: 'DELETE',
    }),

  getBatches: () => request('/batches'),

  createBatch: (payload) =>
    request('/batches', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBatch: (id, payload) =>
    request(`/batches/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteBatch: (id) =>
    request(`/batches/${id}`, {
      method: 'DELETE',
    }),
};

