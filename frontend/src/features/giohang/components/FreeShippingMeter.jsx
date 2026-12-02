function formatCurrency(amount) {
  if (amount == null) return '0₫'
  return `${Number(amount).toLocaleString('vi-VN')}₫`
}

const FREESHIP_THRESHOLD = 499000

function FreeShippingMeter({ subtotal }) {
  const percent = Math.min(100, Math.round(((subtotal || 0) / FREESHIP_THRESHOLD) * 100))
  const remaining = Math.max(0, FREESHIP_THRESHOLD - (subtotal || 0))
  const isEligible = remaining === 0

  return (
    <div className={`owen-freeship-meter ${isEligible ? 'freeship-unlocked' : ''}`}>
      <div className="owen-freeship-header">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
        <span className="owen-freeship-text">
          {isEligible ? (
            <strong>Chúc mừng! Bạn được MIỄN PHÍ VẬN CHUYỂN cho đơn hàng này.</strong>
          ) : (
            <>
              Mua thêm <strong>{formatCurrency(remaining)}</strong> để được <strong>MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC</strong>
            </>
          )}
        </span>
      </div>

      <div className="owen-freeship-track">
        <div
          className="owen-freeship-bar"
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin="0"
          aria-valuemax="100"
        />
      </div>
    </div>
  )
}

export default FreeShippingMeter

