import { useEffect, useMemo, useState } from 'react'
import ClientLink from '../../components/ClientLink'
import ProductCard from '../../components/ProductCard'
import useSanPham from '../sanpham/useSanPham'
import ProductRequestState from '../sanpham/components/ProductRequestState'
import { sanPhamApi } from '../sanpham/sanPhamApi'
import { getColorHex } from '../home/homeProductService'
import {
  DANH_MUC_GROUPS,
  findGroupByCategoryId,
  findSubCategoryById,
} from './danhmucData'
import './DanhMucPage.css'

const PRODUCTS_PER_PAGE = 12

function FilterCloseIcon() {
  return (
    <svg className="catalog-filter-close-icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  )
}

function compareSizes(first, second) {
  const commonSizes = [
    'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL',
    '28', '29', '30', '31', '32', '33', '34', '35', '36',
    'F', 'FREESIZE'
  ]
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

function getCategoryBanner(groupKey, subCatId, isSale) {
  if (isSale) {
    return {
      src: '/images/banners/banner_sale_pc.webp',
      alt: 'Chương trình Ưu Đãi Giảm Giá Lớn TORANO - Sale Up To 50%',
      title: 'DANH MỤC SALE',
    }
  }
  if (subCatId === '8') {
    return {
      src: '/images/banners/ao_khoac.webp',
      alt: 'Bộ sưu tập Áo khoác nam TORANO',
      title: 'ÁO KHOÁC NAM',
    }
  }
  if (subCatId === '1') {
    return {
      src: '/images/banners/ao_polo.webp',
      alt: 'Bộ sưu tập Áo Polo TORANO',
      title: 'ÁO POLO NAM',
    }
  }
  if (subCatId === '2') {
    return {
      src: '/images/banners/ao_somi.webp',
      alt: 'Bộ sưu tập Áo Sơ Mi TORANO',
      title: 'ÁO SƠ MI NAM',
    }
  }
  if (subCatId === '3') {
    return {
      src: '/images/banners/ao_thun.webp',
      alt: 'Bộ sưu tập Áo Thun TORANO',
      title: 'ÁO THUN NAM',
    }
  }
  if (groupKey === 'ao-nam' || subCatId === '2' || subCatId === '3') {
    return {
      src: '/images/banners/ao_nam.webp',
      alt: 'Bộ sưu tập Áo Nam TORANO',
      title: 'BỘ SƯU TẬP ÁO NAM',
    }
  }
  if (subCatId === '7') {
    return {
      src: '/images/banners/quan_short.webp',
      alt: 'Bộ sưu tập Quần Short nam TORANO',
      title: 'QUẦN SHORT NAM',
    }
  }
  if (subCatId === '4') {
    return {
      src: '/images/banners/quan_au.webp',
      alt: 'Bộ sưu tập Quần Âu nam TORANO',
      title: 'QUẦN ÂU NAM',
    }
  }
  if (subCatId === '5') {
    return {
      src: '/images/banners/quan_kaki.webp',
      alt: 'Bộ sưu tập Quần Kaki nam TORANO',
      title: 'QUẦN KAKI NAM',
    }
  }
  if (subCatId === '6') {
    return {
      src: '/images/banners/quan_jeans.webp',
      alt: 'Bộ sưu tập Quần Jeans nam TORANO',
      title: 'QUẦN JEANS NAM',
    }
  }
  if (groupKey === 'quan-nam' || ['4', '5', '6', '7'].includes(subCatId)) {
    return {
      src: '/images/banners/quan_nam.webp',
      alt: 'Bộ sưu tập Quần Nam TORANO',
      title: 'BỘ SƯU TẬP QUẦN NAM',
    }
  }
  if (groupKey === 'phu-kien' || subCatId === '9') {
    return {
      src: '/images/banners/3.webp',
      alt: 'Phụ kiện thời trang nam TORANO',
      title: 'PHỤ KIỆN NAM',
    }
  }
  return {
    src: '/images/banners/3.webp',
    alt: 'Bộ sưu tập thời trang TORANO',
    title: 'DANH MỤC SẢN PHẨM',
  }
}

export default function DanhMucPage({ search = '' }) {
  const { data, loading, error, retry } = useSanPham()
  const params = useMemo(() => new URLSearchParams(search), [search])

  const initialNhom = params.get('nhom') || ''
  const initialDanhMuc = params.get('danhMuc') || ''
  const isSaleOnly = params.get('sale') === 'true'

  const resolvedGroupKey = useMemo(() => {
    if (initialNhom && DANH_MUC_GROUPS[initialNhom]) return initialNhom
    if (initialDanhMuc) {
      const g = findGroupByCategoryId(initialDanhMuc)
      if (g) return g.key
    }
    return ''
  }, [initialNhom, initialDanhMuc])

  const [groupKey] = useState(resolvedGroupKey)
  const [selectedSubCatId, setSelectedSubCatId] = useState(initialDanhMuc)
  const [query, setQuery] = useState(params.get('q') || '')
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [priceRange, setPriceRange] = useState('')
  const [sort, setSort] = useState(isSaleOnly ? 'discount' : 'newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [variants, setVariants] = useState([])

  useEffect(() => {
    let active = true
    sanPhamApi
      .getAllChiTiet()
      .then((response) => {
        if (active) setVariants(response.data || [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const currentGroup = groupKey ? DANH_MUC_GROUPS[groupKey] : null
  const currentSubCat = selectedSubCatId ? findSubCategoryById(selectedSubCatId) : null
  const bannerInfo = useMemo(
    () => getCategoryBanner(groupKey, selectedSubCatId, isSaleOnly),
    [groupKey, selectedSubCatId, isSaleOnly]
  )

  const allProducts = useMemo(() => {
    return Array.isArray(data)
      ? data.filter((product) => product.tinhTrang === 'DANG_BAN')
      : []
  }, [data])

  const activeProductIds = new Set(allProducts.map((product) => String(product.maSanPham)))
  const activeVariants = variants.filter(
    (variant) => activeProductIds.has(String(variant.maSanPham)) && variant.tinhTrang === 'DANG_BAN'
  )

  const variantMap = useMemo(() => {
    const map = new Map()
    activeVariants.forEach((variant) => {
      const id = String(variant.maSanPham)
      if (!map.has(id)) map.set(id, [])
      map.get(id).push(variant)
    })
    return map
  }, [activeVariants])

  const baseCategoryFilteredProducts = useMemo(() => {
    return allProducts.filter((product) => {
      if (isSaleOnly) {
        const productVariants = variantMap.get(String(product.maSanPham)) || []
        const hasSale = productVariants.some((v) => {
          const donGia = Number(v.donGiaHienTai || v.donGia || 0)
          const giaGoc = Number(v.giaGoc || 0)
          const discount = Number(v.phanTramGiam || 0)
          return Boolean(v.coKhuyenMai) || discount > 0 || (giaGoc > donGia && donGia > 0)
        })
        if (!hasSale) return false
      }

      if (selectedSubCatId) {
        if (String(product.maDanhMuc) !== String(selectedSubCatId)) return false
      } else if (currentGroup) {
        if (!currentGroup.categoryIds.includes(String(product.maDanhMuc))) return false
      }

      return true
    })
  }, [allProducts, isSaleOnly, selectedSubCatId, currentGroup, variantMap])

  const availableSizes = useMemo(() => {
    const pIds = new Set(baseCategoryFilteredProducts.map((p) => String(p.maSanPham)))
    const relevantVariants = activeVariants.filter((v) => pIds.has(String(v.maSanPham)))
    return [
      ...new Set(
        relevantVariants
          .map((v) => String(v.tenKichThuoc || '').trim())
          .filter(Boolean)
      ),
    ].sort(compareSizes)
  }, [baseCategoryFilteredProducts, activeVariants])

  const availableColors = useMemo(() => {
    const pIds = new Set(baseCategoryFilteredProducts.map((p) => String(p.maSanPham)))
    const relevantVariants = activeVariants.filter((v) => pIds.has(String(v.maSanPham)))
    return [
      ...new Map(
        relevantVariants
          .filter((v) => v.maMau != null && v.tenMau)
          .map((v) => [String(v.maMau), { id: String(v.maMau), name: v.tenMau.trim() }])
      ).values(),
    ]
  }, [baseCategoryFilteredProducts, activeVariants])

  const categoryChecklist = useMemo(() => {
    if (currentGroup) {
      return currentGroup.subCategories.map((sub) => [String(sub.id), sub.name])
    }
    return [
      ...new Map(
        allProducts
          .filter((p) => p.maDanhMuc != null)
          .map((p) => [String(p.maDanhMuc), p.tenDanhMuc || 'Chưa đặt tên'])
      ).entries(),
    ]
  }, [currentGroup, allProducts])

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('vi')
    const list = baseCategoryFilteredProducts.filter((product) => {
      const productVariants = variantMap.get(String(product.maSanPham)) || []
      const name = `${product.tenSanPham || ''} ${product.thuongHieu || ''}`.toLocaleLowerCase('vi')
      if (needle && !name.includes(needle)) return false
      if (
        size &&
        !productVariants.some(
          (v) =>
            String(v.tenKichThuoc || '').trim().toLocaleUpperCase('vi') ===
            size.trim().toLocaleUpperCase('vi')
        )
      ) {
        return false
      }
      if (color && !productVariants.some((v) => String(v.maMau) === color)) return false
      const price = Math.min(
        ...productVariants.map((v) => Number(v.donGiaHienTai || v.donGia || Infinity))
      )
      if (priceRange === 'under' && price >= 500000) return false
      if (priceRange === 'mid' && (price < 500000 || price > 900000)) return false
      if (priceRange === 'high' && (price < 900000 || price > 1400000)) return false
      if (priceRange === 'over' && price <= 1400000) return false
      return true
    })

    const priceOf = (product) =>
      Math.min(
        ...(variantMap.get(String(product.maSanPham)) || []).map(
          (v) => Number(v.donGiaHienTai || v.donGia || Infinity)
        )
      )
    const discountOf = (product) =>
      Math.max(
        0,
        ...(variantMap.get(String(product.maSanPham)) || []).map((v) =>
          Number(v.phanTramGiam || 0)
        )
      )

    if (sort === 'price-asc') list.sort((a, b) => priceOf(a) - priceOf(b))
    if (sort === 'price-desc') list.sort((a, b) => priceOf(b) - priceOf(a))
    if (sort === 'discount') list.sort((a, b) => discountOf(b) - discountOf(a))
    if (sort === 'bestseller')
      list.sort((a, b) => Number(b.soLuongDaBan || 0) - Number(a.soLuongDaBan || 0))
    if (sort === 'featured')
      list.sort((a, b) => Number(b.noiBat || 0) - Number(a.noiBat || 0))
    if (sort === 'newest') list.sort((a, b) => Number(b.maSanPham) - Number(a.maSanPham))

    return list
  }, [baseCategoryFilteredProducts, query, size, color, priceRange, sort, variantMap])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE))
  const visibleProducts = filtered.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [query, selectedSubCatId, size, color, priceRange, sort])

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages)
  }, [currentPage, totalPages])

  const clearFilters = () => {
    setQuery('')
    setSelectedSubCatId('')
    setSize('')
    setColor('')
    setPriceRange('')
  }

  const activeFilters = [
    ...(selectedSubCatId
      ? [
          {
            key: 'category',
            label:
              categoryChecklist.find(([id]) => id === selectedSubCatId)?.[1] ||
              currentSubCat?.name ||
              'Danh mục',
            clear: () => setSelectedSubCatId(''),
          },
        ]
      : []),
    ...(size
      ? [
          {
            key: 'size',
            label: `Size ${size}`,
            clear: () => setSize(''),
          },
        ]
      : []),
    ...(color
      ? [
          {
            key: 'color',
            label: availableColors.find((item) => item.id === color)?.name || 'Màu sắc',
            clear: () => setColor(''),
          },
        ]
      : []),
    ...(priceRange
      ? [
          {
            key: 'price',
            label: {
              under: 'Dưới 500,000₫',
              mid: '500,000₫ - 900,000₫',
              high: '900,000₫ - 1,400,000₫',
              over: 'Trên 1,400,000₫',
            }[priceRange],
            clear: () => setPriceRange(''),
          },
        ]
      : []),
    ...(query.trim()
      ? [
          {
            key: 'query',
            label: `Tìm: ${query.trim()}`,
            clear: () => setQuery(''),
          },
        ]
      : []),
  ]

  return (
    <div className="store-products category-store-products">
      <section className={`catalog-banner${selectedSubCatId === '1' && !isSaleOnly ? ' catalog-banner-polo' : ''}`} aria-label={bannerInfo.alt}>
        <img src={bannerInfo.src} alt={bannerInfo.alt} />
      </section>

      <h1 className="catalog-visually-hidden">{bannerInfo.title}</h1>

      <nav className="store-breadcrumb" aria-label="Đường dẫn">
        <ClientLink href="/">Trang chủ</ClientLink>
        <span>›</span>
        {isSaleOnly ? (
          <span>Danh mục Sale</span>
        ) : currentSubCat ? (
          <>
            <ClientLink href={`/danh-muc?nhom=${currentSubCat.groupKey}`}>
              {currentSubCat.groupName}
            </ClientLink>
            <span>›</span>
            <span>{currentSubCat.name}</span>
          </>
        ) : currentGroup ? (
          <span>{currentGroup.name}</span>
        ) : (
          <span>Danh mục sản phẩm</span>
        )}
      </nav>

      <div className="catalog-layout">
        <aside className="catalog-sidebar" aria-label="Bộ lọc sản phẩm">
          <section className="catalog-filter-section">
            <h2>{currentGroup ? currentGroup.name.toUpperCase() : 'DANH MỤC'}</h2>
            <label className="catalog-search">
              <span className="sr-only">Tìm sản phẩm</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm trong danh mục"
              />
              <span aria-hidden="true">⌕</span>
            </label>

            <div className="catalog-category-list">
              {categoryChecklist.map(([id, name]) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={selectedSubCatId === id}
                    onChange={() =>
                      setSelectedSubCatId(selectedSubCatId === id ? '' : id)
                    }
                  />
                  {name}
                </label>
              ))}
            </div>
          </section>

          {availableSizes.length > 0 && (
            <section className="catalog-filter-section">
              <h2>KÍCH CỠ</h2>
              <div className="catalog-size-list">
                {availableSizes.map((item) => (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={size === item}
                    onClick={() => setSize(size === item ? '' : item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </section>
          )}

          {availableColors.length > 0 && (
            <section className="catalog-filter-section">
              <h2>MÀU SẮC</h2>
              <div className="catalog-color-list">
                {availableColors.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    aria-label={item.name}
                    aria-pressed={color === item.id}
                    title={item.name}
                    onClick={() => setColor(color === item.id ? '' : item.id)}
                    style={{ '--swatch': getColorHex(item.name, item.id) }}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="catalog-filter-section">
            <h2>KHOẢNG GIÁ</h2>
            <div className="catalog-price-list">
              {[
                ['under', 'Dưới 500,000₫'],
                ['mid', '500,000₫ - 900,000₫'],
                ['high', '900,000₫ - 1,400,000₫'],
                ['over', 'Trên 1,400,000₫'],
              ].map(([value, label]) => (
                <label key={value}>
                  <input
                    type="checkbox"
                    checked={priceRange === value}
                    onChange={() =>
                      setPriceRange(priceRange === value ? '' : value)
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </section>
        </aside>

        <section className="catalog-results" aria-label="Danh sách sản phẩm">
          <div className="catalog-toolbar">
            <span role="status">
              {loading ? 'Đang tải sản phẩm…' : `${filtered.length} sản phẩm`}
            </span>
            <label>
              <span className="sr-only">Sắp xếp sản phẩm</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="newest">Sắp xếp: Mới nhất</option>
                {isSaleOnly && (
                  <option value="discount">Sắp xếp: Giảm giá nhiều nhất</option>
                )}
                <option value="price-asc">Sắp xếp: Giá thấp đến cao</option>
                <option value="price-desc">Sắp xếp: Giá cao đến thấp</option>
                <option value="bestseller">Sắp xếp: Bán chạy nhất</option>
                <option value="featured">Sắp xếp: Nổi bật</option>
              </select>
            </label>
          </div>

          {activeFilters.length > 0 && (
            <div className="catalog-active-filters" aria-label="Bộ lọc đang áp dụng">
              {activeFilters.map((filter) => (
                <button
                  type="button"
                  className="catalog-filter-chip"
                  key={filter.key}
                  onClick={filter.clear}
                >
                  {filter.label}
                  <FilterCloseIcon />
                  <span className="catalog-visually-hidden">
                    Bỏ bộ lọc {filter.label}
                  </span>
                </button>
              ))}
              <button
                type="button"
                className="catalog-filter-chip catalog-filter-chip-clear"
                onClick={clearFilters}
              >
                Xóa tất cả <FilterCloseIcon />
              </button>
            </div>
          )}

          <ProductRequestState loading={loading} error={error} retry={retry} />

          {!loading && !error && (
            <div className="catalog-list-and-pagination">
              {visibleProducts.length > 0 && (
                <div className="store-product-grid grid c4">
                  {visibleProducts.map((product) => {
                    const productVariants = variantMap.get(String(product.maSanPham)) || []
                    const pricedVariants = productVariants.filter(
                      (variant) =>
                        Number(variant.donGiaHienTai || variant.donGia) > 0
                    )
                    const cheapestVariant = pricedVariants.reduce(
                      (cheapest, variant) => {
                        const amount = Number(
                          variant.donGiaHienTai || variant.donGia
                        )
                        return !cheapest ||
                          amount < Number(cheapest.donGiaHienTai || cheapest.donGia)
                          ? variant
                          : cheapest
                      },
                      null
                    )
                    const price = cheapestVariant
                      ? Number(
                          cheapestVariant.donGiaHienTai || cheapestVariant.donGia
                        )
                      : null
                    const oldPrice = Number(cheapestVariant?.giaGoc || 0)
                    const discount = Math.max(
                      0,
                      ...productVariants.map((variant) =>
                        Number(variant.phanTramGiam || 0)
                      )
                    )
                    const productColors = [
                      ...new Map(
                        productVariants
                          .filter(
                            (variant) =>
                              variant.maMau != null && variant.tenMau
                          )
                          .map((variant) => [
                            String(variant.maMau),
                            { id: variant.maMau, name: variant.tenMau },
                          ])
                      ).values(),
                    ]

                    return (
                      <ProductCard
                        key={product.maSanPham}
                        product={{
                          id: product.maSanPham,
                          name: product.tenSanPham,
                          img: product.hinhAnh?.[0],
                          tag: '',
                          discount,
                          price,
                          oldPrice: oldPrice > price ? oldPrice : null,
                          colors: productColors.map((item) => ({
                            ...item,
                            hex: getColorHex(item.name, item.id),
                          })),
                          sizes: [
                            ...new Set(
                              productVariants
                                .map((variant) => variant.tenKichThuoc)
                                .filter(Boolean)
                            ),
                          ],
                          variants: productVariants,
                        }}
                      />
                    )
                  })}
                </div>
              )}

              {visibleProducts.length === 0 && (
                <div className="store-state">
                  <h2>
                    {allProducts.length
                      ? 'Không tìm thấy sản phẩm trong danh mục'
                      : 'Chưa có sản phẩm'}
                  </h2>
                  <p>
                    {allProducts.length
                      ? 'Thử thay đổi bộ lọc hoặc chọn danh mục khác để xem thêm sản phẩm.'
                      : 'Bạn vui lòng quay lại sau.'}
                  </p>
                  {allProducts.length > 0 && (
                    <button className="store-button" onClick={clearFilters}>
                      Xóa bộ lọc
                    </button>
                  )}
                </div>
              )}

              {filtered.length > PRODUCTS_PER_PAGE && (
                <nav className="catalog-pagination" aria-label="Phân trang sản phẩm">
                  <button
                    type="button"
                    aria-label="Trang trước"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                  >
                    ‹
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (page) => (
                      <button
                        type="button"
                        key={page}
                        aria-current={currentPage === page ? 'page' : undefined}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    aria-label="Trang tiếp theo"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                  >
                    ›
                  </button>
                </nav>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
