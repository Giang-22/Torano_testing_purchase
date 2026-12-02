import { useEffect } from 'react'
import './ConfirmModal.css'

function ConfirmModal({
  isOpen,
  variant = 'default',
  badgeText,
  title,
  message,
  subMessage,
  confirmLabel = 'XÁC NHẬN',
  cancelLabel = 'HỦY BỎ',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, loading, onCancel])

  if (!isOpen) return null

  return (
    <div
      className="owen-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owen-modal-title"
      onClick={() => !loading && onCancel()}
    >
      <div
        className={`owen-modal-card variant-${variant}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="owen-modal-top">
          {badgeText ? (
            <span className={`owen-modal-badge badge-${variant}`}>
              {badgeText}
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            className="owen-modal-close"
            onClick={onCancel}
            disabled={loading}
            aria-label="Đóng hộp thoại"
          >
            ×
          </button>
        </div>

        <h3 id="owen-modal-title" className="owen-modal-title">
          {title}
        </h3>

        <p className="owen-modal-message">{message}</p>

        {subMessage && <div className="owen-modal-sub">{subMessage}</div>}

        <div className="owen-modal-actions">
          <button
            type="button"
            className="owen-modal-btn-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`owen-modal-btn-confirm btn-${variant}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'ĐANG XỬ LÝ...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
