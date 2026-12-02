import { ORDER_STATUSES, ORDER_STATUS_META, getOrderTotal } from '../donHangMockData'
import { OrderIcon } from './IconSprite'

const MONEY = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })
const DATE = new Intl.DateTimeFormat('vi-VN')

function OrderDetail({ order, onBack, onApprove, onDelete }) {
  if (!order) return null
  const currentStep = ORDER_STATUSES.indexOf(order.status)
  const subtotal = order.items.reduce((sum, item) => sum + item.qty * item.price, 0)

  return (
    <section className="admin-order-detail">
      <div className="admin-order-detail-heading">
        <button type="button" className="admin-order-back" onClick={onBack}><OrderIcon name="back" />Quay lại danh sách</button>
        <div className="admin-order-detail-title-row">
          <div>
            <p className="admin-order-detail-kicker">CHI TIẾT ĐƠN HÀNG</p>
            <h1>Đơn hàng #{order.id}</h1>
            <span className="admin-order-detail-date">Lập ngày {DATE.format(new Date(`${order.date}T00:00:00`))}</span>
          </div>
          <div className="admin-order-detail-actions">
            {order.status === ORDER_STATUSES[0] ? (
              <>
                <button type="button" className="admin-order-detail-approve" onClick={() => onApprove(order.id)}><OrderIcon name="check" />Duyệt đơn</button>
                <button type="button" className="admin-order-detail-delete" onClick={() => onDelete(order.id)}><OrderIcon name="trash" />Xóa đơn</button>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {order.status === 'Đã hủy' ? (
        <div style={{
          background: '#FFF5F5',
          border: '1px solid #DB2C38',
          borderRadius: '8px',
          padding: '16px 20px',
          color: '#DB2C38',
          fontWeight: 600,
          fontSize: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <OrderIcon name="trash" />
          <span>Đơn hàng này đã bị khách hàng hủy bỏ. Quản trị viên không thể duyệt hay thao tác đơn hàng này.</span>
        </div>
      ) : (
        <div className="admin-order-progress-card" aria-label="Tiến trình đơn hàng">
          {ORDER_STATUSES.map((status, index) => {
            const state = index < currentStep ? 'is-done' : index === currentStep ? 'is-current' : ''
            const iconName = index < currentStep ? 'check' : ORDER_STATUS_META[status].icon
            return (
              <div className={`admin-order-progress-step ${state}`} key={status}>
                <span><OrderIcon name={iconName} /></span>
                <strong>{status}</strong>
              </div>
            )
          })}
        </div>
      )}

      <div className="admin-order-detail-columns">
        <section className="admin-order-info-card">
          <h2>Thông tin khách hàng</h2>
          <div className="admin-order-info-row"><span><OrderIcon name="user" /></span><div><small>Khách hàng</small><strong>{order.name} · {order.phone}</strong></div></div>
          <div className="admin-order-info-row"><span><OrderIcon name="pin" /></span><div><small>Địa chỉ giao</small><strong>{order.addr}</strong></div></div>
          <div className="admin-order-info-row"><span><OrderIcon name="calendar" /></span><div><small>Ngày lập</small><strong>{DATE.format(new Date(`${order.date}T00:00:00`))}</strong></div></div>
        </section>
        <section className="admin-order-info-card">
          <h2>Thanh toán & vận chuyển</h2>
          <div className="admin-order-info-row"><span><OrderIcon name="card" /></span><div><small>Thanh toán</small><strong>{order.paid ? 'Đã thanh toán' : 'Chưa thanh toán'}</strong></div></div>
          <div className="admin-order-info-row"><span><OrderIcon name="truck" /></span><div><small>Vận chuyển</small><strong>{order.ship}</strong></div></div>
          <div className="admin-order-info-row"><span><OrderIcon name="note" /></span><div><small>Ghi chú</small><strong>{order.note || 'Không có ghi chú'}</strong></div></div>
        </section>
      </div>

      <section className="admin-order-detail-products">
        <h2>Sản phẩm trong đơn</h2>
        <div className="admin-order-detail-table-scroll">
          <table className="admin-order-products-table">
            <colgroup>
              <col className="admin-order-product-code-col" />
              <col className="admin-order-product-name-col" />
              <col className="admin-order-product-color-col" />
              <col className="admin-order-product-size-col" />
              <col className="admin-order-product-quantity-col" />
              <col className="admin-order-product-price-col" />
              <col className="admin-order-product-subtotal-col" />
            </colgroup>
            <thead><tr><th>Mã SP</th><th>Sản phẩm</th><th>Màu</th><th>Kích thước</th><th className="is-center">Số lượng</th><th className="is-right">Giá bán</th><th className="is-right">Thành tiền</th></tr></thead>
            <tbody>{order.items.map((item) => (
              <tr key={item.sku}>
                <td className="admin-order-product-code">#{item.sku.replace('SP', '')}</td>
                <td><div className="admin-order-product-name"><strong>{item.name}</strong></div></td>
                <td>{item.color}</td><td>{item.size}</td>
                <td className="is-center">{item.qty}</td><td className="is-right">{MONEY.format(item.price)}</td>
                <td className="is-right"><strong>{MONEY.format(item.qty * item.price)}</strong></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div className="admin-order-totals">
          <div><span>Tạm tính</span><span>{MONEY.format(subtotal)}</span></div>
          <div><span>Giảm giá</span><span>{order.discount > 0 ? `−${MONEY.format(order.discount)}` : MONEY.format(0)}</span></div>
          <div><span>Phí vận chuyển</span><span>{MONEY.format(order.fee)}</span></div>
          <div className="is-grand-total"><strong>Tổng thanh toán</strong><strong>{MONEY.format(getOrderTotal(order))}</strong></div>
        </div>
      </section>
    </section>
  )
}

export default OrderDetail
