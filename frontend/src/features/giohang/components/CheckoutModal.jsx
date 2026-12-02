import { useState } from 'react'
import { gioHangApi } from '../gioHangApi'

function formatCurrency(amount) {
  if (amount == null) return '0₫'
  return `${Number(amount).toLocaleString('vi-VN')}₫`
}

function CheckoutModal({
  isOpen,
  selectedItems = [],
  subtotal,
  discountAmount,
  shippingFee,
  finalTotal,
  orderNote,
  onClose,
  onSuccess,
}) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [orderResult, setOrderResult] = useState(null)

  if (!isOpen) return null

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!fullName.trim()) {
      setErrorMsg('Vui lòng nhập họ và tên người nhận')
      return
    }
    if (!phone.trim()) {
      setErrorMsg('Vui lòng nhập số điện thoại người nhận')
      return
    }
    if (!address.trim()) {
      setErrorMsg('Vui lòng nhập địa chỉ giao hàng')
      return
    }

    setErrorMsg('')
    setLoading(true)

    try {
      const payload = {
        fullName,
        phone,
        address,
        paymentMethod,
        orderNote,
        items: selectedItems,
        subtotal,
        discountAmount,
        shippingFee,
        total: finalTotal,
      }
      const res = await gioHangApi.checkout(payload)
      setOrderResult({
        orderCode: res.orderCode,
        fullName,
        phone,
        address,
        total: finalTotal,
        paymentMethod,
      })
      if (onSuccess) onSuccess()
    } catch (err) {
      setErrorMsg(err.message || 'Đặt hàng thất bại. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  if (orderResult) {
    return (
      <div className="owen-checkout-backdrop" role="dialog" aria-modal="true">
        <div className="owen-checkout-box owen-checkout-success-box">
          <div className="owen-success-icon-wrap">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <span className="owen-checkout-badge">ĐẶT HÀNG THÀNH CÔNG</span>
          <h2 className="owen-success-title">CẢM ƠN QUÝ KHÁCH ĐÃ MUA HÀNG</h2>
          <p className="owen-success-desc">
            Đơn hàng của quý khách đã được ghi nhận vào hệ thống TORANO. Bộ phận chăm sóc khách hàng sẽ liên hệ xác nhận trong thời gian sớm nhất.
          </p>

          <div className="owen-order-success-card">
            <div className="owen-order-success-row">
              <span>Mã đơn hàng:</span>
              <strong>{orderResult.orderCode}</strong>
            </div>
            <div className="owen-order-success-row">
              <span>Người nhận:</span>
              <span>{orderResult.fullName} - {orderResult.phone}</span>
            </div>
            <div className="owen-order-success-row">
              <span>Địa chỉ giao hàng:</span>
              <span>{orderResult.address}</span>
            </div>
            <div className="owen-order-success-row">
              <span>Phương thức:</span>
              <span>{orderResult.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản / VNPAY'}</span>
            </div>
            <div className="owen-order-success-row owen-success-total-row">
              <span>Tổng thanh toán:</span>
              <strong>{formatCurrency(orderResult.total)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="owen-success-home-btn"
            onClick={onClose}
          >
            HOÀN TẤT & QUAY LẠI TRANG CHỦ
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="owen-checkout-backdrop" role="dialog" aria-modal="true" onClick={() => !loading && onClose()}>
      <div className="owen-checkout-box" onClick={(e) => e.stopPropagation()}>
        <div className="owen-checkout-head">
          <div>
            <span className="owen-checkout-badge">TORANO CHECKOUT</span>
            <h2 className="owen-checkout-title">XÁC NHẬN ĐẶT HÀNG</h2>
          </div>
          <button
            type="button"
            className="owen-checkout-close-btn"
            onClick={onClose}
            disabled={loading}
            aria-label="Đóng hộp thoại"
          >
            ×
          </button>
        </div>

        {errorMsg && <div className="owen-checkout-error">{errorMsg}</div>}

        <form onSubmit={handlePlaceOrder} className="owen-checkout-form">
          <div className="owen-checkout-grid">
            <div className="owen-checkout-fields">
              <h3 className="owen-checkout-section-title">1. THÔNG TIN GIAO HÀNG</h3>
              <div className="owen-form-group">
                <label className="owen-form-label">Họ và tên quý khách *</label>
                <input
                  type="text"
                  className="owen-form-input"
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="owen-form-group">
                <label className="owen-form-label">Số điện thoại liên hệ *</label>
                <input
                  type="tel"
                  className="owen-form-input"
                  placeholder="Ví dụ: 0912 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="owen-form-group">
                <label className="owen-form-label">Địa chỉ nhận hàng chi tiết *</label>
                <textarea
                  className="owen-form-textarea"
                  rows={2}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <h3 className="owen-checkout-section-title">2. PHƯƠNG THỨC THANH TOÁN</h3>
              <div className="owen-payment-options">
                <label className={`owen-payment-item ${paymentMethod === 'cod' ? 'payment-active' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  <div>
                    <strong>Thanh toán khi nhận hàng (COD)</strong>
                    <p>Quý khách kiểm tra hàng trước khi thanh toán cho shipper.</p>
                  </div>
                </label>

                <label className={`owen-payment-item ${paymentMethod === 'bank' ? 'payment-active' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank"
                    checked={paymentMethod === 'bank'}
                    onChange={() => setPaymentMethod('bank')}
                  />
                  <div>
                    <strong>Chuyển khoản ngân hàng / VNPAY-QR</strong>
                    <p>Quét mã VietQR nhanh chóng, xác nhận giao dịch tức thì.</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="owen-checkout-sidebar">
              <h3 className="owen-checkout-section-title">ĐƠN HÀNG ({selectedItems.length} MẶT HÀNG)</h3>
              <div className="owen-checkout-items-list">
                {selectedItems.map((item) => (
                  <div key={item.id} className="owen-checkout-item-row">
                    <img src={item.hinhAnh} alt={item.tenSp} className="owen-checkout-item-img" />
                    <div className="owen-checkout-item-info">
                      <span className="owen-checkout-item-name">{item.tenSp}</span>
                      <span className="owen-checkout-item-meta">{item.mauSac} / {item.kichThuoc} × {item.soLuong}</span>
                      <strong className="owen-checkout-item-price">{formatCurrency(item.donGia * item.soLuong)}</strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="owen-checkout-calc-summary">
                <div className="owen-checkout-calc-line">
                  <span>Tạm tính</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="owen-checkout-calc-line owen-calc-discount">
                    <span>Giảm giá</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="owen-checkout-calc-line">
                  <span>Phí vận chuyển</span>
                  <span>{shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}</span>
                </div>
                <div className="owen-checkout-calc-divider" />
                <div className="owen-checkout-calc-total">
                  <span>Tổng tiền</span>
                  <strong>{formatCurrency(finalTotal)}</strong>
                </div>
              </div>

              <button
                type="submit"
                className="owen-checkout-submit-btn"
                disabled={loading}
              >
                {loading ? 'ĐANG XỬ LÝ ĐƠN HÀNG...' : `ĐẶT HÀNG NGAY (${formatCurrency(finalTotal)})`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CheckoutModal

