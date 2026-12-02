// Mirror of the GIAMGIA rows in backend/torano_seed_full_system.sql.
export const mockGiamGia = [
  { maGiamGia: 1, maCode: 'GIAM10', giaTriGiam: 10, loaiHinhGiamGia: 'PHAN_TRAM', soLuong: 50, donHangToiThieu: 1000000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-12-31 23:59:59' },
  { maGiamGia: 2, maCode: 'TORANO50K', giaTriGiam: 50000, loaiHinhGiamGia: 'GIA_TRI', soLuong: 100, donHangToiThieu: 400000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-12-31 23:59:59' },
  { maGiamGia: 3, maCode: 'TORANO30K', giaTriGiam: 30000, loaiHinhGiamGia: 'GIA_TRI', soLuong: 100, donHangToiThieu: 300000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-12-31 23:59:59' },
  { maGiamGia: 4, maCode: 'TORANO100K', giaTriGiam: 100000, loaiHinhGiamGia: 'GIA_TRI', soLuong: 30, donHangToiThieu: 800000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-12-31 23:59:59' },
  { maGiamGia: 5, maCode: 'TORANO20K', giaTriGiam: 20000, loaiHinhGiamGia: 'GIA_TRI', soLuong: 100, donHangToiThieu: 300000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-12-31 23:59:59' },
  { maGiamGia: 6, maCode: 'TORANO30PT', giaTriGiam: 30, loaiHinhGiamGia: 'PHAN_TRAM', soLuong: 20, donHangToiThieu: 500000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-12-31 23:59:59' },
  { maGiamGia: 7, maCode: 'TORANOGIAMGIA50', giaTriGiam: 50, loaiHinhGiamGia: 'PHAN_TRAM', soLuong: 1, donHangToiThieu: 600000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-12-31 23:59:59' },
  { maGiamGia: 8, maCode: 'TORANO2027', giaTriGiam: 20000, loaiHinhGiamGia: 'GIA_TRI', soLuong: 100, donHangToiThieu: 200000, ngayBatDau: '2027-01-01 00:00:00', ngayKetThuc: '2027-12-31 23:59:59' },
  { maGiamGia: 9, maCode: 'TORANOHETHAN', giaTriGiam: 20000, loaiHinhGiamGia: 'GIA_TRI', soLuong: 100, donHangToiThieu: 200000, ngayBatDau: '2026-01-01 00:00:00', ngayKetThuc: '2026-10-31 23:59:59' },
]

export const PENDING_VOUCHER_KEY = 'torano_pending_voucher'

export function saveVoucherForCheckout(code) {
  localStorage.setItem(PENDING_VOUCHER_KEY, code)
}
