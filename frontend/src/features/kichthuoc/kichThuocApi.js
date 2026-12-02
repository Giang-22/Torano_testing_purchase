import { api } from '../../services/api'

export const kichThuocApi = {
  getAll: () => api.get('/kich-thuoc'),
  create: (body) => api.post('/kich-thuoc', body),
  update: (id, body) => api.put(`/kich-thuoc/${id}`, body),
  delete: (id) => api.delete(`/kich-thuoc/${id}`),
}
