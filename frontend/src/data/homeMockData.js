export const banners = [
  { key: 'hero', label: 'Banner chính' },
  { key: 'b1', label: 'Banner quần nam' },
  { key: 'b2', label: 'Banner áo khoác' },
  { key: 'khoac', label: 'Banner áo khoác' },
  { key: 'polo', label: 'Banner áo polo' },
  { key: 'sale', label: 'Banner sale' },
]

export const homeProductSections = [
  { key: 'khoac-lon', banner: 'khoac', action: 'Xem tất cả »' },
  { key: 'polo-lon', banner: 'polo', action: 'Xem tất cả áo polo »' },
  { key: 'sale', banner: 'sale', action: 'Xem tất cả hàng sale »' },
]

export const categories = [
  { name: 'Áo khoác', key: 'khoac' },
  { name: 'Sơ mi', key: 'somi' },
  { name: 'Polo', key: 'polo' },
  { name: 'Áo thun', key: 'aothun' },
  { name: 'Quần âu', key: 'quanau' },
  { name: 'Quần nam & Kaki', key: 'quankaki' },
  { name: 'Bộ gió & Thể thao', key: 'bogio' },
  { name: 'BST Mới SS26', key: 'ss26' },
  { name: 'Phụ kiện', key: 'phukien' },
  { name: 'Thời trang nam', key: 'thoitrangnam' },
]

export const vouchers = Array.from({ length: 4 }, (_, index) => ({ id: index + 1, code: 'MÃ GIẢM GIÁ' }))
export const products = Array.from({ length: 8 }, (_, index) => ({
  id: `mock-${index + 1}`,
  name: '',
  price: null,
  oldPrice: null,
  tag: '',
  discount: null,
  note: '',
  colors: [{ hex: '#ececec' }, { hex: '#ececec' }, { hex: '#ececec' }],
}))

export const looks = Array.from({ length: 4 }, (_, index) => ({ id: index + 1, title: '', savings: '' }))
export const technologies = [
  { id: 'thermo-lock', title: '', description: '' },
  { id: 'wool-touch', title: '', description: '' },
  { id: 'cord-soft', title: '', description: '' },
  { id: 'smart-flex', title: '', description: '' },
]
export const services = [
  { icon: 'truck', title: 'Freeship', description: 'Giao trong ngày nội thành' },
  { icon: 'undo', title: 'Đổi trả hàng trong vòng 7 ngày', description: 'Hỗ trợ đổi trả dễ dàng' },
  { icon: 'phone', title: '0964.942.121', description: '8:30 – 21:30 mỗi ngày' },
  { icon: 'cash', title: 'Giá độc quyền', description: '' },
]
