import { api } from '../../services/api'

export const khuyenMaiApi = {
  getAll: () => api.get('/'),
}
