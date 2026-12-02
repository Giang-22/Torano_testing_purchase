import { useMemo, useState } from 'react'
import { ORDER_FILTER_STATUSES, ORDER_STATUSES, getOrderTotal } from '../donHangMockData'
import { OrderIcon } from './IconSprite'

const AVATAR_COLORS = ['#c8963e', '#2563b8', '#7c3aed', '#1e8a4c', '#c0392b', '#0e7490']
const MONEY = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })
const DATE = new Intl.DateTimeFormat('vi-VN')

function initials(name) {
  return name.split(' ').slice(-2).map((part) => part[0]).join('').toUpperCase()
}

function OrderTable({
  orders,
  emptyMessage = 'Không có đơn hàng phù hợp',
  totalOrders,
  keyword,
  onKeywordChange,
  selectedStatuses,
  onStatusesChange,
  onOpenStatusFilter,
  onOpenDateFilter,
  dateRange,
  selectedProvinces,
  provinceCount,
  onOpenAddressFilter,
  paymentFilter,
  onOpenPaymentFilter,
  sort,
  onSort,
  onOpenOrder,
  onApprove,
  onDelete,
}) {
  const [pageSize, setPageSize] = useState(10)
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(orders.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleStart = orders.length ? (currentPage - 1) * pageSize + 1 : 0
  const visibleEnd = Math.min(currentPage * pageSize, orders.length)
  const pageOrders = useMemo(
    () => orders.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [currentPage, orders, pageSize],
  )

  return (
    <section className="admin-order-list-section">
      <div className="admin-order-list-toolbar">
        <label className="admin-order-search">
          <OrderIcon name="search" />
          <input
            type="search"
            value={keyword}
            onChange={(event) => onKeywordChange(event.target.value)}
            placeholder="Tìm theo mã đơn hoặc tên khách hàng"
            aria-label="Tìm theo mã đơn hoặc tên khách hàng"
          />
        </label>
      </div>

      <div className="admin-order-table-card">
        <div className="admin-order-table-scroll">
          <table className="admin-order-table">
            <colgroup>
              <col className="admin-order-col-id" />
              <col className="admin-order-col-date" />
              <col className="admin-order-col-customer" />
              <col className="admin-order-col-address" />
              <col className="admin-order-col-payment" />
              <col className="admin-order-col-total" />
              <col className="admin-order-col-status" />
              <col className="admin-order-col-actions" />
            </colgroup>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>
                  <button type="button" className={`admin-order-th-action${dateRange?.start || dateRange?.end ? ' is-filtered' : ''}`} onClick={onOpenDateFilter} aria-haspopup="dialog">
                    Ngày lập <OrderIcon name="calendar" />
                  </button>
                </th>
                <th>Khách hàng</th>
                <th>
                  <button type="button" className={`admin-order-th-action${selectedProvinces.length < provinceCount ? ' is-filtered' : ''}`} onClick={onOpenAddressFilter} aria-haspopup="dialog">
                    Địa chỉ giao <OrderIcon name="filter" />
                  </button>
                </th>
                <th>
                  <button type="button" className={`admin-order-th-action${paymentFilter.length < 2 ? ' is-filtered' : ''}`} onClick={onOpenPaymentFilter} aria-haspopup="dialog">
                    Thanh toán <OrderIcon name="filter" />
                  </button>
                </th>
                <th className="is-right">
                  <button type="button" className="admin-order-th-action" onClick={() => onSort('total')}>
                    Thành tiền <OrderIcon name={sort?.key === 'total' ? (sort.direction > 0 ? 'sort-asc' : 'sort-desc') : 'sort'} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className={`admin-order-th-action${selectedStatuses.length < ORDER_FILTER_STATUSES.length ? ' is-filtered' : ''}`}
                    onClick={onOpenStatusFilter}
                    aria-haspopup="dialog"
                  >
                    Trạng thái <OrderIcon name="filter" />
                  </button>
                </th>
                <th aria-label="Thao tác" />
              </tr>
            </thead>
            <tbody>
              {pageOrders.length ? pageOrders.map((order) => (
                <tr
                  key={order.id}
                  className="admin-order-row-clickable"
                  tabIndex={0}
                  aria-label={`Mở chi tiết đơn hàng ${order.id}`}
                  onClick={() => onOpenOrder(order.id)}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onOpenOrder(order.id)
                    }
                  }}
                >
                  <td><button className="admin-order-id" type="button" onClick={() => onOpenOrder(order.id)}>#{order.id}</button></td>
                  <td>{DATE.format(new Date(`${order.date}T00:00:00`))}</td>
                  <td>
                    <div className="admin-order-customer">
                      <span className="admin-order-customer-avatar" style={{ backgroundColor: AVATAR_COLORS[order.id % AVATAR_COLORS.length] }}>{initials(order.name)}</span>
                      <span><strong>{order.name}</strong><small>{order.phone}</small></span>
                    </div>
                  </td>
                  <td><span className="admin-order-address" title={order.addr}>{order.addr}</span></td>
                  <td><span className={`admin-order-payment ${order.paid ? 'is-paid' : 'is-unpaid'}`}>{order.paid ? 'Đã thanh toán' : 'Chưa thanh toán'}</span></td>
                  <td className="is-right admin-order-money">{MONEY.format(getOrderTotal(order))}</td>
                  <td><span className={`admin-order-status-pill ${order.status === 'Đã hủy' ? 'status-huy' : `status-${ORDER_STATUSES.indexOf(order.status) + 1}`}`}>{order.status}</span></td>
                  <td onClick={(event) => event.stopPropagation()}>
                    {order.status === ORDER_STATUSES[0] ? (
                      <div className="admin-order-row-actions">
                        <button type="button" className="admin-order-approve" onClick={() => onApprove(order.id)} aria-label={`Duyệt đơn ${order.id}`} title={`Duyệt đơn ${order.id}`}>Duyệt đơn</button>
                        <button type="button" className="admin-order-delete" onClick={() => onDelete(order.id)} aria-label={`Xóa đơn ${order.id}`} title={`Xóa đơn ${order.id}`}>Xóa</button>
                      </div>
                    ) : (
                      <div className="admin-order-row-actions">
                        <button type="button" className="admin-order-view-action" onClick={() => onOpenOrder(order.id)}>Xem</button>
                      </div>
                    )}
                  </td>
                </tr>
              )) : (
                <tr><td className="admin-order-empty" colSpan="8">{emptyMessage}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="admin-order-pagination">
          <div className="admin-order-pagination-summary">
            <span>Tổng số {totalOrders} đơn hàng</span>
            <span>Đang hiển thị {visibleStart}–{visibleEnd} trong {orders.length} đơn hàng</span>
          </div>
          <label className="admin-order-page-size">
            Số đơn mỗi trang
            <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }}>
              <option value={10}>10 đơn/trang</option>
              <option value={25}>25 đơn/trang</option>
              <option value={50}>50 đơn/trang</option>
            </select>
          </label>
          <nav className="admin-order-page-controls" aria-label="Phân trang đơn hàng">
            <button type="button" aria-label="Trang đầu" disabled={currentPage === 1} onClick={() => setPage(1)}>«</button>
            <button type="button" aria-label="Trang trước" disabled={currentPage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))}>‹</button>
            <span>Trang {currentPage} / {pageCount}</span>
            <button type="button" aria-label="Trang sau" disabled={currentPage === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))}>›</button>
            <button type="button" aria-label="Trang cuối" disabled={currentPage === pageCount} onClick={() => setPage(pageCount)}>»</button>
          </nav>
        </footer>
      </div>
    </section>
  )
}

export default OrderTable
