function CartEmpty({ onContinueShopping }) {
  return (
    <div className="owen-cart-empty">
      <div className="owen-cart-empty-icon">
        <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      </div>
      <h2 className="owen-cart-empty-title">GIỎ HÀNG CỦA BẠN ĐANG TRỐNG</h2>
      <p className="owen-cart-empty-desc">
        Hiện tại chưa có sản phẩm nào trong giỏ hàng. Hãy khám phá ngay các bộ sưu tập thời trang nam Torano mới nhất để chọn cho mình những bộ trang phục lịch lãm.
      </p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="owen-cart-empty-btn"
          onClick={onContinueShopping}
        >
          TIẾP TỤC MUA SẮM
        </button>
      </div>
    </div>
  )
}

export default CartEmpty
