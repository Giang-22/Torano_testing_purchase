import { useEffect, useState } from 'react'
import ClientLink from '../../components/ClientLink'
import { donHangApi } from './donHangApi'
import './DatHangThanhCongPage.css'

function getOrderStatusInfo(status) {
  switch (status) {
    case 'DANG_XU_LY':
      return { label: 'Chờ vận chuyển', color: '#0066CC' }
    case 'DANG_GIAO':
      return { label: 'Đang giao', color: '#2A7BE4' }
    case 'HOAN_THANH':
      return { label: 'Hoàn thành', color: '#108043' }
    case 'DA_HUY':
      return { label: 'Đã hủy', color: '#DB2C38' }
    default:
      return { label: 'Chưa duyệt', color: '#D97706' }
  }
}

function readInitialOrderFromSession() {
  const params = new URLSearchParams(window.location.search)
  const id = params.get('maDonHang')
  const rawOrder = sessionStorage.getItem('torano_last_order')
  if (!id || !rawOrder) return null
  try {
    const storedOrder = JSON.parse(rawOrder)
    const storedId = storedOrder.maDonHang || storedOrder.id
    return String(storedId) === String(id) ? storedOrder : null
  } catch {
    return null
  }
}

export default function DatHangThanhCongPage() {
  const [order, setOrder] = useState(readInitialOrderFromSession)
  const [loading, setLoading] = useState(() => {
    const id = new URLSearchParams(window.location.search).get('maDonHang')
    return Boolean(id) && !readInitialOrderFromSession()
  })

  useEffect(() => {
    if (order) return
    const id = new URLSearchParams(window.location.search).get('maDonHang')
    if (!id) return

    let active = true
    donHangApi.getOrderById(id)
      .then((res) => {
        if (active) setOrder(res?.data || null)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [order])

  if (loading) {
    return (
      <div className="owen-success-page">
        <div className="owen-cart-skeleton-wrap">
          <div className="owen-skeleton-line title" />
          <div className="owen-skeleton-grid">
            <div className="owen-skeleton-box main" />
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="owen-success-page">
        <div className="owen-cart-error-card">
          <h2 className="owen-error-title">KHÔNG TÌM THẤY THÔNG TIN ĐƠN HÀNG</h2>
          <p className="owen-error-desc">Có thể đơn hàng đã hoàn tất hoặc phiên làm việc đã kết thúc.</p>
          <ClientLink className="owen-error-btn" href="/san-pham">
            TIẾP TỤC MUA SẮM
          </ClientLink>
        </div>
      </div>
    )
  }

  const items = order.items || order.chiTietDonHang || []
  const orderCode = order.maDonHangCode || order.maCode || (order.maDonHang ? `#${order.maDonHang}` : `OW1-${order.id || '086255'}`)
  const shippingName = order.tenPhuongThucVanChuyen || 'Giao hàng tiêu chuẩn'
  const paymentName = order.tenPhuongThucThanhToan || 'Thanh toán khi nhận hàng'
  const recipientName = order.tenKhachHang || order.hoTenNguoiNhan || 'Khách hàng'
  const recipientPhone = order.soDienThoai || ''
  const fullAddress = order.diaChiGiaoHang || [order.diaChiCuThe, order.phuongXa, order.quanHuyen, order.tinhThanh].filter(Boolean).join(', ')

  const subtotal = Number(order.tongTienHang || order.tongTien || 0)
  const finalTotal = Number(order.thanhTien || order.tongTien || 0)
  const rawDiscount = Number(order.tienGiamGia || 0)
  const shippingFee = Number(
    order.phiVanChuyen != null
      ? order.phiVanChuyen
      : Math.max(0, finalTotal - subtotal + rawDiscount)
  )
  const diffDiscount = Math.max(0, subtotal + shippingFee - finalTotal)
  const discountAmount = Math.min(rawDiscount > 0 ? rawDiscount : diffDiscount, subtotal)
  const voucherCode = order.maGiamGiaCode || ''
  const statusInfo = getOrderStatusInfo(order.trangThai)
  const isPaid = order.trangThaiThanhToan === 'DA_THANH_TOAN'

  return (
    <div className="owen-success-page">
      <div className="owen-success-card">
        <div className="owen-success-card-header">
          <div className="owen-success-icon-wrap" aria-hidden="true">✓</div>
          <h1 className="owen-success-title">ĐẶT HÀNG THÀNH CÔNG</h1>
          <p className="owen-success-email-notice">
            Vui lòng kiểm tra email để xem thông tin đơn hàng chi tiết.
          </p>
        </div>

        <div className="owen-success-layout-grid">
          <div className="owen-success-left-col">
            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Thông Tin Đơn Hàng: </span>
              <span className="owen-success-info-val bold">{orderCode}</span>
            </div>

            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Tên KH: </span>
              <span className="owen-success-info-val">{recipientName}</span>
            </div>

            {recipientPhone && (
              <div className="owen-success-meta-line">
                <span className="owen-success-info-label">SĐT: </span>
                <span className="owen-success-info-val">{recipientPhone}</span>
              </div>
            )}

            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Địa chỉ: </span>
              <span className="owen-success-info-val">{fullAddress}</span>
            </div>

            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Phương thức vận chuyển: </span>
              <span className="owen-success-info-val">{shippingName}</span>
            </div>

            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Phương thức thanh toán: </span>
              <span className="owen-success-info-val">{paymentName}</span>
            </div>

            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Trạng thái thanh toán: </span>
              <span className="owen-success-info-val bold" style={{ color: isPaid ? '#108043' : '#D97706' }}>
                {isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </span>
            </div>

            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Trạng thái đơn hàng: </span>
              <span className="owen-success-info-val bold" style={{ color: statusInfo.color }}>
                {statusInfo.label}
              </span>
            </div>

            <div className="owen-success-meta-line">
              <span className="owen-success-info-label">Mã giảm giá: </span>
              <span className="owen-success-info-val bold">
                {voucherCode || 'Không áp dụng'}
              </span>
            </div>
          </div>

          <div className="owen-success-divider" aria-hidden="true" />

          <div className="owen-success-right-col">
            {items.length > 0 && (
              <div className="owen-success-prod-list">
                {items.map((item, idx) => {
                  const itemName = item.tenSp || item.tenSanPham || 'Sản phẩm'
                  const itemQty = item.soLuong || 1
                  const unitPrice = Number(item.donGia ?? item.giaBan ?? 0)
                  const colorText = item.mauSac || item.tenMau || ''
                  const sizeText = item.kichThuoc || item.tenKichThuoc || ''
                  const variantText = [colorText, sizeText].filter(Boolean).join(' / ')

                  return (
                    <div key={`item-${idx}`} className="owen-success-prod-item">
                      {item.hinhAnh ? (
                        <img
                          src={item.hinhAnh}
                          alt={itemName}
                          className="owen-success-thumb"
                        />
                      ) : (
                        <div className="owen-success-thumb owen-success-thumb-placeholder" aria-hidden="true" />
                      )}
                      <div className="owen-success-prod-details">
                        <div className="owen-success-prod-name">{itemName}</div>
                        <div className="owen-success-prod-price">
                          {unitPrice.toLocaleString('vi-VN')} đ
                          {itemQty > 1 && <span className="owen-success-prod-qty"> × {itemQty}</span>}
                        </div>
                        {variantText && (
                          <div className="owen-success-prod-sub">{variantText}</div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <div className="owen-success-summary-box">
              <div className="owen-success-summary-row-split">
                <div>
                  <span className="owen-success-info-label">Tạm tính: </span>
                  <span className="owen-success-info-val bold">
                    {subtotal.toLocaleString('vi-VN')} đ
                  </span>
                </div>
                <div>
                  <span className="owen-success-info-label">Phí vận chuyển: </span>
                  <span className="owen-success-info-val bold">
                    {shippingFee.toLocaleString('vi-VN')} đ
                  </span>
                </div>
              </div>

              <div className="owen-success-summary-row">
                <span className="owen-success-info-label">Giảm giá: </span>
                <span
                  className="owen-success-info-val bold"
                  style={{ color: discountAmount > 0 ? '#DB2C38' : '#000000' }}
                >
                  {discountAmount > 0 ? `-${discountAmount.toLocaleString('vi-VN')} đ` : '0 đ'}
                </span>
              </div>

              <div className="owen-success-summary-total">
                <span className="owen-success-total-label">Tổng cộng: </span>
                <span className="owen-success-info-val highlight">
                  {finalTotal.toLocaleString('vi-VN')} đ
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="owen-success-actions-bar">
        <ClientLink href="/" className="owen-btn-continue-shopping">
          TIẾP TỤC MUA SẮM
        </ClientLink>
        <ClientLink href="/tai-khoan" className="owen-btn-view-history">
          QUẢN LÝ ĐƠN HÀNG
        </ClientLink>
      </div>
    </div>
  )
}
