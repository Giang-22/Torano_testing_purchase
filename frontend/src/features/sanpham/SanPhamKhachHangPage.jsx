import { useEffect, useMemo, useState } from 'react'
import ClientLink from '../../components/ClientLink'
import ProductCard from '../../components/ProductCard'
import useSanPham from './useSanPham'
import ProductRequestState from './components/ProductRequestState'
import { sanPhamApi } from './sanPhamApi'
import { getColorHex } from '../home/homeProductService'
import './SanPhamKhachHangPage.css'

const PRODUCTS_PER_PAGE = 12

function FilterCloseIcon() {
  return <svg className="catalog-filter-close-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
}

function compareSizes(first, second) {
  const commonSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', 'F', 'FREESIZE']
  const a = String(first).trim().toUpperCase()
  const b = String(second).trim().toUpperCase()
  const aIndex = commonSizes.indexOf(a)
  const bIndex = commonSizes.indexOf(b)
  if (aIndex !== -1 || bIndex !== -1) {
    if (aIndex === -1) return 1
    if (bIndex === -1) return -1
    return aIndex - bIndex
  }
  return a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' })
}

export default function SanPhamKhachHangPage({ search = '' }) {
  const { data, loading, error, retry } = useSanPham()
  const params = useMemo(() => new URLSearchParams(search), [search])
  const [query, setQuery] = useState(params.get('q') || '')
  const [category, setCategory] = useState('')
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [priceRange, setPriceRange] = useState('')
  const [sort, setSort] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [variants, setVariants] = useState([])

  useEffect(() => {
    let active = true
    sanPhamApi.getAllChiTiet().then((response) => { if (active) setVariants(response.data || []) }).catch(() => {})
    return () => { active = false }
  }, [])

  const products = Array.isArray(data) ? data.filter((product) => product.tinhTrang === 'DANG_BAN') : []
  const categories = [...new Map(products.filter((product) => product.maDanhMuc != null).map((product) => [String(product.maDanhMuc), product.tenDanhMuc || 'Chưa đặt tên'])).entries()]
  const activeProductIds = new Set(products.map((product) => String(product.maSanPham)))
  const activeVariants = variants.filter((variant) => activeProductIds.has(String(variant.maSanPham)) && variant.tinhTrang === 'DANG_BAN')
  const sizes = [...new Set(activeVariants.map((variant) => String(variant.tenKichThuoc || '').trim()).filter(Boolean))].sort(compareSizes)
  const colors = [...new Map(activeVariants.filter((variant) => variant.maMau != null && variant.tenMau).map((variant) => [String(variant.maMau), { id: String(variant.maMau), name: variant.tenMau.trim() }])).values()]
  const variantMap = useMemo(() => {
    const map = new Map()
    variants.filter((variant) => variant.tinhTrang === 'DANG_BAN').forEach((variant) => {
      const id = String(variant.maSanPham)
      if (!map.has(id)) map.set(id, [])
      map.get(id).push(variant)
    })
    return map
  }, [variants])

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('vi')
    const list = products.filter((product) => {
      const productVariants = variantMap.get(String(product.maSanPham)) || []
      const name = `${product.tenSanPham || ''} ${product.thuongHieu || ''}`.toLocaleLowerCase('vi')
      if (needle && !name.includes(needle)) return false
      if (category && String(product.maDanhMuc) !== category) return false
      if (size && !productVariants.some((variant) => String(variant.tenKichThuoc || '').trim().toLocaleUpperCase('vi') === size.trim().toLocaleUpperCase('vi'))) return false
      if (color && !productVariants.some((variant) => String(variant.maMau) === color)) return false
      const price = Math.min(...productVariants.map((variant) => Number(variant.donGiaHienTai || variant.donGia || Infinity)))
      if (priceRange === 'under' && price >= 500000) return false
      if (priceRange === 'mid' && (price < 500000 || price > 900000)) return false
      if (priceRange === 'high' && (price < 900000 || price > 1400000)) return false
      if (priceRange === 'over' && price <= 1400000) return false
      return true
    })
    const priceOf = (product) => Math.min(...(variantMap.get(String(product.maSanPham)) || []).map((variant) => Number(variant.donGiaHienTai || variant.donGia || Infinity)))
    if (sort === 'price-asc') list.sort((a, b) => priceOf(a) - priceOf(b))
    if (sort === 'price-desc') list.sort((a, b) => priceOf(b) - priceOf(a))
    if (sort === 'bestseller') list.sort((a, b) => Number(b.soLuongDaBan || 0) - Number(a.soLuongDaBan || 0))
    if (sort === 'featured') list.sort((a, b) => Number(b.noiBat || 0) - Number(a.noiBat || 0))
    if (sort === 'newest') list.sort((a, b) => Number(b.maSanPham) - Number(a.maSanPham))
    return list
  }, [products, query, category, size, color, priceRange, sort, variantMap])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE))
  const visibleProducts = filtered.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE)

  useEffect(() => {
    setCurrentPage(1)
  }, [query, category, size, color, priceRange, sort])

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages])

  const clearFilters = () => { setQuery(''); setCategory(''); setSize(''); setColor(''); setPriceRange('') }
  const activeFilters = [
    ...(category ? [{ key: 'category', label: categories.find(([id]) => id === category)?.[1] || 'Danh mục', clear: () => setCategory('') }] : []),
    ...(size ? [{ key: 'size', label: `Size ${size}`, clear: () => setSize('') }] : []),
    ...(color ? [{ key: 'color', label: colors.find((item) => item.id === color)?.name || 'Màu sắc', clear: () => setColor('') }] : []),
    ...(priceRange ? [{ key: 'price', label: { under: 'Dưới 500,000₫', mid: '500,000₫ - 900,000₫', high: '900,000₫ - 1,400,000₫', over: 'Trên 1,400,000₫' }[priceRange], clear: () => setPriceRange('') }] : []),
    ...(query.trim() ? [{ key: 'query', label: `Tìm: ${query.trim()}`, clear: () => setQuery('') }] : []),
  ]

  return <div className="store-products">
    <section className="catalog-banner" aria-label="Bộ sưu tập sản phẩm mới">
      <img src="/images/banners/3.webp" alt="Bộ sưu tập TORANO" />
    </section>
    <h1 className="catalog-visually-hidden">Tất cả sản phẩm</h1>
    <nav className="store-breadcrumb" aria-label="Đường dẫn"><ClientLink href="/">Trang chủ</ClientLink><span>›</span><span>Tất cả sản phẩm</span></nav>
    <div className="catalog-layout">
      <aside className="catalog-sidebar" aria-label="Bộ lọc sản phẩm">
        <section className="catalog-filter-section">
          <h2>LOẠI SẢN PHẨM</h2>
          <label className="catalog-search"><span className="sr-only">Tìm sản phẩm</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm loại sản phẩm" /><span aria-hidden="true">⌕</span></label>
          <div className="catalog-category-list">{categories.map(([id, name]) => <label key={id}><input type="checkbox" checked={category === id} onChange={() => setCategory(category === id ? '' : id)} />{name}</label>)}</div>
        </section>
        <section className="catalog-filter-section"><h2>KÍCH CỠ</h2><div className="catalog-size-list">{sizes.map((item) => <button type="button" key={item} aria-pressed={size === item} onClick={() => setSize(size === item ? '' : item)}>{item}</button>)}</div></section>
        <section className="catalog-filter-section"><h2>MÀU SẮC</h2><div className="catalog-color-list">{colors.map((item) => <button type="button" key={item.id} aria-label={item.name} aria-pressed={color === item.id} title={item.name} onClick={() => setColor(color === item.id ? '' : item.id)} style={{ '--swatch': getColorHex(item.name, item.id) }} />)}</div></section>
        <section className="catalog-filter-section"><h2>KHOẢNG GIÁ</h2><div className="catalog-price-list">{[['under', 'Dưới 500,000₫'], ['mid', '500,000₫ - 900,000₫'], ['high', '900,000₫ - 1,400,000₫'], ['over', 'Trên 1,400,000₫']].map(([value, label]) => <label key={value}><input type="checkbox" checked={priceRange === value} onChange={() => setPriceRange(priceRange === value ? '' : value)} />{label}</label>)}</div></section>
      </aside>
      <section className="catalog-results" aria-label="Danh sách sản phẩm">
        <div className="catalog-toolbar"><span role="status">{loading ? 'Đang tải sản phẩm…' : `${filtered.length} sản phẩm`}</span><label><span className="sr-only">Sắp xếp sản phẩm</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Sắp xếp: Mới nhất</option><option value="price-asc">Sắp xếp: Giá thấp đến cao</option><option value="price-desc">Sắp xếp: Giá cao đến thấp</option><option value="bestseller">Sắp xếp: Bán chạy nhất</option><option value="featured">Sắp xếp: Nổi bật</option></select></label></div>
        {activeFilters.length > 0 && <div className="catalog-active-filters" aria-label="Bộ lọc đang áp dụng">{activeFilters.map((filter) => <button type="button" className="catalog-filter-chip" key={filter.key} onClick={filter.clear}>{filter.label}<FilterCloseIcon /><span className="catalog-visually-hidden">Bỏ bộ lọc {filter.label}</span></button>)}<button type="button" className="catalog-filter-chip catalog-filter-chip-clear" onClick={clearFilters}>Xóa tất cả <FilterCloseIcon /></button></div>}
        <ProductRequestState loading={loading} error={error} retry={retry} />
        {!loading && !error && <div className="catalog-list-and-pagination">
        {visibleProducts.length > 0 && <div className="store-product-grid grid c4">{visibleProducts.map((product) => {
          const productVariants = variantMap.get(String(product.maSanPham)) || []
          const pricedVariants = productVariants.filter((variant) => Number(variant.donGiaHienTai || variant.donGia) > 0)
          const cheapestVariant = pricedVariants.reduce((cheapest, variant) => {
            const amount = Number(variant.donGiaHienTai || variant.donGia)
            return !cheapest || amount < Number(cheapest.donGiaHienTai || cheapest.donGia) ? variant : cheapest
          }, null)
          const price = cheapestVariant ? Number(cheapestVariant.donGiaHienTai || cheapestVariant.donGia) : null
          const oldPrice = Number(cheapestVariant?.giaGoc || 0)
          const discount = Math.max(0, ...productVariants.map((variant) => Number(variant.phanTramGiam || 0)))
          const productColors = [...new Map(productVariants
            .filter((variant) => variant.maMau != null && variant.tenMau)
            .map((variant) => [String(variant.maMau), { id: variant.maMau, name: variant.tenMau }])).values()]
          return <ProductCard key={product.maSanPham} product={{
            id: product.maSanPham,
            name: product.tenSanPham,
            img: product.hinhAnh?.[0],
            tag: '',
            discount,
            price,
            oldPrice: oldPrice > price ? oldPrice : null,
            colors: productColors.map((item) => ({ ...item, hex: getColorHex(item.name, item.id) })),
            sizes: [...new Set(productVariants.map((variant) => variant.tenKichThuoc).filter(Boolean))],
            variants: productVariants,
          }} />
        })}</div>}
        {visibleProducts.length === 0 && <div className="store-state"><h2>{products.length ? 'Không tìm thấy sản phẩm' : 'Chưa có sản phẩm đang bán'}</h2><p>{products.length ? 'Thử thay đổi bộ lọc để xem thêm sản phẩm.' : 'Bạn vui lòng quay lại sau.'}</p>{products.length > 0 && <button className="store-button" onClick={clearFilters}>Xóa bộ lọc</button>}</div>}
        {filtered.length > PRODUCTS_PER_PAGE && <nav className="catalog-pagination" aria-label="Phân trang sản phẩm">
          <button type="button" aria-label="Trang trước" disabled={currentPage === 1} onClick={() => setCurrentPage((page) => page - 1)}>‹</button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => <button type="button" key={page} aria-current={currentPage === page ? 'page' : undefined} onClick={() => setCurrentPage(page)}>{page}</button>)}
          <button type="button" aria-label="Trang tiếp theo" disabled={currentPage === totalPages} onClick={() => setCurrentPage((page) => page + 1)}>›</button>
        </nav>}
        </div>}
      </section>
    </div>
  </div>
}
