import { ORDER_STATUSES, ORDER_STATUS_META, getOrderTotal } from '../donHangMockData'
import { OrderIcon } from './IconSprite'

const FORMAT_MONEY = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

function OrderStats({ orders, selectedStatuses, onSelectStatus }) {
  return (
    <section className="admin-order-stats" aria-label="Thống kê đơn hàng theo trạng thái">
      {ORDER_STATUSES.map((status, index) => {
        const matchingOrders = orders.filter((order) => order.status === status)
        const total = matchingOrders.reduce((sum, order) => sum + getOrderTotal(order), 0)
        const active = selectedStatuses.length === 1 && selectedStatuses[0] === status

        return (
          <button
            className={`admin-order-stat admin-order-stat-${index + 1}${active ? ' is-active' : ''}`}
            type="button"
            key={status}
            aria-pressed={active}
            onClick={() => onSelectStatus(status)}
          >
            <span className="admin-order-stat-icon"><OrderIcon name={ORDER_STATUS_META[status].icon} /></span>
            <span className="admin-order-stat-copy">
              <span className="admin-order-stat-label">{status}</span>
              <strong>{matchingOrders.length}</strong>
              <span className="admin-order-stat-total">{FORMAT_MONEY.format(total)}</span>
            </span>
          </button>
        )
      })}
    </section>
  )
}

export default OrderStats
