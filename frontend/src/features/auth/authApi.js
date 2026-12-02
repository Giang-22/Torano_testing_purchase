import { api } from '../../services/api'

export const authApi = {
  dangKy: (payload) => api.post('/auth/dang-ky', payload),
  dangNhap: (payload) => api.post('/auth/dang-nhap', payload),
}
