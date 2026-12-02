import { api } from '../../services/api'
import { getGiamGia } from '../../services/giamGiaService'

export const donHangApi = {
  createOrder: (payload) => api.post('/don-hang', payload),
  getOrderById: (id) => api.get(`/don-hang/${id}`),
  cancelOrder: (id) => api.patch(`/don-hang/${id}/huy`),
  getAdminOrders: (filters = new URLSearchParams()) => {
    const query = filters.toString()
    return api.get(`/don-hang/admin${query ? `?${query}` : ''}`)
  },
  approveAdminOrder: (id) => api.patch(`/don-hang/admin/${id}/duyet`),
  deleteAdminOrder: (id) => api.delete(`/don-hang/admin/${id}`),
  getOrderHistory: () => api.get('/don-hang'),
  getPaymentMethods: () => api.get('/phuong-thuc-thanh-toan'),
  getShippingMethods: () => api.get('/phuong-thuc-van-chuyen'),
  getDiscounts: async () => ({ data: await getGiamGia() }),
  getAddressRecommendations: (maTaiKhoan) => api.get(`/dia-chi/goi-y${maTaiKhoan ? `?maTaiKhoan=${maTaiKhoan}` : ''}`),
}
