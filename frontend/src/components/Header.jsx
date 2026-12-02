import { useEffect, useState } from 'react'
import Icon from './Icon'
import ClientLink from './ClientLink'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { gioHangApi } from '../features/giohang/gioHangApi'
import { api } from '../services/api'

const navigation = [
  { label: 'DANH MỤC SALE', sale: true, link: '/danh-muc?sale=true' },
  {
    label: 'ÁO NAM',
    link: '/danh-muc?nhom=ao-nam',
    categories: [
      { id: 1, name: 'Áo Polo', link: '/danh-muc?nhom=ao-nam&danhMuc=1', image: '/images/banners/cat_ao_polo.webp' },
      { id: 2, name: 'Áo Sơ Mi', link: '/danh-muc?nhom=ao-nam&danhMuc=2', image: '/images/banners/cat_ao_so_mi.webp' },
      { id: 3, name: 'Áo Thun', link: '/danh-muc?nhom=ao-nam&danhMuc=3', image: '/images/banners/cat_ao_thun.webp' },
      { id: 8, name: 'Áo Khoác', link: '/danh-muc?nhom=ao-nam&danhMuc=8', image: '/images/banners/cat_ao_khoac.webp' },
    ],
  },
  {
    label: 'QUẦN NAM',
    link: '/danh-muc?nhom=quan-nam',
    categories: [
      { id: 7, name: 'Quần Short', link: '/danh-muc?nhom=quan-nam&danhMuc=7', image: '/images/banners/cat_quan_short.webp' },
      { id: 5, name: 'Quần Dài Kaki', link: '/danh-muc?nhom=quan-nam&danhMuc=5', image: '/images/banners/cat_quan_kaki.webp' },
      { id: 6, name: 'Quần Jeans', link: '/danh-muc?nhom=quan-nam&danhMuc=6', image: '/images/banners/cat_quan_jean.webp' },
      { id: 4, name: 'Quần Âu', link: '/danh-muc?nhom=quan-nam&danhMuc=4', image: '/images/banners/cat_quan_au.webp' },
    ],
  },
  {
    label: 'PHỤ KIỆN',
    link: '/danh-muc?nhom=phu-kien',
    categories: [
      { id: 9, name: 'Thắt lưng & Phụ kiện', link: '/danh-muc?nhom=phu-kien&danhMuc=9', image: 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052379/torano_products/ewzikcjmehc02qyz8xg8.jpg' },
    ],
  },
  { label: 'TIN TỨC' },
]

function Header() {
  const { isAuthenticated, isAdmin } = useAuth()
  const { showToast } = useToast()
  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [cartCount, setCartCount] = useState(() => gioHangApi.getCartCount())
  const [categoryImages, setCategoryImages] = useState({})

  useEffect(() => {
    let active = true

    api.get('/san-pham').then(({ data }) => {
      if (!active) return

      const images = {}
      for (const product of data || []) {
        const categoryId = Number(product.maDanhMuc)
        if (images[categoryId]) continue

        let productImages = product.hinhAnh
        if (typeof productImages === 'string') {
          try { productImages = JSON.parse(productImages) } catch { productImages = [productImages] }
        }
        const image = Array.isArray(productImages) ? productImages[0] : productImages
        if (image) images[categoryId] = image
      }
      setCategoryImages(images)
    }).catch(() => {})

    return () => { active = false }
  }, [])

  useEffect(() => {
    gioHangApi.fetchCartCount().then((count) => {
      if (typeof count === 'number') {
        setCartCount(count)
      }
    })
  }, [isAuthenticated])

  useEffect(() => {
    const handleCartUpdate = (e) => {
      if (e.detail && typeof e.detail.count === 'number') {
        setCartCount(e.detail.count)
      } else {
        setCartCount(gioHangApi.getCartCount())
      }
    }
    window.addEventListener('torano:cart-updated', handleCartUpdate)
    return () => window.removeEventListener('torano:cart-updated', handleCartUpdate)
  }, [])

  const unavailable = (label) => showToast(`${label}: Chức năng chưa sẵn sàng`)
  const accountLabel = 'Tài khoản'

  const navigateTo = (url) => {
    setMenuOpen(false)
    window.history.pushState({}, '', url)
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openAccount = () => {
    window.history.pushState({}, '', isAuthenticated ? '/tai-khoan' : '/dang-nhap')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const openCart = () => {
    window.history.pushState({}, '', '/gio-hang')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin/san-pham')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <div className="announce">
        <div className="marquee">
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i}>
              🚚 Freeship mọi đơn hàng　 •　 🔥 Voucher lớn - Sale giá độc quyền　 •　 🔥 Đổi trả hàng trong 7 ngày　 •　
            </span>
          ))}
        </div>
      </div>

      <header className="header">
        <div className="top">
          <div className="inner">
            <button className="burger" onClick={() => setMenuOpen(true)} aria-label="Mở danh mục">
              <Icon name="menu" />
            </button>

            <a
              className="logo"
              href="/"
              onClick={(event) => {
                event.preventDefault()
                if (window.location.pathname !== '/') {
                  window.history.pushState({}, '', '/')
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              TORANO
            </a>

            <form
              className="search"
              onSubmit={(event) => {
                event.preventDefault()
                window.history.pushState({}, '', `/san-pham?q=${encodeURIComponent(search.trim())}`)
                window.dispatchEvent(new PopStateEvent('popstate'))
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Bạn đang tìm gì..."
                aria-label="Tìm kiếm sản phẩm"
              />
              <button type="submit" aria-label="Tìm kiếm">
                <Icon name="search" />
              </button>
            </form>

            <div className="actions">
              {isAdmin && (
                <button
                  type="button"
                  className="hide-m"
                  onClick={openAdmin}
                  title="Truy cập Trang Quản Trị"
                >
                  <Icon name="admin" />
                  Quản trị
                </button>
              )}
              <button className="hide-m" onClick={() => unavailable('Hệ thống Cửa hàng')}>
                <Icon name="store" />Cửa hàng
              </button>
              <button className="hide-m" onClick={openAccount}>
                <Icon name="user" />{accountLabel}
              </button>
              <button onClick={openCart}>
                <span className="cart-n">
                  <Icon name="bag" />
                  <b>{cartCount}</b>
                </span>
                Giỏ hàng
              </button>
            </div>
          </div>
        </div>

        <nav className="nav-row" aria-label="Danh mục chính">
          <ul className="nav">
            <li>
              <ClientLink href="/san-pham">TẤT CẢ SẢN PHẨM</ClientLink>
            </li>

            {navigation.map((item) => {
              const hasDropdown = Array.isArray(item.categories) && item.categories.length > 0

              return (
                <li
                  key={item.label}
                  className={`${item.sale ? 'sale ' : ''}${hasDropdown ? 'has-mega' : ''}`}
                  onClick={() => {
                    if (item.link) {
                      navigateTo(item.link)
                    } else if (!hasDropdown) {
                      unavailable(item.label)
                    }
                  }}
                >
                  <span style={{ cursor: 'pointer' }}>{item.label}</span>

                  {hasDropdown && (
                    <>
                      <Icon name="chevron" />
                      <div className="mega">
                        <ul>
                          {item.categories.map((cat) => (
                            <li
                              key={cat.name}
                              onClick={(event) => {
                                event.stopPropagation()
                                navigateTo(cat.link)
                              }}
                            >
                              <div
                                className="ph"
                                style={{
                                  backgroundImage: (cat.image || categoryImages[cat.id]) ? `url(${cat.image || categoryImages[cat.id]})` : undefined,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                }}
                              />
                              <span>{cat.name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
      </header>

      {menuOpen && (
        <>
          <button className="overlay on" aria-label="Đóng danh mục" onClick={() => setMenuOpen(false)} />
          <aside className="panel left on">
            <div className="panel-head">
              DANH MỤC
              <button onClick={() => setMenuOpen(false)} aria-label="Đóng">
                <Icon name="close" />
              </button>
            </div>
            <ul className="dm">
              {isAdmin && (
                <li>
                  <a
                    href="/admin/san-pham"
                    onClick={(e) => {
                      e.preventDefault()
                      setMenuOpen(false)
                      openAdmin()
                    }}
                    style={{
                      padding: 16,
                      fontWeight: 700,
                      color: '#323232',
                      display: 'block',
                    }}
                  >
                    Trang Quản trị (Admin)
                  </a>
                </li>
              )}
              <li>
                <a
                  href="/san-pham"
                  onClick={(e) => {
                    e.preventDefault()
                    navigateTo('/san-pham')
                  }}
                  style={{ padding: 16 }}
                >
                  Tất cả sản phẩm
                </a>
              </li>

              {navigation.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => {
                      if (item.link) navigateTo(item.link)
                      else unavailable(item.label)
                    }}
                  >
                    {item.label}
                  </button>

                  {item.categories?.map((cat) => (
                    <button
                      className="dm-sub"
                      key={cat.name}
                      onClick={() => navigateTo(cat.link)}
                    >
                      {(cat.image || categoryImages[cat.id]) && <img src={cat.image || categoryImages[cat.id]} alt="" loading="lazy" />}
                      — {cat.name}
                    </button>
                  ))}
                </li>
              ))}
            </ul>
          </aside>
        </>
      )}
    </>
  )
}

export default Header
