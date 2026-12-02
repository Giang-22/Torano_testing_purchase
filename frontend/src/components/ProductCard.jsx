import { useState } from 'react'
import { useToast } from '../context/ToastContext'

const formatPrice = (value) => value == null || value === '' ? '' : `${Number(value).toLocaleString('vi-VN')}₫`

function ProductCard({ product = {}, compact = false, linkDetails = true }) {
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || null)
  const { showToast } = useToast()
  const sizes = product.sizes || []
  const colors = product.colors || []

  const unavailable = (label = 'Chức năng chưa sẵn sàng') => showToast(label)

  const openProduct = (event, size = selectedSize) => {
    if (!product.id || !product.name) {
      event?.preventDefault()
      unavailable()
      return
    }

    const variant = product.variants?.find((item) =>
      (!size || item.tenKichThuoc === size) &&
      (!selectedColor?.id || item.maMau === selectedColor.id)
    )
    const params = new URLSearchParams()
    const colorId = variant?.maMau ?? selectedColor?.id
    const sizeId = variant?.maKichThuoc ?? (size ? product.sizeIds?.[size] : null)
    if (colorId != null) params.set('maMau', colorId)
    if (sizeId != null) params.set('maKichThuoc', sizeId)
    if (selectedColor?.name) params.set('tenMau', selectedColor.name)
    if (size) params.set('tenKichThuoc', size)

    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return
    event?.preventDefault()
    const query = params.toString()
    const target = `/san-pham/${product.id}${query ? `?${query}` : ''}`
    window.location.assign(target)
  }

  const handleCardClick = (event) => {
    if (!linkDetails || event.target.closest('a, button')) return
    openProduct(event)
  }


  const handleSize = (size) => {
    setSelectedSize(size)
    if (!product.name) {
      unavailable(`Thêm nhanh size ${size}: Chức năng chưa sẵn sàng`)
      return
    }
    if (!product.id) {
      unavailable('Chi tiết sản phẩm: Chức năng chưa sẵn sàng')
      return
    }

    openProduct(null, size)
  }

  const productHref = product.id ? `/san-pham/${product.id}` : '#product'

  return (
    <article
      className={`card${product.name ? '' : ' skeleton'}`}
      onClick={linkDetails && product.name ? handleCardClick : undefined}
    >
      <div className="media-wrap">
        <a className="media ph" href={productHref} onClick={(event) => openProduct(event)} aria-label={product.name ? `Xem ${product.name}` : undefined}>
          {product.img && <img src={product.img} alt={product.name || 'Sản phẩm TORANO'}/>}
          <div className="badges"><span className="b-tag">{product.tag || ''}</span><span className="b-off">{product.discount ? `−${product.discount}%` : ''}</span></div>
        </a>
        <div className="quick-size-panel"><div className="quick-size-title">THÊM NHANH · CHỌN SIZE</div><div className="sizes-pop">{sizes.length > 0 ? sizes.map((size) => <button className={selectedSize === size ? 'sel' : ''} key={size} type="button" onClick={() => handleSize(size)}>{size}</button>) : Array.from({ length: 5 }, (_, index) => <span className="size-placeholder" key={index} aria-hidden="true"/>)}</div></div>
      </div>
      <div className="info">
        <h3 className="name">{product.name ? (linkDetails ? <a className="product-detail-link" href={productHref} onClick={(event) => openProduct(event)}>{product.name}</a> : product.name) : (compact ? '' : ' ')}</h3>
        <div className="colors" aria-label="Chọn màu sản phẩm">{colors.map((color, index) => {
          const isSelected = selectedColor === color
          return <button
            type="button"
            key={`${color.name || color.hex}-${index}`}
            className={`dot color-option${isSelected ? ' on' : ''}`}
            style={{ '--swatch-color': color.hex }}
            data-color={color.name || 'Màu sản phẩm'}
            title={color.name || 'Màu sản phẩm'}
            aria-label={`Chọn màu ${color.name || 'sản phẩm'}`}
            aria-pressed={isSelected}
            onClick={() => setSelectedColor(color)}
          />
        })}</div>
        <div className={`price${product.oldPrice ? ' sale' : ''}`}>{linkDetails && product.name ? <a className="product-detail-link" href={productHref} onClick={(event) => openProduct(event)}><b>{formatPrice(product.price)}</b><s>{formatPrice(product.oldPrice)}</s></a> : <><b>{formatPrice(product.price)}</b><s>{formatPrice(product.oldPrice)}</s></>}</div>
        <div className="note">{product.note || ''}</div>
      </div>
    </article>
  )
}

export default ProductCard
