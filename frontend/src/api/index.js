import axios from 'axios'

const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.response.use(
  response => response,
  error => {
    const status = error.response?.status
    const message = error.response?.data?.error || error.message
    
    let userMessage = 'Error en la solicitud'
    
    switch (status) {
      case 400:
        userMessage = message || 'Datos inválidos'
        break
      case 401:
        userMessage = message || 'Credenciales incorrectas'
        break
      case 403:
        userMessage = message || 'Acceso denegado'
        break
      case 404:
        userMessage = message || 'Recurso no encontrado'
        break
      case 500:
        userMessage = message || 'Error del servidor'
        break
      default:
        userMessage = message || 'Error de conexión'
    }
    
    const enhancedError = {
      ...error,
      userMessage,
      status
    }
    
    return Promise.reject(enhancedError)
  }
)

export const categoryApi = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`)
}

export const providerApi = {
  getAll: () => api.get('/providers'),
  getActive: () => api.get('/providers/active'),
  getById: (id) => api.get(`/providers/${id}`),
  create: (data) => api.post('/providers', data),
  update: (id, data) => api.put(`/providers/${id}`, data),
  delete: (id) => api.delete(`/providers/${id}`)
}

export const productApi = {
  getAll: () => api.get('/products'),
  getActive: () => api.get('/products/active'),
  getLowStock: () => api.get('/products/low-stock'),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  updateStock: (id, quantity) => api.patch(`/products/${id}/stock?quantity=${quantity}`),
  delete: (id) => api.delete(`/products/${id}`),
  activate: (id) => api.patch(`/products/${id}/activate`)
}

export const saleApi = {
  getAll: () => api.get('/sales'),
  getById: (id) => api.get(`/sales/${id}`),
  create: (data) => api.post('/sales', data),
  createWithShift: (data, userId) => api.post('/sales', { ...data, userId })
}

export const invoiceApi = {
  getById: (id) => api.get(`/invoices/${id}`),
  getByNumber: (number) => api.get(`/invoices/number/${number}`)
}

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentSales: () => api.get('/dashboard/recent-sales'),
  getLowStockProducts: () => api.get('/dashboard/low-stock-products')
}

export const userApi = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  login: (credentials) => api.post('/users/login', credentials),
  checkPermission: (userId, permission) => api.post(`/users/${userId}/permissions/check`, { permission })
}

export const roleApi = {
  getAll: () => api.get('/roles'),
  getById: (id) => api.get(`/roles/${id}`),
  create: (data) => api.post('/roles', data),
  update: (id, data) => api.put(`/roles/${id}`, data),
  initDefault: () => api.post('/roles/init'),
  addPermission: (id, permission) => api.post(`/roles/${id}/permissions`, { permission }),
  removePermission: (id, permission) => api.delete(`/roles/${id}/permissions`, { data: { permission } })
}

export const shiftApi = {
  open: (userId, initialCash) => api.post('/shifts/open', { userId, initialCash }),
  close: (shiftId, finalCash, notes) => api.post(`/shifts/${shiftId}/close`, { finalCash, notes }),
  getOpen: (userId) => api.get(`/shifts/open/${userId}`).catch(err => {
    return { data: null }
  }),
  getById: (id) => api.get(`/shifts/${id}`),
  getAll: () => api.get('/shifts'),
  getReport: (id) => api.get(`/shifts/${id}/report`),
  getTodayReport: () => api.get('/shifts/report/today')
}

export const searchApi = {
  globalSearch: (query) => api.get(`/search?q=${encodeURIComponent(query)}`),
  searchProducts: (query, categoryId) => api.get(`/search/products?q=${encodeURIComponent(query || '')}&categoryId=${categoryId || ''}`)
}

export default api