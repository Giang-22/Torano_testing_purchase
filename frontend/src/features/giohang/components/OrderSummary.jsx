function formatCurrency(amount) {
  if (amount == null) return '0₫'
  return `${Number(amount).toLocaleString('vi-VN')}₫`
}

function OrderSummary({
  subtotal,
  totalCount,
  onCheckout,
}) {
  return (
    <aside className="owen-order-summary">
      <h2 className="owen-summary-title">CHI TIẾT GIỎ HÀNG</h2>

      <div className="owen-summary-calc">
        <div className="owen-calc-row">
          <span className="owen-calc-label">Tổng số lượng</span>
          <span className="owen-calc-val">{totalCount} sản phẩm</span>
        </div>

        <div className="owen-calc-divider" />

        <div className="owen-calc-total-row">
          <div>
            <span className="owen-total-label">TỔNG TIỀN</span>
            <span className="owen-total-vat">(Đã bao gồm thuế VAT)</span>
          </div>
          <span className="owen-total-amount">{formatCurrency(subtotal)}</span>
        </div>
      </div>

      <button
        type="button"
        className="owen-btn-checkout"
        disabled={totalCount === 0}
        onClick={onCheckout}
      >
        THANH TOÁN
      </button>

      <div className="owen-trust-list">
        <div className="owen-trust-item">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>Cam kết 100% chính hãng Torano Menswear</span>
        </div>
        <div className="owen-trust-item">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
          <span>Đổi trả miễn phí trong vòng 7 ngày</span>
        </div>
      </div>
    </aside>
  )
}

export default OrderSummary
