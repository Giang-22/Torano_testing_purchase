import { api } from '../../services/api'

export const taiKhoanApi = {
  getAll: () => api.get('/'),
}
