import { api } from '../../services/api'

export const nhanVienApi = {
  getAll: () => api.get('/'),
}
