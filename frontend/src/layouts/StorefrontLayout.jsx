import './StorefrontLayout.css'

function StorefrontLayout({ currentView, onNavigate, currentUser, children }) {
  return (
    <div className="owen-storefront">
      <div className="owen-topbar">
        <div className="owen-topbar-inner">
          <div className="owen-topbar-left">
            <span>Hotline hỗ trợ: <strong>1900 8079</strong> (8:30 - 19:00)</span>
          </div>
          <div className="owen-topbar-links">
            <button
              type="button"
              className={`owen-topbar-link ${currentView === 'auth' ? 'active' : ''}`}
              onClick={() => onNavigate('auth')}
            >
              {currentUser ? `Tài khoản: ${currentUser.email}` : 'Đăng nhập / Đăng ký'}
            </button>
            <span className="owen-topbar-sep">|</span>
            <button
              type="button"
              className="owen-topbar-admin-btn"
              onClick={() => onNavigate('admin-san-pham')}
            >
              Khu vực Quản trị (Admin) →
            </button>
          </div>
        </div>
      </div>

      <header className="owen-header">
        <div className="owen-header-inner">
          <button
            type="button"
            className="owen-logo"
            onClick={() => onNavigate('auth')}
          >
            <span className="owen-logo-main">TORANO</span>
            <span className="owen-logo-sub">MENSWEAR</span>
          </button>

          <nav className="owen-nav" aria-label="Menu chính">
            <span className="owen-nav-item">Hàng mới về</span>
            <span className="owen-nav-item">FW26 BUSINESS</span>
            <span className="owen-nav-item">Áo Nam</span>
            <span className="owen-nav-item">Quần Nam</span>
            <span className="owen-nav-item">Phụ kiện</span>
            <span className="owen-nav-item owen-nav-sale">Giá tốt</span>
          </nav>

          <div className="owen-header-actions">
            <div className="owen-search-box">
              <input
                type="search"
                placeholder="Tìm kiếm sản phẩm..."
                aria-label="Tìm kiếm sản phẩm"
              />
            </div>
            <button
              type="button"
              className="owen-icon-btn"
              onClick={() => onNavigate('auth')}
              title="Tài khoản"
            >
              Tài khoản
            </button>
          </div>
        </div>
      </header>

      <main className="owen-main">{children}</main>

      <footer className="owen-footer">
        <div className="owen-footer-inner">
          <div className="owen-footer-col">
            <h4 className="owen-footer-brand">CÔNG TY CỔ PHẦN THỜI TRANG TORANO VIỆT NAM</h4>
            <p className="owen-footer-text">
              Lịch lãm thời trang, vững vàng bản lĩnh. Hệ thống cửa hàng thời trang nam công sở và dạo phố hiện đại.
            </p>
            <p className="owen-footer-hotline">Hotline: 1900 8079</p>
            <p className="owen-footer-text">8:30 - 19:00 tất cả các ngày trong tuần.</p>
          </div>

          <div className="owen-footer-col">
            <h4 className="owen-footer-title">GIỚI THIỆU TORANO</h4>
            <ul className="owen-footer-list">
              <li><a href="#gioi-thieu">Giới thiệu thương hiệu</a></li>
              <li><a href="#blog">Blog thời trang nam</a></li>
              <li><a href="#cua-hang">Hệ thống cửa hàng</a></li>
              <li><a href="#lien-he">Liên hệ với Torano</a></li>
              <li><a href="#bao-mat">Chính sách bảo mật</a></li>
            </ul>
          </div>

          <div className="owen-footer-col">
            <h4 className="owen-footer-title">HỖ TRỢ KHÁCH HÀNG</h4>
            <ul className="owen-footer-list">
              <li><a href="#hoi-dap">Hỏi đáp thường gặp</a></li>
              <li><a href="#khach-hang-than-thiet">Chính sách khách hàng thân thiết</a></li>
              <li><a href="#van-chuyen">Chính sách vận chuyển</a></li>
              <li><a href="#doi-tra">Quy định đổi trả hàng</a></li>
              <li><a href="#huong-dan-chon-size">Hướng dẫn chọn kích thước</a></li>
            </ul>
          </div>

          <div className="owen-footer-col">
            <h4 className="owen-footer-title">ĐĂNG KÝ NHẬN KHUYẾN MÃI</h4>
            <p className="owen-footer-text">
              Đừng bỏ lỡ hàng ngàn sản phẩm mới và chương trình ưu đãi đặc quyền từ Torano.
            </p>
            <div className="owen-footer-subscribe">
              <input type="email" placeholder="Nhập email của bạn" />
              <button type="button">ĐĂNG KÝ</button>
            </div>
          </div>
        </div>
        <div className="owen-footer-bottom">
          <span>© 2026 TORANO FASHION. Thiết kế chuẩn phong cách Owen Menswear.</span>
        </div>
      </footer>
    </div>
  )
}

export default StorefrontLayout
