import { api } from '../../services/api'

export const giamGiaApi = {
  getAll: () => api.get('/'),
}
