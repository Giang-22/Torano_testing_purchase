import { useEffect, useRef, useState } from 'react'
import ClientLink from '../../components/ClientLink'
import { sanPhamApi } from './sanPhamApi'
import { gioHangApi } from '../giohang/gioHangApi'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import ProductCard from '../../components/ProductCard'
import { getWishlist, toggleWishlistProduct } from './wishlistStorage'
import './ChiTietSanPhamPage.css'

function resolveColorHex(rawName) {
  const name = String(rawName || '').trim().toLocaleLowerCase('vi')
  if (!name) return '#9E9E9E'

  if (name.includes('kem') || name.includes('cream')) return '#F3EDE2'
  if (name.includes('trắng') || name.includes('white')) return '#FFFFFF'
  if (name.includes('đen') || name.includes('black')) return '#1A1A1A'
  if (name.includes('navy') || name.includes('xanh đen')) return '#1B2A4A'
  if (name.includes('xanh rêu') || name.includes('rêu')) return '#4B5320'
  if (name.includes('xanh dương') || name.includes('xanh biển') || name.includes('blue')) return '#2A52BE'
  if (name.includes('xám chì') || name.includes('xám đậm')) return '#4A4A4A'
  if (name.includes('xám') || name.includes('ghi') || name.includes('gray') || name.includes('grey')) return '#808080'
  if (name.includes('be') || name.includes('nâu nhạt') || name.includes('sand')) return '#E8DFD0'
  if (name.includes('nâu') || name.includes('brown')) return '#6B4423'
  if (name.includes('hồng') || name.includes('pink')) return '#F4C2C2'
  if (name.includes('vàng') || name.includes('yellow')) return '#E5B80B'

  return '#9E9E9E'
}

function toProductCardData(product, variants = []) {
  const availableVariants = variants.filter((variant) =>
    variant.tinhTrang === 'DANG_BAN' && Number(variant.soLuongTon) > 0
  )
  const cheapestVariant = [...availableVariants].sort((a, b) => Number(a.donGia) - Number(b.donGia))[0]
  const colors = [...new Map(availableVariants
    .filter((variant) => variant.tenMau)
    .map((variant) => [variant.maMau, { id: variant.maMau, name: variant.tenMau }])).values()]

  return {
    id: product.maSanPham,
    name: product.tenSanPham,
    img: product.hinhAnh?.[0] || '',
    price: cheapestVariant ? Number(cheapestVariant.donGia) : null,
    oldPrice: cheapestVariant?.giaGoc != null && Number(cheapestVariant.giaGoc) > Number(cheapestVariant.donGia)
      ? Number(cheapestVariant.giaGoc)
      : null,
    discount: Number(cheapestVariant?.phanTramGiam) || 0,
    sizes: [...new Set(availableVariants.map((variant) => variant.tenKichThuoc).filter(Boolean))],
    sizeIds: Object.fromEntries(availableVariants.map((variant) => [variant.tenKichThuoc, variant.maKichThuoc])),
    variants: availableVariants,
    colors: colors.map((color) => ({ ...color, hex: resolveColorHex(color.name) })),
  }
}

const DESCRIPTION_HEADINGS = [
  'THÔNG TIN SẢN PHẨM:',
  'SMART FABRIC:',
  'FORM SMART:',
  'SMART FIT:',
  'SMART CHOICE:',
  'Smart Fabric:',
  'Form Smart:',
  'Smart Fit:',
  'Smart Choice:',
  'Chất liệu:',
  'Màu sắc:',
  'Phom dáng:',
  'Size:',
  'Xuất xứ:',
  'Tính năng nổi bật:',
  'Mix:',
  'Hướng dẫn sử dụng:',
  'Lưu ý nhỏ:',
  'CHÍNH SÁCH ĐỔI:',
]

function formatDescription(rawDescription) {
  let text = String(rawDescription || '').replace(/\r\n?/g, '\n').trim()
  if (!text) return { description: [], care: [], policy: [] }

  const headingPattern = DESCRIPTION_HEADINGS
    .map((heading) => heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')
  text = text
    .replace(/\s*📍\s*/g, '\n')
    .replace(/\s*📌\s*/g, '\n')
    .replace(new RegExp(`\\s*(${headingPattern})`, 'gi'), '\n$1')
    .replace(/([+•])\s*/g, '\n$1 ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const result = { description: [], care: [], policy: [] }
  let section = 'description'

  text.split(/\n+/).map((line) => line.trim()).filter(Boolean).forEach((line, index) => {
    const heading = DESCRIPTION_HEADINGS.find((item) =>
      line.toLocaleLowerCase('vi').startsWith(item.toLocaleLowerCase('vi'))
    )
    const isBullet = /^[+•-]\s*/.test(line)
    const content = line.replace(/^[+•-]\s*/, '').trim()
    const headingText = heading ? line.slice(0, heading.length).replace(/:$/, '') : null

    if (headingText?.toLocaleLowerCase('vi') === 'hướng dẫn sử dụng' || headingText?.toLocaleLowerCase('vi') === 'lưu ý nhỏ') {
      section = 'care'
      result.care.push({ id: `${index}-${line.slice(0, 20)}`, heading: headingText, content: line.slice(heading.length).trim(), isBullet: false })
      return
    }
    if (headingText?.toLocaleLowerCase('vi') === 'chính sách đổi') {
      section = 'policy'
      const content = line.slice(heading.length).trim()
      if (content) {
        result.policy.push({ id: `${index}-${line.slice(0, 20)}`, heading: null, content, isBullet: false })
      }
      return
    }

    result[section].push({
      id: `${index}-${line.slice(0, 20)}`,
      heading: headingText,
      content: heading ? line.slice(heading.length).trim() : content,
      isBullet,
    })
  })

  return result
}

export default function ChiTietSanPhamPage({ id }) {
  const { showToast } = useToast()
  const { user, isAuthenticated } = useAuth()
  const [product, setProduct] = useState(null)
  const [variants, setVariants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedColorId, setSelectedColorId] = useState(null)
  const [selectedSizeId, setSelectedSizeId] = useState(null)
  const [quantityInput, setQuantityInput] = useState('1')
  const parsedQuantity = Number.parseInt(quantityInput, 10)
  const quantity = Number.isFinite(parsedQuantity) && parsedQuantity >= 1 ? parsedQuantity : 1
  const [isWishlist, setIsWishlist] = useState(false)
  const [showSizeGuide, setShowSizeGuide] = useState(false)
  const [openAccordion, setOpenAccordion] = useState('mota')
  const [recommendedProducts, setRecommendedProducts] = useState([])
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState([])
  const [recentProductsOffset, setRecentProductsOffset] = useState(0)
  const [recentProductsAtEnd, setRecentProductsAtEnd] = useState(false)
  const recentProductsViewportRef = useRef(null)

  const moveRecentProducts = (direction) => {
    const viewport = recentProductsViewportRef.current
    const card = viewport?.querySelector('.owen-pdp-product-card')
    if (!viewport || !card) return
    const gap = Number.parseFloat(window.getComputedStyle(viewport.firstElementChild).gap) || 0
    viewport.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: 'smooth' })
  }

  useEffect(() => {
    setRecentProductsOffset(0)
    const viewport = recentProductsViewportRef.current
    if (!viewport) return undefined
    viewport.scrollLeft = 0
    const frame = window.requestAnimationFrame(() => {
      setRecentProductsAtEnd(viewport.scrollWidth <= viewport.clientWidth + 2)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [recentlyViewedProducts])

  useEffect(() => {
    const syncWishlist = () => {
      const wishlist = getWishlist(user)
      setIsWishlist(wishlist.some((item) => String(item.maSanPham ?? item.id) === String(id)))
    }
    syncWishlist()
    window.addEventListener('torano:wishlist-updated', syncWishlist)
    window.addEventListener('storage', syncWishlist)
    return () => {
      window.removeEventListener('torano:wishlist-updated', syncWishlist)
      window.removeEventListener('storage', syncWishlist)
    }
  }, [id, user])

  useEffect(() => {
    const imageCount = Array.isArray(product?.hinhAnh)
      ? product.hinhAnh.filter(Boolean).length
      : 0
    if (loading || imageCount < 2) return undefined

    const timer = window.setInterval(() => {
      setSelectedImageIndex((current) => (current + 1) % imageCount)
    }, 4000)

    return () => window.clearInterval(timer)
  }, [loading, product])

  useEffect(() => {
    if (loading || !product || String(product.maSanPham) !== String(id)) return undefined

    let cancelled = false
    const storageKey = 'torano-recently-viewed'
    let previousIds = []
    try {
      const savedIds = JSON.parse(localStorage.getItem(storageKey) || '[]')
      if (Array.isArray(savedIds)) previousIds = savedIds.map(String)
    } catch {}

    const currentId = String(product.maSanPham)
    const recentIds = [currentId, ...previousIds.filter((savedId) => savedId !== currentId)].slice(0, 12)
    try {
      localStorage.setItem(storageKey, JSON.stringify(recentIds))
    } catch {}

    Promise.all([sanPhamApi.getAll(), sanPhamApi.getAllChiTiet()]).then(([productsResponse, variantsResponse]) => {
      if (cancelled) return
      const allProducts = (productsResponse?.data || []).filter((item) => item.tinhTrang === 'DANG_BAN')
      const variantsByProduct = new Map()
      for (const variant of variantsResponse?.data || []) {
        const key = String(variant.maSanPham)
        const productVariants = variantsByProduct.get(key) || []
        productVariants.push(variant)
        variantsByProduct.set(key, productVariants)
      }
      const cardDataById = new Map(allProducts.map((item) => [
        String(item.maSanPham),
        toProductCardData(item, variantsByProduct.get(String(item.maSanPham)) || []),
      ]))
      setRecommendedProducts(allProducts
        .filter((item) => String(item.maSanPham) !== currentId && String(item.maDanhMuc) === String(product.maDanhMuc))
        .slice(0, 8)
        .map((item) => cardDataById.get(String(item.maSanPham))))
      setRecentlyViewedProducts(recentIds
        .slice(1)
        .map((recentId) => cardDataById.get(recentId))
        .filter(Boolean)
        .slice(0, 8))
    }).catch(() => {
      if (!cancelled) {
        setRecommendedProducts([])
        setRecentlyViewedProducts([])
      }
    })

    return () => { cancelled = true }
  }, [id, loading, product?.maSanPham, product?.maDanhMuc])

  const fetchProductAndVariants = async () => {
    setLoading(true)
    setError('')
    try {
      const [productRes, variantsRes] = await Promise.all([
        sanPhamApi.getById(id),
        sanPhamApi.getVariantsByProductId(id)
      ])
      const prodData = productRes?.data
      const varsData = variantsRes?.data || []
      const activeVariants = varsData.filter((variant) => variant.tinhTrang === 'DANG_BAN')
      setProduct(prodData)
      setVariants(activeVariants)

      if (activeVariants.length > 0) {
        const params = new URLSearchParams(window.location.search)
        const requestedColorId = params.get('maMau')
        const requestedSizeId = params.get('maKichThuoc')
        const requestedColorName = params.get('tenMau')
        const requestedSizeName = params.get('tenKichThuoc')
        const colorMatches = (variant) =>
          (requestedColorId && String(variant.maMau) === requestedColorId) ||
          (requestedColorName && variant.tenMau === requestedColorName)
        const sizeMatches = (variant) =>
          (requestedSizeId && String(variant.maKichThuoc) === requestedSizeId) ||
          (requestedSizeName && variant.tenKichThuoc === requestedSizeName)
        const exactVariant = activeVariants.find((variant) => colorMatches(variant) && sizeMatches(variant))
        const colorVariant = activeVariants.find(colorMatches)
        const initialVariant = exactVariant || colorVariant || activeVariants[0]
        const matchingSize = activeVariants.find((variant) =>
          variant.maMau === initialVariant.maMau && sizeMatches(variant)
        )
        setSelectedColorId(initialVariant.maMau)
        setSelectedSizeId(matchingSize?.maKichThuoc || initialVariant.maKichThuoc)
      }
    } catch (err) {
      setError(err.message || 'Không thể tải thông tin sản phẩm')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProductAndVariants()
    const handleStockUpdate = () => {
      fetchProductAndVariants()
    }
    window.addEventListener('torano:stock-updated', handleStockUpdate)
    window.addEventListener('popstate', handleStockUpdate)
    window.addEventListener('focus', handleStockUpdate)
    return () => {
      window.removeEventListener('torano:stock-updated', handleStockUpdate)
      window.removeEventListener('popstate', handleStockUpdate)
      window.removeEventListener('focus', handleStockUpdate)
    }
  }, [id])

  if (loading) {
    return (
      <div className="owen-pdp-page">
        <div className="owen-pdp-breadcrumb">
          <ClientLink href="/">TRANG CHỦ</ClientLink>
          <span>&gt;</span>
          <span>Chi tiết sản phẩm</span>
        </div>
        <div className="owen-cart-skeleton-wrap">
          <div className="owen-skeleton-line title" />
          <div className="owen-skeleton-grid">
            <div className="owen-skeleton-box main" />
            <div className="owen-skeleton-box side" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="owen-pdp-page">
        <div className="owen-pdp-breadcrumb">
          <ClientLink href="/">TRANG CHỦ</ClientLink>
          <span>&gt;</span>
          <span>Chi tiết sản phẩm</span>
        </div>
        <div className="owen-cart-error-card">
          <h2 className="owen-error-title">LỖI TẢI THÔNG TIN SẢN PHẨM</h2>
          <p className="owen-error-desc">{error}</p>
          <button type="button" className="owen-error-btn" onClick={fetchProductAndVariants}>
            THỬ LẠI
          </button>
        </div>
      </div>
    )
  }

  if (!product || product.tinhTrang !== 'DANG_BAN') {
    return (
      <div className="owen-pdp-page">
        <div className="owen-pdp-breadcrumb">
          <ClientLink href="/">TRANG CHỦ</ClientLink>
          <span>&gt;</span>
          <span>Chi tiết sản phẩm</span>
        </div>
        <div className="owen-cart-error-card">
          <h2 className="owen-error-title">SẢN PHẨM KHÔNG CÒN ĐƯỢC BÁN</h2>
          <p className="owen-error-desc">Mời bạn khám phá các bộ sưu tập khác tại TORANO.</p>
          <ClientLink className="owen-error-btn" href="/san-pham">
            XEM SẢN PHẨM KHÁC
          </ClientLink>
        </div>
      </div>
    )
  }

  const rawImages = Array.isArray(product.hinhAnh) ? product.hinhAnh.filter(Boolean) : []
  const images = rawImages.length > 0 ? rawImages : ['https://via.placeholder.com/600x800?text=Torano']

  const uniqueColors = Array.from(
    new Map(
      variants.filter((v) => v.tinhTrang === 'DANG_BAN').map((v) => [v.maMau, { id: v.maMau, name: v.tenMau }])
    ).values()
  )

  const activeColor = uniqueColors.find((c) => c.id === selectedColorId) || uniqueColors[0]
  const descriptionSections = formatDescription(product.moTa)
  const descriptionItems = descriptionSections.description
  const renderDescriptionItems = (items) => (
    items.map((item) => (
      <div className={`owen-description-line${item.isBullet ? ' is-bullet' : ''}`} key={item.id}>
        {item.heading && <strong className="owen-description-heading">{item.heading}</strong>}
        {item.isBullet && <span className="owen-description-bullet" aria-hidden="true">•</span>}
        {item.content && <span>{item.content}</span>}
      </div>
    ))
  )

  const sizesForColor = variants.filter((v) => v.maMau === activeColor?.id)
  const uniqueSizes = Array.from(
    new Map(
      sizesForColor.map((v) => [v.maKichThuoc, { id: v.maKichThuoc, name: v.tenKichThuoc, stock: v.soLuongTon }])
    ).values()
  )

  const selectedVariant = variants.find(
    (v) => v.maMau === activeColor?.id && v.maKichThuoc === selectedSizeId
  ) || sizesForColor[0] || variants[0]

  const hasPromotion = Boolean(selectedVariant?.coKhuyenMai && selectedVariant?.phanTramGiam > 0)
  const currentPrice = Number(selectedVariant?.donGia ?? 0)
  const originalPrice = Number(selectedVariant?.giaGoc ?? (hasPromotion ? Math.round(currentPrice / (1 - selectedVariant.phanTramGiam / 100)) : currentPrice))
  const discountPercent = selectedVariant?.phanTramGiam ? Math.round(Number(selectedVariant.phanTramGiam)) : 0
  const availableStock = selectedVariant?.soLuongTon ?? 0
  const isOutOfStock = availableStock <= 0

  const handleSelectColor = (colorId) => {
    setSelectedColorId(colorId)
    const availableInNewColor = variants.filter((v) => v.maMau === colorId)
    if (availableInNewColor.length > 0) {
      const matchSameSize = availableInNewColor.find((v) => v.maKichThuoc === selectedSizeId)
      setSelectedSizeId(matchSameSize ? matchSameSize.maKichThuoc : availableInNewColor[0].maKichThuoc)
    }
  }

  const handleQuantityChange = (delta) => {
    const base = Number.isFinite(parsedQuantity) && parsedQuantity >= 1 ? parsedQuantity : 1
    const next = Math.max(1, base + delta)
    setQuantityInput(String(next))
  }

  const handleQuantityInputChange = (event) => {
    const digits = event.target.value.replace(/\D/g, '')
    if (digits === '') {
      setQuantityInput('')
      return
    }
    const parsed = Number.parseInt(digits, 10)
    setQuantityInput(String(parsed))
  }

  const handleQuantityBlur = () => {
    if (!Number.isFinite(parsedQuantity) || parsedQuantity < 1) {
      setQuantityInput('1')
      return
    }
    setQuantityInput(String(parsedQuantity))
  }

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      showToast('Vui lòng chọn màu sắc và kích cỡ')
      return
    }
    if (isOutOfStock) {
      showToast('Sản phẩm với biến thể này hiện đã hết hàng')
      return
    }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity < 1) {
      showToast('Vui lòng nhập số lượng tối thiểu là 1', 'warning')
      setQuantityInput('1')
      return
    }
    if (parsedQuantity > availableStock) {
      showToast('Không đủ số lượng tồn kho', 'warning')
      return
    }

    try {
      const maTaiKhoan = isAuthenticated ? (user?.maTaiKhoan || user?.id || null) : null

      if (maTaiKhoan) {
        const res = await gioHangApi.themSanPham(maTaiKhoan, {
          chiTietSanPhamId: selectedVariant.id,
          soLuong: parsedQuantity
        })
        const updatedCart = res?.data || {}
        const totalCount = updatedCart.tongSoLuong ?? (updatedCart.items ? updatedCart.items.reduce((acc, curr) => acc + (curr.soLuong || 0), 0) : parsedQuantity)
        window.dispatchEvent(new CustomEvent('torano:cart-updated', {
          detail: { count: totalCount, items: updatedCart.items || [] }
        }))
      } else {
        const localCartRaw = localStorage.getItem('torano_guest_cart')
        const localCart = localCartRaw ? JSON.parse(localCartRaw) : []
        const existingIndex = localCart.findIndex((i) => i.chiTietSanPhamId === selectedVariant.id)
        if (existingIndex >= 0 && localCart[existingIndex].soLuong + parsedQuantity > availableStock) {
          showToast('Không đủ số lượng tồn kho', 'warning')
          return
        }
        if (existingIndex >= 0) {
          localCart[existingIndex].soLuong += parsedQuantity
          localCart[existingIndex].donGia = currentPrice
          localCart[existingIndex].giaGoc = hasPromotion ? originalPrice : null
        } else {
          localCart.push({
            id: `guest-${Date.now()}`,
            chiTietSanPhamId: selectedVariant.id,
            maSp: `SP-${product.maSanPham}`,
            tenSp: product.tenSanPham,
            hinhAnh: images[0],
            mauSac: activeColor?.name || '',
            kichThuoc: selectedVariant.tenKichThuoc,
            donGia: currentPrice,
            giaGoc: hasPromotion ? originalPrice : null,
            soLuong: parsedQuantity,
            tonKho: availableStock,
            selected: true
          })
        }
        localStorage.setItem('torano_guest_cart', JSON.stringify(localCart))
        window.dispatchEvent(new CustomEvent('torano:cart-updated', {
          detail: { count: localCart.reduce((acc, curr) => acc + curr.soLuong, 0), items: localCart }
        }))
      }

      showToast('Đã thêm sản phẩm vào giỏ hàng thành công!')
    } catch (err) {
      showToast(err.message || 'Không thể thêm vào giỏ hàng')
    }
  }

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      showToast('Bạn cần đăng nhập để có thể mua hàng', 'warning')
      return
    }
    if (!selectedVariant) {
      showToast('Vui lòng chọn màu sắc và kích cỡ')
      return
    }
    if (isOutOfStock) {
      showToast('Sản phẩm với biến thể này hiện đã hết hàng')
      return
    }
    if (!Number.isFinite(parsedQuantity) || parsedQuantity < 1) {
      showToast('Vui lòng nhập số lượng tối thiểu là 1', 'warning')
      setQuantityInput('1')
      return
    }
    if (parsedQuantity > availableStock) {
      showToast('Không đủ số lượng tồn kho', 'warning')
      return
    }

    const directItem = {
      id: `direct-${Date.now()}`,
      chiTietSanPhamId: selectedVariant.id,
      maSp: `SP-${product.maSanPham}`,
      tenSp: product.tenSanPham,
      hinhAnh: images[selectedImageIndex] || images[0],
      mauSac: activeColor?.name || '',
      mauSacHex: resolveColorHex(activeColor?.name),
      kichThuoc: selectedVariant.tenKichThuoc,
      donGia: currentPrice,
      soLuong: parsedQuantity,
      tonKho: availableStock,
      selected: true
    }

    sessionStorage.setItem('torano_checkout_order', JSON.stringify({
      fromCart: false,
      items: [directItem]
    }))

    window.history.pushState({}, '', '/thanh-toan')
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="owen-pdp-page">
      <nav className="owen-pdp-breadcrumb" aria-label="Đường dẫn">
        <ClientLink href="/">TRANG CHỦ</ClientLink>
        <span>&gt;</span>
        <ClientLink href="/san-pham">{product.tenDanhMuc || 'SẢN PHẨM'}</ClientLink>
        <span>&gt;</span>
        <span className="owen-pdp-breadcrumb-active">{product.tenSanPham}</span>
      </nav>

      <div className="owen-pdp-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 520px) minmax(0, 1fr)', gap: '48px', alignItems: 'start' }}>
        <div className="owen-gallery" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          {images.length > 1 && (
            <div className="owen-gallery-thumbs" aria-label="Danh sách ảnh" style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '80px', flexShrink: 0 }}>
              {images.map((src, index) => (
                <button
                  type="button"
                  key={`thumb-${index}`}
                  className={`owen-thumb-btn ${selectedImageIndex === index ? 'active' : ''}`}
                  onClick={() => setSelectedImageIndex(index)}
                  aria-label={`Xem ảnh ${index + 1}`}
                  style={{ width: '80px', height: '106px', padding: 0, cursor: 'pointer', overflow: 'hidden', borderRadius: '4px', border: selectedImageIndex === index ? '2px solid #000000' : '1px solid #E5E5E5' }}
                >
                  <img src={src} alt={`Thumbnail ${index + 1}`} className="owen-thumb-img" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </button>
              ))}
            </div>
          )}

          <div className="owen-gallery-main" style={{ flex: 1, maxWidth: '520px', background: '#F8F8F8', borderRadius: '6px', overflow: 'hidden', border: '1px solid #F0F0F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img
              src={images[selectedImageIndex] || images[0]}
              alt={product.tenSanPham}
              className="owen-main-img"
              style={{ width: '100%', maxHeight: '620px', objectFit: 'contain', display: 'block' }}
            />
          </div>
        </div>

        <div className="owen-pdp-info" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="owen-pdp-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
            <h1 className="owen-pdp-title" style={{ fontSize: '24px', fontWeight: 600, textTransform: 'uppercase', color: '#000000', margin: '0 0 6px', lineHeight: 1.3 }}>
              {product.tenSanPham}
            </h1>
            <button
              type="button"
              className={`owen-wishlist-toggle ${isWishlist ? 'active' : ''}`}
              onClick={() => {
                const { added } = toggleWishlistProduct(user, product)
                setIsWishlist(added)
                showToast(added ? 'Đã thêm vào danh sách yêu thích' : 'Đã xóa khỏi yêu thích')
              }}
              aria-label="Yêu thích sản phẩm"
              style={{ width: '42px', height: '42px', borderRadius: '50%', border: '1px solid #E5E5E5', background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', color: isWishlist ? '#DB2C38' : '#656565' }}
            >
              {isWishlist ? '♥' : '♡'}
            </button>
          </div>

          <div className="owen-pdp-sku" style={{ fontSize: '13px', fontWeight: 600, color: '#656565', textTransform: 'uppercase', marginBottom: '16px' }}>
            MÃ SP: SP00{product.maSanPham}
          </div>

          <div className="owen-pdp-prices" style={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '12px' }}>
            <span className="owen-pdp-price-current" style={{ fontSize: '28px', fontWeight: 700, color: '#000000' }}>
              {selectedVariant ? `${currentPrice.toLocaleString('vi-VN')} đ` : 'Chưa có giá'}
            </span>
            {hasPromotion && (
              <>
                <span className="owen-pdp-price-old" style={{ fontSize: '18px', fontWeight: 500, color: '#878787', textDecoration: 'line-through' }}>
                  {originalPrice.toLocaleString('vi-VN')} đ
                </span>
                <span className="owen-pdp-price-badge" style={{ background: '#DB2C38', color: '#FFFFFF', fontSize: '12px', fontWeight: 700, padding: '2px 8px', borderRadius: '3px' }}>
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          <div className="owen-pdp-divider" style={{ height: '1px', background: '#E5E5E5', margin: '18px 0' }} />

          {uniqueColors.length > 0 && (
            <div className="owen-attr-block" style={{ marginBottom: '20px' }}>
              <div className="owen-attr-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div className="owen-attr-label" style={{ fontSize: '14px', fontWeight: 600, color: '#000000' }}>
                  Màu sắc: <span style={{ fontWeight: 400, color: '#656565' }}>{activeColor?.name}</span>
                </div>
              </div>
              <div className="owen-swatch-list" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {uniqueColors.map((color) => {
                  const hex = resolveColorHex(color.name)
                  const isActive = activeColor?.id === color.id
                  return (
                    <button
                      type="button"
                      key={`color-${color.id}`}
                      className={`owen-color-swatch-btn ${isActive ? 'active' : ''}`}
                      style={{
                        backgroundColor: hex,
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        border: '1px solid #BABABA',
                        outline: isActive ? '2px solid #000000' : 'none',
                        outlineOffset: isActive ? '2px' : '0px',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleSelectColor(color.id)}
                      title={color.name}
                      aria-label={`Chọn màu ${color.name}`}
                    />
                  )
                })}
              </div>
            </div>
          )}

          {uniqueSizes.length > 0 && (
            <div className="owen-attr-block" style={{ marginBottom: '20px' }}>
              <div className="owen-attr-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div className="owen-attr-label" style={{ fontSize: '14px', fontWeight: 600, color: '#000000' }}>
                  Kích cỡ:
                </div>
                <button
                  type="button"
                  className="owen-size-guide-link"
                  onClick={() => setShowSizeGuide(true)}
                  style={{ background: 'none', border: 'none', padding: 0, fontSize: '13px', fontWeight: 600, color: '#000000', textDecoration: 'underline', cursor: 'pointer' }}
                >
                  Hướng dẫn chọn size
                </button>
              </div>
              <div className="owen-size-pill-list" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {uniqueSizes.map((size) => {
                  const isSelected = selectedSizeId === size.id
                  const outOfStock = size.stock <= 0
                  return (
                    <button
                      type="button"
                      key={`size-${size.id}`}
                      className={`owen-size-pill-btn ${isSelected ? 'active' : ''}`}
                      disabled={outOfStock}
                      onClick={() => setSelectedSizeId(size.id)}
                      title={outOfStock ? 'Hết hàng' : `Còn ${size.stock} sản phẩm`}
                      style={{
                        minWidth: '55px',
                        height: '40px',
                        padding: '0 12px',
                        borderRadius: '6px',
                        backgroundColor: isSelected ? '#000000' : '#F3F3F3',
                        color: isSelected ? '#FFFFFF' : '#262626',
                        border: '1px solid transparent',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: outOfStock ? 'not-allowed' : 'pointer',
                        opacity: outOfStock ? 0.35 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {size.name}
                    </button>
                  )
                })}
              </div>
              <div className="owen-stock-status" style={{ fontSize: '13px', color: '#656565', marginTop: '8px' }}>
                {isOutOfStock ? (
                  <span style={{ color: '#DB2C38', fontWeight: 600 }}>Hết hàng</span>
                ) : (
                  <span>Còn lại {availableStock} sản phẩm trong kho</span>
                )}
              </div>
            </div>
          )}

          <div className="owen-pdp-action-cluster" style={{ display: 'flex', gap: '14px', alignItems: 'center', marginTop: '10px' }}>
            <div className="owen-qty-control" style={{ display: 'flex', alignItems: 'center', border: '1px solid #BABABA', borderRadius: '6px', height: '52px', background: '#FFFFFF' }}>
              <button
                type="button"
                className="owen-qty-button"
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1 || isOutOfStock}
                aria-label="Giảm số lượng"
                style={{ width: '44px', height: '100%', background: 'transparent', border: 'none', fontSize: '18px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                -
              </button>
              <input
                type="text"
                inputMode="numeric"
                value={quantityInput}
                onChange={handleQuantityInputChange}
                onBlur={handleQuantityBlur}
                disabled={isOutOfStock}
                className="owen-qty-display"
                aria-label="Số lượng sản phẩm"
                style={{ width: '52px', height: '100%', border: 'none', textAlign: 'center', fontSize: '16px', fontWeight: 700, color: '#000000', background: 'transparent', outline: 'none' }}
              />
              <button
                type="button"
                className="owen-qty-button"
                onClick={() => handleQuantityChange(1)}
                disabled={isOutOfStock}
                aria-label="Tăng số lượng"
                style={{ width: '44px', height: '100%', background: 'transparent', border: 'none', fontSize: '18px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="owen-btn-add-cart-primary"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              style={{ flex: 1, height: '52px', background: '#000000', color: '#FFFAFA', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 700, cursor: isOutOfStock ? 'not-allowed' : 'pointer', textTransform: 'uppercase' }}
            >
              Thêm vào giỏ hàng
            </button>
          </div>

          <button
            type="button"
            className="owen-btn-buy-now-prominent"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            style={{ width: '100%', height: '52px', background: '#000000', color: '#FFFFFF', border: '1px solid #000000', borderRadius: '6px', fontSize: '16px', fontWeight: 700, cursor: isOutOfStock ? 'not-allowed' : 'pointer', textTransform: 'uppercase', marginTop: '12px' }}
          >
            Mua ngay
          </button>

          <div className="owen-accordion-group" style={{ borderTop: '1px solid #E5E5E5', marginTop: '36px' }}>
            <div className="owen-accordion-card" style={{ borderBottom: '1px solid #E5E5E5' }}>
              <button
                type="button"
                className="owen-accordion-toggle"
                onClick={() => setOpenAccordion(openAccordion === 'mota' ? '' : 'mota')}
                style={{ width: '100%', padding: '18px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', fontSize: '15px', fontWeight: 600, textTransform: 'uppercase', color: '#000000', cursor: 'pointer' }}
              >
                <span>MÔ TẢ SẢN PHẨM</span>
                <span style={{ fontSize: '18px' }}>{openAccordion === 'mota' ? '−' : '+'}</span>
              </button>
              {openAccordion === 'mota' && (
                <div className="owen-accordion-content" style={{ padding: '0 0 18px', fontSize: '14px', lineHeight: 1.7, color: '#444444' }}>
                  {descriptionItems.length > 0 ? (
                    <div className="owen-product-description">
                      {renderDescriptionItems(descriptionItems)}
                    </div>
                  ) : (
                    <p className="owen-product-description-empty">Sản phẩm chưa có mô tả.</p>
                  )}
                </div>
              )}
            </div>

            {descriptionSections.care.length > 0 && <div className="owen-accordion-card" style={{ borderBottom: '1px solid #E5E5E5' }}>
              <button
                type="button"
                className="owen-accordion-toggle"
                onClick={() => setOpenAccordion(openAccordion === 'hd' ? '' : 'hd')}
                style={{ width: '100%', padding: '18px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', fontSize: '15px', fontWeight: 600, textTransform: 'uppercase', color: '#000000', cursor: 'pointer' }}
              >
                <span>HƯỚNG DẪN SỬ DỤNG SẢN PHẨM</span>
                <span style={{ fontSize: '18px' }}>{openAccordion === 'hd' ? '−' : '+'}</span>
              </button>
              {openAccordion === 'hd' && (
                <div className="owen-accordion-content owen-product-description" style={{ padding: '0 0 18px', fontSize: '14px', lineHeight: 1.7, color: '#444444' }}>
                  {renderDescriptionItems(descriptionSections.care)}
                </div>
              )}
            </div>}

            {descriptionSections.policy.length > 0 && <div className="owen-accordion-card" style={{ borderBottom: '1px solid #E5E5E5' }}>
              <button
                type="button"
                className="owen-accordion-toggle"
                onClick={() => setOpenAccordion(openAccordion === 'cs' ? '' : 'cs')}
                style={{ width: '100%', padding: '18px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', fontSize: '15px', fontWeight: 600, textTransform: 'uppercase', color: '#000000', cursor: 'pointer' }}
              >
                <span>CHÍNH SÁCH ĐỔI HÀNG</span>
                <span style={{ fontSize: '18px' }}>{openAccordion === 'cs' ? '−' : '+'}</span>
              </button>
              {openAccordion === 'cs' && (
                <div className="owen-accordion-content owen-product-description" style={{ padding: '0 0 18px', fontSize: '14px', lineHeight: 1.7, color: '#444444' }}>
                  {renderDescriptionItems(descriptionSections.policy)}
                </div>
              )}
            </div>}
          </div>
        </div>
      </div>

      {recommendedProducts.length > 0 && (
        <section className="owen-pdp-product-shelf" aria-labelledby="owen-related-products-title">
          <h2 id="owen-related-products-title">GỢI Ý SẢN PHẨM CÙNG DANH MỤC</h2>
          <div className="grid c4 owen-pdp-product-grid">
            {recommendedProducts.map((item) => (
              <div className="owen-pdp-product-card" key={item.id}>
                <ProductCard product={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {recentlyViewedProducts.length > 0 && (
        <section className="owen-pdp-product-shelf owen-recent-products-shelf" aria-labelledby="owen-recent-products-title">
          <div className="owen-pdp-shelf-heading-row">
            <h2 id="owen-recent-products-title">SẢN PHẨM BẠN ĐÃ XEM</h2>
            {recentlyViewedProducts.length > 1 && (
              <div className="owen-pdp-shelf-controls" aria-label="Điều hướng sản phẩm đã xem">
                <button type="button" aria-label="Sản phẩm đã xem trước" onClick={() => moveRecentProducts(-1)} disabled={recentProductsOffset === 0}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" /></svg>
                </button>
                <button type="button" aria-label="Sản phẩm đã xem tiếp theo" onClick={() => moveRecentProducts(1)} disabled={recentProductsAtEnd}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7" /></svg>
                </button>
              </div>
            )}
          </div>
          <div
            className="owen-recent-products-viewport"
            ref={recentProductsViewportRef}
            onScroll={(event) => {
              const viewport = event.currentTarget
              const track = viewport.firstElementChild
              const card = track?.firstElementChild
              const gap = Number.parseFloat(window.getComputedStyle(track).gap) || 0
              setRecentProductsOffset(card ? Math.round(viewport.scrollLeft / (card.getBoundingClientRect().width + gap)) : 0)
              setRecentProductsAtEnd(viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2)
            }}
          >
            <div className="owen-recent-products-track">
              {recentlyViewedProducts.map((item) => (
                <div className="owen-pdp-product-card" key={item.id}>
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {showSizeGuide && (
        <div className="owen-size-modal-backdrop" onClick={() => setShowSizeGuide(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="owen-size-modal" onClick={(e) => e.stopPropagation()} style={{ background: '#FFFFFF', width: '100%', maxWidth: '600px', borderRadius: '8px', padding: '24px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)' }}>
            <div className="owen-size-modal-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E5E5E5', paddingBottom: '14px', marginBottom: '16px' }}>
              <h3 className="owen-size-modal-title" style={{ fontSize: '18px', fontWeight: 700, textTransform: 'uppercase', margin: 0 }}>
                BẢNG QUY ĐỔI KÍCH CỠ
              </h3>
              <button
                type="button"
                className="owen-size-modal-close"
                onClick={() => setShowSizeGuide(false)}
                style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <table className="owen-size-table" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '12px', fontSize: '13px' }}>
              <thead>
                <tr>
                  <th style={{ border: '1px solid #E5E5E5', padding: '8px 12px', background: '#F5F5F5', fontWeight: 600, textAlign: 'center' }}>Size</th>
                  <th style={{ border: '1px solid #E5E5E5', padding: '8px 12px', background: '#F5F5F5', fontWeight: 600, textAlign: 'center' }}>Chiều cao (cm)</th>
                  <th style={{ border: '1px solid #E5E5E5', padding: '8px 12px', background: '#F5F5F5', fontWeight: 600, textAlign: 'center' }}>Cân nặng (kg)</th>
                  <th style={{ border: '1px solid #E5E5E5', padding: '8px 12px', background: '#F5F5F5', fontWeight: 600, textAlign: 'center' }}>Vòng ngực (cm)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>S / 38</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>155 - 165</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>50 - 58</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>86 - 90</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>M / 39</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>160 - 170</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>58 - 65</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>90 - 94</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>L / 40</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>168 - 175</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>65 - 72</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>94 - 98</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>XL / 41</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>173 - 180</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>72 - 80</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>98 - 104</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>XXL / 42</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>178 - 188</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>80 - 90</td>
                  <td style={{ border: '1px solid #E5E5E5', padding: '8px 12px', textAlign: 'center' }}>104 - 110</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
