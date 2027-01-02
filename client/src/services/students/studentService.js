import API_BASE_URL from '../api.js';

export const BACKEND_LIMITATIONS = {
  list: 'Student list endpoint is not available.',
  detail: 'Student detail endpoint is not available.',
  update: 'Student detail endpoint is not available.',
  delete: 'Student delete endpoint is not available.',
  deactivate: 'Student status endpoint is not available.',
  history: 'Student admission history endpoint is not available.',
};

async function request(path, token, options = {}) {
  const isFormData =
    typeof FormData !== 'undefined' && options.body instanceof FormData;

  const authToken = token || localStorage.getItem('ecs_admin_token');

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(!isFormData && options.body
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      result.message || `Request failed (${response.status}): ${response.statusText}`
    );
    error.status = response.status;
    throw error;
  }

  return result;
}

export const studentService = {
  getAll: (token) => request('/students', token),

  create: (payload, token) =>
    request('/students/register', token, {
      method: 'POST',
      body: payload instanceof FormData ? payload : JSON.stringify(payload),
    }),

  downloadAdmissionPDF: async (id, token) => {
    const authToken = token || localStorage.getItem('ecs_admin_token');

    const response = await fetch(
      `${API_BASE_URL}/students/${encodeURIComponent(id)}/admission-pdf`,
      {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      }
    );

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.message || 'Admission PDF download failed.');
    }

    return response.blob();
  },

  getById: (id, token) =>
    request(`/students/${encodeURIComponent(id)}`, token),

  update: (id, payload, token) =>
    request(`/students/${encodeURIComponent(id)}`, token, {
      method: 'PUT',
      body: payload instanceof FormData ? payload : JSON.stringify(payload),
    }),

  deactivate: (id, token) =>
    request(`/students/${encodeURIComponent(id)}/status`, token, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Inactive' }),
    }),

  remove: (id, token) =>
    request(`/students/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),

  getAdmissionHistory: (id, token) =>
    request(`/students/${encodeURIComponent(id)}/admission-history`, token),
};
