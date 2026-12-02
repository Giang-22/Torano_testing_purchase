import { api } from '../../services/api'

export const sanPhamApi = {
  getAll: () => api.get('/san-pham'),
  getById: (id) => api.get(`/san-pham/${id}`),
  create: (body) => api.post('/san-pham', body),
  update: (id, body) => api.put(`/san-pham/${id}`, body),
  restore: (id) => api.put(`/san-pham/restore/${id}`),
  delete: (id) => api.delete(`/san-pham/${id}`),
  importExcel: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.upload('/san-pham/import-excel', formData)
  },
  uploadImages: (files) => {
    const formData = new FormData()
    Array.from(files).forEach((file) => {
      formData.append('files', file)
    })
    return api.upload('/hinh-anh/upload', formData)
  },
  getAllChiTiet: () => api.get('/chi-tiet-san-pham'),
  getVariantsByProductId: (id) => api.get(`/chi-tiet-san-pham/san-pham/${id}`),
  createChiTiet: (body) => api.post('/chi-tiet-san-pham', body),
  updateChiTiet: (id, body) => api.put(`/chi-tiet-san-pham/${id}`, body),
  restoreChiTiet: (id) => api.put(`/chi-tiet-san-pham/restore/${id}`),
  deleteChiTiet: (id) => api.delete(`/chi-tiet-san-pham/${id}`),
}
