import Footer from '../components/Footer'
import Header from '../components/Header'
import Icon from '../components/Icon'
import ShopInteractions from '../components/ShopInteractions'
import ClientLink from '../components/ClientLink'

function MobileBottomNav() {

  const openCart = () => {
    window.history.pushState({}, '', '/gio-hang')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goHome = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <nav className="mobile-bottom-nav" aria-label="Điều hướng nhanh">
      <button onClick={goHome}><Icon name="home"/><span>Trang chủ</span></button>
      <ClientLink href="/san-pham"><Icon name="grid"/><span>Sản phẩm</span></ClientLink>
      <ClientLink href="/san-pham"><Icon name="search"/><span>Tìm kiếm</span></ClientLink>
      <button onClick={openCart}><Icon name="bag"/><span>Giỏ hàng</span></button>
    </nav>
  )
}

function ClientLayout({ children }) {
  return (
    <div>
      <Header />
      <main>{children}</main>
      <Footer />
      <ShopInteractions />
      <MobileBottomNav />
    </div>
  )
}

export default ClientLayout
