import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)

function detectToastType(msg, explicitType) {
  if (explicitType) return explicitType
  const lower = (msg || '').toLowerCase()
  if (
    lower.includes('tối đa') ||
    lower.includes('chỉ còn') ||
    lower.includes('vượt quá') ||
    lower.includes('hết hàng') ||
    lower.includes('vui lòng') ||
    lower.includes('chưa') ||
    lower.includes('hết hạn')
  ) {
    return 'warning'
  }
  if (
    lower.includes('thành công') ||
    lower.includes('đã thêm') ||
    lower.includes('đã xóa') ||
    lower.includes('đã cập nhật') ||
    lower.includes('áp dụng')
  ) {
    return 'success'
  }
  if (
    lower.includes('lỗi') ||
    lower.includes('thất bại') ||
    lower.includes('không thể') ||
    lower.includes('sai')
  ) {
    return 'error'
  }
  return 'info'
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timerRef = useRef(null)

  const hideToast = useCallback(() => {
    window.clearTimeout(timerRef.current)
    setToast(null)
  }, [])

  const showToast = useCallback((nextMessage = 'Chức năng chưa sẵn sàng', explicitType = null) => {
    window.clearTimeout(timerRef.current)
    const type = detectToastType(nextMessage, explicitType)
    setToast({ message: nextMessage, type })
    const duration = nextMessage.length > 50 ? 5000 : 4200
    timerRef.current = window.setTimeout(() => setToast(null), duration)
  }, [])

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const value = useMemo(() => ({ showToast, hideToast }), [showToast, hideToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className={`toast type-${toast?.type || 'info'}${toast ? ' on' : ''}`}
        role="status"
        aria-live="polite"
      >
        <span className="toast-icon">
          {toast?.type === 'warning' && '!'}
          {toast?.type === 'success' && '✓'}
          {toast?.type === 'error' && '✕'}
          {toast?.type === 'info' && 'i'}
        </span>
        <span className="toast-msg">{toast?.message}</span>
        <button
          type="button"
          className="toast-close"
          onClick={hideToast}
          aria-label="Đóng thông báo"
        >
          ×
        </button>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast phải được dùng bên trong ToastProvider')
  return context
}
