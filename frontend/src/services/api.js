const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.message || `Permintaan gagal (${response.status})`)
  }

  return response.status === 204 ? null : response.json()
}

export const businessApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString()
    return request(`/business${query ? `?${query}` : ''}`)
  },
  getById: (id) => request(`/business/${id}`),
}

export const categoryApi = {
  getAll: () => request('/categories'),
}
