import axios from 'axios'

export const TOKEN_STORAGE_KEY = 'katalog.accessToken'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      window.dispatchEvent(new Event('auth:expired'))
    }
    if (error.response?.data?.message) error.message = error.response.data.message
    return Promise.reject(error)
  },
)

export const authApi = {
  register: async (payload) => (await apiClient.post('/auth/register', payload)).data,
  login: async (payload) => (await apiClient.post('/auth/login', payload)).data,
  me: async () => (await apiClient.get('/auth/me')).data,
}

export const businessApi = {
  getAll: async (params = {}) => (await apiClient.get('/business', { params })).data,
  getById: async (id) => (await apiClient.get(`/business/${id}`)).data,
  create: async (payload) => (await apiClient.post('/business', payload)).data,
  update: async (id, payload) => (await apiClient.put(`/business/${id}`, payload)).data,
  remove: async (id) => apiClient.delete(`/business/${id}`),
}

export const categoryApi = {
  getAll: async () => (await apiClient.get('/categories')).data,
  create: async (payload) => (await apiClient.post('/categories', payload)).data,
  update: async (id, payload) => (await apiClient.put(`/categories/${id}`, payload)).data,
  remove: async (id) => apiClient.delete(`/categories/${id}`),
}
