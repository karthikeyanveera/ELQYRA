const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  if (!response.ok) {
    throw new Error(payload.message || `Request failed with status ${response.status}`);
  }

  return payload;
}

export function checkHealth() {
  return request('/api/health');
}

export function submitInquiry(data) {
  return request('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function submitCareerApplication(data) {
  return request('/api/careers', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function verifyAdminAccess(adminKey) {
  return request('/api/admin/verify', {
    method: 'POST',
    headers: {
      'x-admin-key': adminKey
    }
  });
}

export function fetchAdminDashboard(adminKey) {
  return request('/api/admin/dashboard', {
    method: 'GET',
    headers: {
      'x-admin-key': adminKey
    }
  });
}

export function updateInquiryStatus(adminKey, id, status) {
  return request(`/api/admin/inquiries/${id}`, {
    method: 'PATCH',
    headers: {
      'x-admin-key': adminKey
    },
    body: JSON.stringify({ status })
  });
}

export function deleteInquiry(adminKey, id) {
  return request(`/api/admin/inquiries/${id}`, {
    method: 'DELETE',
    headers: {
      'x-admin-key': adminKey
    }
  });
}

export function updateCareerStatus(adminKey, id, status) {
  return request(`/api/admin/careers/${id}`, {
    method: 'PATCH',
    headers: {
      'x-admin-key': adminKey
    },
    body: JSON.stringify({ status })
  });
}

export function deleteCareerApplication(adminKey, id) {
  return request(`/api/admin/careers/${id}`, {
    method: 'DELETE',
    headers: {
      'x-admin-key': adminKey
    }
  });
}
