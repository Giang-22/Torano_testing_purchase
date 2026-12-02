const BASE_URL = 'http://localhost:8080/api'

function getAuthToken() {
  try {
    return JSON.parse(localStorage.getItem('torano-auth') || '{}').token || null
  } catch {
    return null
  }
}

async function request(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData
  const token = getAuthToken()
  const headers = isFormData
    ? { ...options.headers }
    : {
        'Content-Type': 'application/json',
        ...options.headers,
      }

  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('Máy chủ trả về dữ liệu không hợp lệ')
  }

  if (!response.ok || (data.code !== 200 && data.code !== 1000)) {
    throw new Error(data.message || 'Có lỗi xảy ra từ máy chủ')
  }

  return data
}

export const api = {
  get: (endpoint) => request(endpoint, { method: 'GET' }),
  post: (endpoint, body) =>
    request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) =>
    request(endpoint, {
      method: 'PUT',
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    }),
  patch: (endpoint, body) =>
    request(endpoint, {
      method: 'PATCH',
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    }),
  delete: (endpoint) => request(endpoint, { method: 'DELETE' }),
  deleteWithBody: (endpoint, body) =>
    request(endpoint, { method: 'DELETE', body: JSON.stringify(body) }),
  upload: (endpoint, formData) =>
    request(endpoint, { method: 'POST', body: formData }),
}
