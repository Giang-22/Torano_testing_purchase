export const ORDER_STATUSES = ['Chưa duyệt', 'Chờ vận chuyển', 'Đang giao', 'Hoàn thành']
export const ORDER_FILTER_STATUSES = [...ORDER_STATUSES, 'Đã hủy']

export const ORDER_STATUS_META = {
  'Chưa duyệt': { backendValue: 'CHO_XAC_NHAN', icon: 'clock' },
  'Chờ vận chuyển': { backendValue: 'DANG_XU_LY', icon: 'box' },
  'Đang giao': { backendValue: 'DANG_GIAO', icon: 'truck' },
  'Hoàn thành': { backendValue: 'HOAN_THANH', icon: 'check' },
  'Đã hủy': { backendValue: 'DA_HUY', icon: 'trash' },
}

export const PAYMENT_FILTERS = {
  all: 'Tất cả thanh toán',
  paid: 'Đã thanh toán',
  unpaid: 'Chưa thanh toán',
}

export const MOCK_ORDERS = [
  {
    id: 2806,
    date: '2026-10-09',
    name: 'Nguyễn Văn A',
    phone: '09xx xxx xxx',
    addr: '14, Minh Khai, Bắc Từ Liêm, Hà Nội',
    paid: false,
    status: 'Chưa duyệt',
    ship: 'Giao hàng nhanh',
    note: '',
    discount: 0,
    fee: 0,
    items: [
      { sku: 'SP2806', name: 'Áo polo nam trơn bo kẻ Silk Touch co giãn', color: 'DarkNavy', size: 'L', qty: 2, price: 449000 },
    ],
  },
  {
    id: 2805,
    date: '2026-10-03',
    name: 'Trần Thị B',
    phone: '09xx xxx xxx',
    addr: '06, Xuân Giang, Đa Phúc, Hà Nội',
    paid: true,
    status: 'Chờ vận chuyển',
    ship: 'Giao hàng tiêu chuẩn',
    note: '',
    discount: 0,
    fee: 0,
    items: [
      { sku: 'SP2805', name: 'Áo thun nam basic Dry Flex chống nhăn', color: 'White', size: 'M', qty: 1, price: 345000 },
    ],
  },
  {
    id: 2804,
    date: '2026-10-01',
    name: 'Lê Văn C',
    phone: '09xx xxx xxx',
    addr: '23, Tu Hoàng, Xuân Phương, Hà Nội',
    paid: true,
    status: 'Đang giao',
    ship: 'Giao hàng nhanh',
    note: '',
    discount: 0,
    fee: 0,
    items: [
      { sku: 'SP2804', name: 'Quần âu nam slimfit cạp lót Smart Line', color: 'Grey', size: 'XL', qty: 1, price: 499000 },
    ],
  },
  {
    id: 2803,
    date: '2026-09-28',
    name: 'Phạm Minh D',
    phone: '09xx xxx xxx',
    addr: '88, Cầu Giấy, Hà Nội',
    paid: true,
    status: 'Hoàn thành',
    ship: 'Giao hàng nhanh',
    note: 'Gọi trước khi giao',
    discount: 0,
    fee: 0,
    items: [
      { sku: 'SP2803', name: 'Áo khoác nam gió 2 lớp mũ Hyper Jacket', color: 'Black', size: 'L', qty: 1, price: 499000 },
    ],
  },
]

export const getOrderTotal = (order) => {
  // The API's thanhTien is the canonical order total. Keep item math as a
  // fallback for old mock data and responses that do not include it.
  if (Number.isFinite(order?.total)) return order.total
  const itemsTotal = (order?.items || []).reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0),
    0,
  )
  return itemsTotal - Number(order?.discount || 0) + Number(order?.fee || 0)
}
