import { useEffect, useState } from 'react'
import { ORDER_FILTER_STATUSES } from '../donHangMockData'
import { OrderIcon } from './IconSprite'
import { useMemo } from 'react'

function toLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function ConfirmOrderModal({ type, order, onClose, onConfirm, isBusy = false }) {
  useEffect(() => {
    if (!type) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [type, onClose])

  if (!type || !order) return null
  const approve = type === 'approve'

  let title = `Xóa đơn hàng #${order.id}?`
  let desc = 'Đơn hàng sẽ bị xóa khỏi danh sách. Thao tác này không thể hoàn tác.'
  let confirmText = 'Đồng ý'
  let iconName = 'trash'
  let modalClass = 'is-delete'

  if (approve) {
    title = `Duyệt đơn hàng #${order.id}?`
    desc = 'Đơn hàng sẽ được chuyển sang trạng thái “Chờ vận chuyển”.'
    confirmText = 'Duyệt'
    iconName = 'check'
    modalClass = 'is-approve'
  }

  return (
    <div className="admin-order-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className={`admin-order-modal ${modalClass}`} role="dialog" aria-modal="true" aria-labelledby="admin-order-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <span className="admin-order-modal-icon"><OrderIcon name={iconName} /></span>
        <h2 id="admin-order-modal-title">{title}</h2>
        <p>{desc}</p>
        <div className="admin-order-modal-actions">
          <button type="button" className="admin-order-modal-cancel" onClick={onClose} disabled={isBusy}>Hủy</button>
          <button type="button" className="admin-order-modal-confirm" onClick={onConfirm} disabled={isBusy}>{isBusy ? 'Đang lưu...' : confirmText}</button>
        </div>
      </section>
    </div>
  )
}

function OrderFilterModal({ isOpen, selectedStatuses, statuses = ORDER_FILTER_STATUSES, onClose, onApply }) {
  const [draftStatuses, setDraftStatuses] = useState(selectedStatuses)

  useEffect(() => {
    if (isOpen) setDraftStatuses(selectedStatuses)
  }, [isOpen, selectedStatuses])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const toggle = (status) => setDraftStatuses((current) => (
    current.includes(status) ? current.filter((item) => item !== status) : [...current, status]
  ))

  return (
    <div className="admin-order-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="admin-order-modal admin-order-filter-modal" role="dialog" aria-modal="true" aria-labelledby="admin-order-filter-title" onMouseDown={(event) => event.stopPropagation()}>
        <h2 id="admin-order-filter-title">Lọc theo trạng thái</h2>
        <label className="admin-order-filter-modal-option is-all">
          <input type="checkbox" checked={draftStatuses.length === statuses.length} onChange={(event) => setDraftStatuses(event.target.checked ? statuses : [])} />
          Chọn tất cả
        </label>
        {statuses.map((status) => (
          <label className="admin-order-filter-modal-option" key={status}>
            <input type="checkbox" checked={draftStatuses.includes(status)} onChange={() => toggle(status)} />
            {status}
          </label>
        ))}
        <div className="admin-order-modal-actions">
          <button type="button" className="admin-order-modal-cancel" onClick={onClose}>Hủy</button>
          <button type="button" className="admin-order-modal-confirm" onClick={() => onApply(draftStatuses)}>Áp dụng</button>
        </div>
      </section>
    </div>
  )
}

function PaymentFilterModal({ isOpen, selectedPayments, onClose, onApply }) {
  const [draft, setDraft] = useState(selectedPayments)

  useEffect(() => {
    if (isOpen) setDraft(selectedPayments)
  }, [isOpen, selectedPayments])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null
  const options = [
    { value: 'paid', label: 'Đã thanh toán' },
    { value: 'unpaid', label: 'Chưa thanh toán' },
  ]
  const toggle = (value) => setDraft((current) => (
    current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
  ))

  return (
    <div className="admin-order-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="admin-order-modal admin-order-filter-modal" role="dialog" aria-modal="true" aria-labelledby="admin-order-payment-filter-title" onMouseDown={(event) => event.stopPropagation()}>
        <h2 id="admin-order-payment-filter-title">Lọc theo thanh toán</h2>
        <label className="admin-order-filter-modal-option is-all">
          <input type="checkbox" checked={draft.length === options.length} onChange={(event) => setDraft(event.target.checked ? options.map((item) => item.value) : [])} />
          Chọn tất cả
        </label>
        {options.map((option) => (
          <label className="admin-order-filter-modal-option" key={option.value}>
            <input type="checkbox" checked={draft.includes(option.value)} onChange={() => toggle(option.value)} />
            {option.label}
          </label>
        ))}
        <div className="admin-order-modal-actions">
          <button type="button" className="admin-order-modal-cancel" onClick={onClose}>Hủy</button>
          <button type="button" className="admin-order-modal-confirm" onClick={() => onApply(draft)}>Áp dụng</button>
        </div>
      </section>
    </div>
  )
}

function ProvinceFilterModal({ isOpen, selectedProvinces, provinces, onClose, onApply }) {
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState(selectedProvinces)

  useEffect(() => {
    if (isOpen) {
      setDraft(selectedProvinces)
      setQuery('')
    }
  }, [isOpen, selectedProvinces])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const filteredProvinces = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('vi')
    if (!normalizedQuery) return provinces
    return provinces.filter((province) => province.name.toLocaleLowerCase('vi').includes(normalizedQuery))
  }, [provinces, query])

  if (!isOpen) return null
  const allSelected = draft.length === provinces.length
  const toggleProvince = (name) => setDraft((current) => (
    current.includes(name) ? current.filter((item) => item !== name) : [...current, name]
  ))

  return (
    <div className="admin-order-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="admin-order-modal admin-order-filter-modal admin-order-province-modal" role="dialog" aria-modal="true" aria-labelledby="admin-order-province-title" onMouseDown={(event) => event.stopPropagation()}>
        <h2 id="admin-order-province-title">Lọc theo tỉnh/thành</h2>
        <label className="admin-order-province-search">
          <OrderIcon name="search" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập tên tỉnh/thành" />
        </label>
        <label className="admin-order-filter-modal-option is-all">
          <input type="checkbox" checked={allSelected} onChange={(event) => setDraft(event.target.checked ? provinces.map((province) => province.name) : [])} />
          Chọn tất cả tỉnh/thành
        </label>
        <div className="admin-order-province-list">
          {filteredProvinces.map((province) => (
            <label className="admin-order-filter-modal-option" key={province.name}>
              <input type="checkbox" checked={draft.includes(province.name)} onChange={() => toggleProvince(province.name)} />
              {province.name}
            </label>
          ))}
          {!filteredProvinces.length && <p className="admin-order-province-empty">Không tìm thấy tỉnh/thành phù hợp.</p>}
        </div>
        <div className="admin-order-modal-actions">
          <button type="button" className="admin-order-modal-cancel" onClick={onClose}>Hủy</button>
          <button type="button" className="admin-order-modal-confirm" onClick={() => onApply(draft)}>Áp dụng</button>
        </div>
      </section>
    </div>
  )
}

function OrderDateFilterModal({ isOpen, dateRange, onClose, onApply }) {
  const [start, setStart] = useState(dateRange?.start || '')
  const [end, setEnd] = useState(dateRange?.end || '')
  const [error, setError] = useState('')
  const maxDate = toLocalDateString()

  useEffect(() => {
    if (isOpen) {
      setStart(dateRange?.start || '')
      setEnd(dateRange?.end || '')
      setError('')
    }
  }, [isOpen, dateRange])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const apply = (event) => {
    event.preventDefault()
    if (start && Number.isNaN(Date.parse(`${start}T00:00:00`))) {
      setError('Ngày bắt đầu không hợp lệ.')
      return
    }
    if (end && Number.isNaN(Date.parse(`${end}T00:00:00`))) {
      setError('Ngày kết thúc không hợp lệ.')
      return
    }
    if (start && end && start >= end) {
      setError('Ngày bắt đầu phải trước ngày kết thúc.')
      return
    }
    if ((start && start > maxDate) || (end && end > maxDate)) {
      setError('Không thể chọn ngày trong tương lai.')
      return
    }
    onApply({ start, end })
  }

  return (
    <div className="admin-order-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="admin-order-modal admin-order-date-modal" role="dialog" aria-modal="true" aria-labelledby="admin-order-date-title" onMouseDown={(event) => event.stopPropagation()} onSubmit={apply}>
        <header className="admin-order-date-modal-header">
          <h2 id="admin-order-date-title">Lọc theo khoảng ngày lập</h2>
          <button type="button" onClick={onClose} aria-label="Đóng">×</button>
        </header>
        <div className="admin-order-date-fields">
          <label>Ngày bắt đầu<input type="date" value={start} max={maxDate} onChange={(event) => { setStart(event.target.value); setError('') }} /></label>
          <span className="admin-order-date-separator" aria-hidden="true">đến</span>
          <label>Ngày kết thúc<input type="date" value={end} min={start || undefined} max={maxDate} onChange={(event) => { setEnd(event.target.value); setError('') }} /></label>
        </div>
        {error && <p className="admin-order-date-error" role="alert">{error}</p>}
        <footer className="admin-order-modal-actions">
          <button type="button" className="admin-order-date-clear" onClick={() => onApply({ start: '', end: '' })}>Xóa lọc ngày</button>
          <button type="button" className="admin-order-modal-cancel" onClick={onClose}>Hủy</button>
          <button type="submit" className="admin-order-modal-confirm">Áp dụng</button>
        </footer>
      </form>
    </div>
  )
}

export { ConfirmOrderModal, OrderFilterModal, OrderDateFilterModal, PaymentFilterModal, ProvinceFilterModal }
