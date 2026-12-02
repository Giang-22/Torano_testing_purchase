function formatCurrency(amount) {
  if (amount == null) return '0₫'
  return `${Number(amount).toLocaleString('vi-VN')}₫`
}

function CartSuggestions({ suggestions = [], onAddSuggestion }) {
  if (!suggestions.length) return null

  return (
    <section className="owen-cart-suggestions-section">
      <div className="owen-cart-sugg-head">
        <h3 className="owen-cart-sugg-title">GỢI Ý PHỐI ĐỒ DÀNH RIÊNG CHO BẠN</h3>
        <span className="owen-cart-sugg-sub">Các sản phẩm kết hợp hoàn hảo cùng giỏ hàng của bạn</span>
      </div>

      <div className="owen-cart-sugg-grid">
        {suggestions.map((item) => (
          <div key={item.id} className="owen-cart-sugg-card">
            <div className="owen-cart-sugg-thumb-wrap">
              <img
                src={item.hinhAnh}
                alt={item.tenSp}
                className="owen-cart-sugg-img"
                loading="lazy"
              />
            </div>
            <div className="owen-cart-sugg-info">
              <h4 className="owen-cart-sugg-name" title={item.tenSp}>
                {item.tenSp}
              </h4>
              <div className="owen-cart-sugg-meta">
                <span>{item.mauSac}</span>
                <span>•</span>
                <span>{item.kichThuoc}</span>
              </div>
              <div className="owen-cart-sugg-price-row">
                <span className="owen-cart-sugg-price">{formatCurrency(item.donGia)}</span>
                {item.giaGoc && (
                  <span className="owen-cart-sugg-old">{formatCurrency(item.giaGoc)}</span>
                )}
              </div>
              <button
                type="button"
                className="owen-cart-sugg-add-btn"
                onClick={() => onAddSuggestion(item)}
              >
                + Thêm vào giỏ
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default CartSuggestions

