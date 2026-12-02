import Icon from '../../components/Icon'
import ClientLink from '../../components/ClientLink'
import ProductCard from '../../components/ProductCard'
import { useEffect, useRef, useState } from 'react'
import { useToast } from '../../context/ToastContext'
import { banners, categories, homeProductSections, products, services } from '../../data/homeMockData'
import { saveVoucherForCheckout } from '../../data/mockGiamGia'
import { getGiamGia } from '../../services/giamGiaService'
import { getHomeProductsByCategory, getHomeSaleProducts } from './homeProductService'

function Banner({ item, className = '', imageSrc }) {
  const { showToast } = useToast()
  return <a className={`ph ${className}${imageSrc ? ' banner-image' : ''}`} href={`#${item.key}`} data-banner={item.key} onClick={(event) => { event.preventDefault(); showToast(`${item.label}: Chức năng chưa sẵn sàng`) }} aria-label={item.label}>{imageSrc && <img src={imageSrc} alt={item.label} loading="lazy"/>}</a>
}

const heroSlides = [
  '/images/banners/1.webp',
  '/images/banners/2.webp',
  '/images/banners/3.webp',
]

function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % heroSlides.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [])

  const move = (direction) => {
    setActiveIndex((current) => (current + direction + heroSlides.length) % heroSlides.length)
  }

  return (
    <section className="hero hero-carousel" aria-label="Banner trang chủ">
      <div className="hero-carousel-track">
        {heroSlides.map((src, index) => (
          <img
            className={`hero-slide${index === activeIndex ? ' is-active' : ''}`}
            src={src}
            alt={`Banner TORANO ${index + 1}`}
            loading={index === 0 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            key={src}
            aria-hidden={index !== activeIndex}
          />
        ))}
      </div>
      <button className="hero-arrow hero-arrow-prev" type="button" aria-label="Banner trước" onClick={() => move(-1)}>
        <span aria-hidden="true">‹</span>
      </button>
      <button className="hero-arrow hero-arrow-next" type="button" aria-label="Banner tiếp theo" onClick={() => move(1)}>
        <span aria-hidden="true">›</span>
      </button>
      <div className="hero-dots" aria-label="Chọn banner">
        {heroSlides.map((src, index) => (
          <button
            type="button"
            className={`hero-dot${index === activeIndex ? ' is-active' : ''}`}
            aria-label={`Hiện banner ${index + 1}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            onClick={() => setActiveIndex(index)}
            key={src}
          />
        ))}
      </div>
    </section>
  )
}

function VoucherSection() {
  const { showToast } = useToast()
  const [vouchers, setVouchers] = useState([])
  const voucherTrackRef = useRef(null)

  useEffect(() => {
    let active = true
    getGiamGia().then((data) => {
      if (!active) return
      const now = new Date()
      setVouchers(data.filter((voucher) => {
        const start = voucher.ngayBatDau ? new Date(String(voucher.ngayBatDau).replace(' ', 'T')) : null
        const end = voucher.ngayKetThuc ? new Date(String(voucher.ngayKetThuc).replace(' ', 'T')) : null
        const hasUses = voucher.soLuong == null || Number(voucher.soLuong) > 0
        return hasUses && (!start || start <= now) && (!end || end >= now)
      }))
    })
    return () => { active = false }
  }, [])

  const formatMoney = (value) => `${Number(value || 0).toLocaleString('vi-VN')}₫`
  const formatDate = (value) => value
    ? new Date(String(value).replace(' ', 'T')).toLocaleDateString('vi-VN')
    : 'Không thời hạn'

  const moveVoucherTrack = (direction) => {
    const track = voucherTrackRef.current
    if (!track) return

    const firstCard = track.querySelector('.voucher')
    if (!firstCard) return

    const styles = window.getComputedStyle(track)
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0
    const distance = firstCard.getBoundingClientRect().width + gap
    const maxScroll = track.scrollWidth - track.clientWidth
    const atStart = track.scrollLeft <= 1
    const atEnd = track.scrollLeft >= maxScroll - 1

    track.scrollTo({
      left: direction > 0 && atEnd
        ? 0
        : direction < 0 && atStart
          ? maxScroll
          : track.scrollLeft + direction * distance,
      behavior: 'smooth',
    })
  }

  return <section className="voucher-section"><div className="sec-head"><h2>Độc quyền trên website</h2><div className="voucher-controls" aria-label="Điều hướng mã giảm giá"><button type="button" aria-label="Mã giảm giá trước" onClick={() => moveVoucherTrack(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button><button type="button" aria-label="Mã giảm giá tiếp theo" onClick={() => moveVoucherTrack(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div></div><div className="voucher-viewport"><div className="vouchers" id="vouchers" ref={voucherTrackRef}>{vouchers.map((voucher) => {
    const discount = voucher.loaiHinhGiamGia === 'PHAN_TRAM'
      ? `Giảm ${Number(voucher.giaTriGiam).toLocaleString('vi-VN')}%`
      : `Giảm ${formatMoney(voucher.giaTriGiam)}`
    const conditions = []
    if (voucher.donHangToiThieu != null) conditions.push(`Áp dụng cho đơn hàng từ ${formatMoney(voucher.donHangToiThieu)}`)
    if (voucher.ngayKetThuc) conditions.push(`HSD ${formatDate(voucher.ngayKetThuc)}`)
    if (voucher.soLuong != null) conditions.push(`Còn ${voucher.soLuong} lượt`)

    return <article className="voucher" key={voucher.maGiamGia}>
      <small>★ Độc quyền trên website</small>
      <div className="code">{voucher.maCode}</div>
      <div className="off">{discount}</div>
      <div className="cond">{conditions.map((condition, index) => <span key={condition}>{index > 0 && <br/>}{condition}</span>)}</div>
      <button className="btn" onClick={() => {
        saveVoucherForCheckout(voucher.maCode)
        showToast(`Đã lưu mã ${voucher.maCode}. Mã sẽ được điền sẵn tại bước thanh toán.`)
      }}>Lưu mã</button>
    </article>
  })}</div></div></section>
}

function ProductSection({ section }) {
  const { showToast } = useToast()
  const [jacketProducts, setJacketProducts] = useState([])
  const [poloProducts, setPoloProducts] = useState([])
  const [saleProducts, setSaleProducts] = useState([])
  const banner = banners.find((item) => item.key === section.banner)

  useEffect(() => {
    if (section.key !== 'khoac-lon') return undefined
    let active = true
    getHomeProductsByCategory(8)
      .then((items) => { if (active) setJacketProducts(items) })
      .catch(() => {})
    return () => { active = false }
  }, [section.key])

  useEffect(() => {
    if (section.key !== 'sale') return undefined
    let active = true
    getHomeSaleProducts()
      .then((items) => { if (active) setSaleProducts(items) })
      .catch(() => {})
    return () => { active = false }
  }, [section.key])

  useEffect(() => {
    if (section.key !== 'polo-lon') return undefined
    let active = true
    getHomeProductsByCategory(1)
      .then((items) => { if (active) setPoloProducts(items) })
      .catch(() => {})
    return () => { active = false }
  }, [section.key])

  const sectionProducts = section.key === 'khoac-lon'
    ? jacketProducts
    : section.key === 'polo-lon'
      ? poloProducts
      : products
  const bannerImage = section.key === 'khoac-lon'
    ? '/images/banners/4.png'
    : section.key === 'polo-lon'
      ? '/images/banners/5.png'
      : section.key === 'sale'
        ? '/images/banners/6.png'
      : undefined

  if (section.key === 'sale') {
    return <section className="home-sale-section">
      <Banner item={banner} className="banner" imageSrc={bannerImage}/>
      <div className="sale-section-heading">
        <span className="sale-section-kicker">🔥 SALE HOT</span>
        <div><h2>Sản phẩm đang ưu đãi</h2><p>Giá và mức giảm được lấy từ chương trình khuyến mãi đang áp dụng.</p></div>
      </div>
      <div className="grid c4 sale-products-grid" data-key={section.key}>
        {saleProducts.map((product) => <div className="sale-product" key={`sale-${product.id}`}><ProductCard product={product}/></div>)}
      </div>
      <div className="more"><button className="btn" onClick={() => showToast(`${section.action.replace(' »', '')}: Chức năng chưa sẵn sàng`)}>{section.action}</button></div>
    </section>
  }

  return <section><Banner item={banner} className="banner" imageSrc={bannerImage}/><div className="grid c4" data-key={section.key}>{sectionProducts.map((product) => <ProductCard product={product} key={`${section.key}-${product.id}`}/>)}</div><div className="more"><button className="btn" onClick={() => showToast(`${section.action.replace(' »', '')}: Chức năng chưa sẵn sàng`)}>{section.action}</button></div></section>
}

function CategorySection({ category }) {
  const { showToast } = useToast()
  const [databaseProducts, setDatabaseProducts] = useState([])
  useEffect(() => {
    const categoryIds = { polo: 1, somi: 2, aothun: 3, quanau: 4, quankaki: 5, bogio: 6, ss26: 7, khoac: 8, phukien: 9, thoitrangnam: 10 }
    const categoryId = categoryIds[category.key]
    if (!categoryId) return undefined
    let active = true
    getHomeProductsByCategory(categoryId)
      .then((items) => { if (active && items.length) setDatabaseProducts(items) })
      .catch(() => {})
    return () => { active = false }
  }, [category.key])

  const productsInCategory = (databaseProducts.length ? databaseProducts : products).slice(0, 6)
  const viewportRef = useRef(null)
  const dragStartRef = useRef(null)
  const movingRef = useRef(false)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [animated, setAnimated] = useState(true)
  const [is1024Layout, setIs1024Layout] = useState(() => window.matchMedia('(min-width: 901px) and (max-width: 1100px)').matches)
  const [isMobileLayout, setIsMobileLayout] = useState(() => window.matchMedia('(max-width: 640px)').matches)
  useEffect(() => {
    const mediaQueries = [
      [window.matchMedia('(min-width: 901px) and (max-width: 1100px)'), setIs1024Layout],
      [window.matchMedia('(max-width: 640px)'), setIsMobileLayout],
    ]
    const listeners = mediaQueries.map(([mediaQuery, setLayout]) => {
      const updateLayout = () => setLayout(mediaQuery.matches)
      mediaQuery.addEventListener('change', updateLayout)
      return [mediaQuery, updateLayout]
    })
    return () => listeners.forEach(([mediaQuery, updateLayout]) => mediaQuery.removeEventListener('change', updateLayout))
  }, [])
  const visibleCount = isMobileLayout ? 1.5 : is1024Layout ? 2 : 3
  const canLoop = productsInCategory.length > visibleCount
  const cloneCount = canLoop ? Math.min(3, productsInCategory.length) : 0
  const canNavigate = canLoop || productsInCategory.length > visibleCount
  const loopProducts = canLoop
    ? [
        ...productsInCategory.slice(-cloneCount).map((product) => ({ ...product, loopClone: 'before' })),
        ...productsInCategory,
        ...productsInCategory.slice(0, cloneCount).map((product) => ({ ...product, loopClone: 'after' })),
      ]
    : productsInCategory
  const step = viewportWidth ? (viewportWidth - 10 * (visibleCount - 1)) / visibleCount + 10 : 0
  const [position, setPosition] = useState(cloneCount)

  useEffect(() => {
    setPosition(cloneCount)
    movingRef.current = false
  }, [cloneCount, productsInCategory.length, visibleCount])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return undefined
    const observer = new ResizeObserver(([entry]) => setViewportWidth(entry.contentRect.width))
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [])

  const move = (direction) => {
    if (movingRef.current) return
    if (!canLoop) {
      const maxPosition = Math.max(0, productsInCategory.length - visibleCount)
      const nextPosition = Math.min(maxPosition, Math.max(0, position + direction))
      if (nextPosition === position) return
      movingRef.current = true
      setPosition(nextPosition)
      return
    }
    movingRef.current = true
    setPosition((current) => current + direction)
  }

  const finishTransition = (event) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform') return
    if (!canLoop) {
      movingRef.current = false
      return
    }
    if (position >= cloneCount + productsInCategory.length) {
      setAnimated(false)
      setPosition(cloneCount)
      requestAnimationFrame(() => {
        setAnimated(true)
        movingRef.current = false
      })
      return
    }
    if (position < cloneCount) {
      setAnimated(false)
      setPosition(cloneCount + productsInCategory.length - 1)
      requestAnimationFrame(() => {
        setAnimated(true)
        movingRef.current = false
      })
      return
    }
    movingRef.current = false
  }

  const startDrag = (event) => {
    if (!canNavigate || event.target.closest('button')) return
    dragStartRef.current = { x: event.clientX, pointerId: event.pointerId, captured: false }
  }

  const trackDrag = (event) => {
    const drag = dragStartRef.current
    if (!drag || drag.captured || Math.abs(event.clientX - drag.x) <= 35) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.captured = true
  }

  const finishDrag = (event) => {
    if (dragStartRef.current == null) return
    const distance = event.clientX - dragStartRef.current.x
    dragStartRef.current = null
    if (Math.abs(distance) > 35) move(distance < 0 ? 1 : -1)
  }

  return (
    <section className="cat-box">
      <div className="cat-head">
        <h2>{category.key === 'khoac' ? 'ÁO KHOÁC & ÁO THU ĐÔNG' : category.key === 'quankaki' ? 'QUẦN KAKI & KHÁC' : category.key === 'bogio' ? 'QUẦN JEANS' : category.key === 'ss26' ? 'QUẦN SHORTS' : category.name}</h2>
        <button className="btn-sm" onClick={() => showToast(`Xem tất cả ${category.name}: Chức năng chưa sẵn sàng`)}>Xem tất cả »</button>
      </div>
      <div className="cat-wrap">
        {canNavigate && (<button type="button" className="arr prev" aria-label={`Trước: ${category.name}`} onClick={() => move(-1)}><Icon name="chevron"/></button>)}
        <div className="cat-viewport" ref={viewportRef} onPointerDown={startDrag} onPointerMove={trackDrag} onPointerUp={finishDrag} onPointerCancel={() => { dragStartRef.current = null }}>
          <div
            className="cat-row"
            style={{ '--cat-width': `${viewportWidth}px`, transform: `translate3d(${-position * step}px, 0, 0)`, transition: animated ? 'transform 350ms ease' : 'none' }}
            onTransitionEnd={finishTransition}
          >
            {loopProducts.map((product, index) => <ProductCard product={product} compact key={`${category.key}-${product.loopClone || 'real'}-${product.id}-${index}`}/>) }
          </div>
        </div>
        {canNavigate && (<button type="button" className="arr next" aria-label={`Sau: ${category.name}`} onClick={() => move(1)}><Icon name="chevron"/></button>)}
      </div>
    </section>
  )
}
function HomePage() {
  const { showToast } = useToast()
  return <>
    <main>
      <HeroCarousel/>
      <div className="container">
        <VoucherSection/>
        {homeProductSections.map((section) => <ProductSection section={section} key={section.key}/>)}
        <div className="cat-grid">{categories.filter((category) => !['khoac', 'polo'].includes(category.key)).map((category) => <CategorySection category={category} key={category.key}/>)}</div>
        <div className="services" id="services">{services.map((service) => <div key={service.title}><Icon name={service.icon}/><p><strong>{service.title}</strong>{service.description && <span>{service.description}</span>}</p></div>)}</div>
      </div>
    </main>
  </>
}

export default HomePage
