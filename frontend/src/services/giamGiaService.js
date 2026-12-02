import { api } from './api'
import { mockGiamGia } from '../data/mockGiamGia'

export async function getGiamGia() {
  try {
    const response = await api.get('/giam-gia')
    if (Array.isArray(response.data) && response.data.length > 0) {
      return response.data
    }
  } catch {
    // Fall back to the latest SQL seed rows while the API/database has no vouchers.
  }

  return mockGiamGia
}
