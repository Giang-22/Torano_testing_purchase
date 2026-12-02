import { api } from '../../services/api'

export const danhMucApi = {
  getAll: () => api.get('/danh-muc'),
  create: (body) => api.post('/danh-muc', body),
  update: (id, body) => api.put(`/danh-muc/${id}`, body),
  delete: (id) => api.delete(`/danh-muc/${id}`),
}
