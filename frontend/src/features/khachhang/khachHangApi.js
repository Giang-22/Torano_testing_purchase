import { api } from '../../services/api'

export const khachHangApi = {
  getAll: () => api.get('/'),
}
