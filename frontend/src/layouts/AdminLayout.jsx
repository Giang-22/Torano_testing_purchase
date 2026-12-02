import './AdminLayout.css'

const ADMIN_MENU_ITEMS = [
  { key: 'admin-san-pham', label: 'Quản lý sản phẩm', breadcrumb: 'QUẢN LÝ SẢN PHẨM' },
  { key: 'admin-danh-muc', label: 'Quản lý danh mục', breadcrumb: 'QUẢN LÝ DANH MỤC' },
  { key: 'admin-mau-sac', label: 'Quản lý màu sắc', breadcrumb: 'QUẢN LÝ MÀU SẮC' },
  { key: 'admin-kich-thuoc', label: 'Quản lý kích thước', breadcrumb: 'QUẢN LÝ KÍCH THƯỚC' },
  { key: 'admin-don-hang', label: 'Quản lý đơn hàng', breadcrumb: 'QUẢN LÝ ĐƠN HÀNG' },
]

function AdminLayout({ activeMenu, onNavigate, children }) {
  const currentMenu = ADMIN_MENU_ITEMS.find((item) => item.key === activeMenu) || ADMIN_MENU_ITEMS[0]

  return (
    <div className="owen-admin-shell">
      <aside className="owen-admin-sidebar">
        <div className="owen-admin-brand">
          <span className="owen-admin-brand-logo">TORANO</span>
          <span className="owen-admin-brand-tag">ADMIN PORTAL</span>
        </div>

        <div className="owen-admin-section-label">QUẢN LÝ CỬA HÀNG</div>
        <nav className="owen-admin-nav" aria-label="Menu quản trị">
          {ADMIN_MENU_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`owen-admin-nav-btn ${activeMenu === item.key ? 'active' : ''}`}
              onClick={() => onNavigate(item.key)}
            >
              <span>{item.label}</span>
              <span className="owen-admin-nav-dot" />
            </button>
          ))}
        </nav>

        <div className="owen-admin-sidebar-footer">
          <button
            type="button"
            className="owen-admin-back-store"
            onClick={() => onNavigate('storefront')}
          >
            ← Về Cửa Hàng
          </button>
        </div>
      </aside>

      <div className="owen-admin-workspace">
        <header className="owen-admin-topbar">
          <div className="owen-admin-breadcrumb">
            <span className="owen-admin-bc-muted">HỆ THỐNG QUẢN TRỊ</span>
            <span className="owen-admin-bc-sep">/</span>
            <span className="owen-admin-bc-current">{currentMenu.breadcrumb}</span>
          </div>
        </header>

        <main className="owen-admin-content">{children}</main>
      </div>
    </div>
  )
}

export default AdminLayout
