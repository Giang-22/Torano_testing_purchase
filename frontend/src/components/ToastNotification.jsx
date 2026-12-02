import { useEffect } from 'react'
import './ToastNotification.css'

function ToastNotification({ toast, onClose }) {
  useEffect(() => {
    if (!toast || !toast.message) return
    const timer = setTimeout(() => {
      onClose()
    }, 4000)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!toast || !toast.message) return null

  return (
    <div
      className={`owen-toast owen-toast-${toast.type || 'success'}`}
      role="status"
      aria-live="polite"
    >
      <div className="owen-toast-content">
        <span className="owen-toast-label">
          {toast.title ||
            (toast.type === 'error'
              ? 'THÔNG BÁO LỖI'
              : toast.type === 'warning'
                ? 'ĐÃ NGỪNG KINH DOANH'
                : 'THÀNH CÔNG')}
        </span>
        <p className="owen-toast-text">{toast.message}</p>
      </div>
      <button
        type="button"
        className="owen-toast-close"
        onClick={onClose}
        aria-label="Đóng thông báo"
      >
        ×
      </button>
    </div>
  )
}

export default ToastNotification
