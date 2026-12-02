import { OrderIcon } from './IconSprite'

function AdminOrderSidebar({ pendingCount, onNavigate, onUnavailable }) {
  return (
    <aside className="admin-order-sidebar">
      <div className="admin-order-brand">TORANO<span>ADMIN PORTAL</span></div>
      <p className="admin-order-sidebar-label">MENU QUẢN TRỊ</p>
      <nav className="admin-order-sidebar-nav" aria-label="Menu đơn hàng">
        <button type="button" className="is-active" aria-current="page">
          <OrderIcon name="order" />
          <span>Quản lý đơn hàng</span>
          <b>{pendingCount}</b>
        </button>
        <button type="button" onClick={() => onNavigate('admin-san-pham')}>
          <OrderIcon name="shirt" />
          <span>Quản lý sản phẩm</span>
        </button>
      </nav>
      <div className="admin-order-sidebar-account">
        <span className="admin-order-avatar">AD</span>
        <span><strong>Admin</strong><small>Quản trị viên</small></span>
        <button type="button" aria-label="Đăng xuất" onClick={onUnavailable}>
          <OrderIcon name="logout" />
        </button>
      </div>
    </aside>
  )
}

export default AdminOrderSidebar
