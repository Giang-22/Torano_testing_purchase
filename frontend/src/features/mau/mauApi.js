import { api } from '../../services/api'

export const mauApi = {
  getAll: () => api.get('/mau'),
  create: (body) => api.post('/mau', body),
  update: (id, body) => api.put(`/mau/${id}`, body),
  delete: (id) => api.delete(`/mau/${id}`),
}
