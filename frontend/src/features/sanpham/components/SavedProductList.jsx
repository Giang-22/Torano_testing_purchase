import { Fragment, useState, useMemo } from 'react'
import Icon from '../../../components/Icon'

const formatTinhTrang = (tinhTrang) => {
  if (tinhTrang === 'DANG_BAN') return 'Đang bán'
  if (tinhTrang === 'NGUNG_KINH_DOANH') return 'Ngừng kinh doanh'
  return tinhTrang || 'Đang bán'
}

function SavedProductList({
  sanPhams,
  chiTietSanPhams,
  danhMucs,
  onViewProduct,
  onEditProduct,
  onRequestStopSanPham,
  onRequestRestoreSanPham,
  onEditVariant,
  onAddVariant,
  onRequestSoftDeleteVariant,
  onRequestRestoreVariant,
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [sortOption, setSortOption] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [expandedProductIds, setExpandedProductIds] = useState(new Set())

  const productVariantMap = useMemo(() => {
    const map = new Map()
    chiTietSanPhams.forEach((ct) => {
      const list = map.get(ct.maSanPham) || []
      list.push(ct)
      map.set(ct.maSanPham, list)
    })
    return map
  }, [chiTietSanPhams])

  const totalProducts = sanPhams.length
  const activeProducts = useMemo(
    () => sanPhams.filter((p) => p.tinhTrang !== 'NGUNG_KINH_DOANH').length,
    [sanPhams]
  )
  const inactiveProducts = totalProducts - activeProducts
  const totalVariants = chiTietSanPhams.length
  const totalStock = useMemo(
    () => chiTietSanPhams.reduce((sum, ct) => sum + (ct.soLuongTon || 0), 0),
    [chiTietSanPhams]
  )

  const filteredProducts = useMemo(() => {
    return sanPhams
      .filter((sp) => {
        if (categoryFilter !== 'ALL' && String(sp.maDanhMuc) !== String(categoryFilter)) {
          return false
        }
        if (statusFilter !== 'ALL' && sp.tinhTrang !== statusFilter) {
          return false
        }
        if (searchTerm.trim()) {
          const lowerQuery = searchTerm.toLowerCase().trim()
          const idMatch = String(sp.maSanPham).includes(lowerQuery)
          const nameMatch = sp.tenSanPham?.toLowerCase().includes(lowerQuery)
          const brandMatch = sp.thuongHieu?.toLowerCase().includes(lowerQuery)
          const catMatch = sp.tenDanhMuc?.toLowerCase().includes(lowerQuery)
          if (!idMatch && !nameMatch && !brandMatch && !catMatch) {
            return false
          }
        }
        return true
      })
      .sort((a, b) => {
        const variantsA = productVariantMap.get(a.maSanPham) || []
        const variantsB = productVariantMap.get(b.maSanPham) || []
        const stockA = variantsA.reduce((sum, v) => sum + (v.soLuongTon || 0), 0)
        const stockB = variantsB.reduce((sum, v) => sum + (v.soLuongTon || 0), 0)

        switch (sortOption) {
          case 'oldest':
            return a.maSanPham - b.maSanPham
          case 'name-asc':
            return (a.tenSanPham || '').localeCompare(b.tenSanPham || '')
          case 'name-desc':
            return (b.tenSanPham || '').localeCompare(a.tenSanPham || '')
          case 'stock-desc':
            return stockB - stockA
          case 'stock-asc':
            return stockA - stockB
          case 'variants-desc':
            return variantsB.length - variantsA.length
          case 'newest':
          default:
            return b.maSanPham - a.maSanPham
        }
      })
  }, [sanPhams, categoryFilter, statusFilter, searchTerm, sortOption, productVariantMap])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage))

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredProducts, currentPage, itemsPerPage])

  const toggleExpand = (productId) => {
    setExpandedProductIds((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) {
        next.delete(productId)
      } else {
        next.add(productId)
      }
      return next
    })
  }

  const handleResetFilters = () => {
    setSearchTerm('')
    setCategoryFilter('ALL')
    setStatusFilter('ALL')
    setSortOption('newest')
    setCurrentPage(1)
  }

  const getPriceRangeString = (variants) => {
    if (!variants || variants.length === 0) return 'Chưa định giá'
    const prices = variants.map((v) => Number(v.donGia) || 0)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    if (min === max) {
      return `${min.toLocaleString('vi-VN')} ₫`
    }
    return `${min.toLocaleString('vi-VN')} ₫ ~ ${max.toLocaleString('vi-VN')} ₫`
  }

  return (
    <section className="sp-list-section" aria-label="Danh sách sản phẩm quản trị">
      <div className="sp-kpi-grid">
        <button
          type="button"
          className={`sp-kpi-card sp-kpi-card-1 ${statusFilter === 'ALL' ? 'is-active' : ''}`}
          onClick={() => {
            setStatusFilter('ALL')
            setCurrentPage(1)
          }}
        >
          <span className="sp-kpi-icon">
            <Icon name="grid" />
          </span>
          <span className="sp-kpi-copy">
            <span className="sp-kpi-label">Tổng sản phẩm</span>
            <strong className="sp-kpi-value">{totalProducts.toLocaleString('vi-VN')}</strong>
            <span className="sp-kpi-hint">Đã khởi tạo trong hệ thống</span>
          </span>
        </button>

        <button
          type="button"
          className={`sp-kpi-card sp-kpi-card-2 ${statusFilter === 'DANG_BAN' ? 'is-active' : ''}`}
          onClick={() => {
            setStatusFilter((prev) => (prev === 'DANG_BAN' ? 'ALL' : 'DANG_BAN'))
            setCurrentPage(1)
          }}
        >
          <span className="sp-kpi-icon">
            <Icon name="bag" />
          </span>
          <span className="sp-kpi-copy">
            <span className="sp-kpi-label">Đang bán</span>
            <strong className="sp-kpi-value">{activeProducts.toLocaleString('vi-VN')}</strong>
            <span className="sp-kpi-hint">Sản phẩm đang hiển thị</span>
          </span>
        </button>

        <button
          type="button"
          className={`sp-kpi-card sp-kpi-card-3 ${
            statusFilter === 'NGUNG_KINH_DOANH' ? 'is-active' : ''
          }`}
          onClick={() => {
            setStatusFilter((prev) =>
              prev === 'NGUNG_KINH_DOANH' ? 'ALL' : 'NGUNG_KINH_DOANH'
            )
            setCurrentPage(1)
          }}
        >
          <span className="sp-kpi-icon">
            <Icon name="close" />
          </span>
          <span className="sp-kpi-copy">
            <span className="sp-kpi-label">Ngừng kinh doanh</span>
            <strong className="sp-kpi-value">{inactiveProducts.toLocaleString('vi-VN')}</strong>
            <span className="sp-kpi-hint">Đang tạm ngưng bán</span>
          </span>
        </button>

        <div className="sp-kpi-card sp-kpi-card-4">
          <span className="sp-kpi-icon">
            <Icon name="store" />
          </span>
          <span className="sp-kpi-copy">
            <span className="sp-kpi-label">Tổng biến thể &amp; kho</span>
            <strong className="sp-kpi-value">{totalVariants.toLocaleString('vi-VN')}</strong>
            <span className="sp-kpi-hint">{totalStock.toLocaleString('vi-VN')} sản phẩm trong kho</span>
          </span>
        </div>
      </div>

      <div className="sp-toolbar">
        <div className="sp-toolbar-search">
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm, mã SP (#), thương hiệu..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
          />
          {searchTerm && (
            <button
              type="button"
              className="sp-btn-clear-search"
              onClick={() => {
                setSearchTerm('')
                setCurrentPage(1)
              }}
            >
              ×
            </button>
          )}
        </div>

        <div className="sp-toolbar-filters">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setCurrentPage(1)
            }}
          >
            <option value="ALL">Tất cả danh mục</option>
            {danhMucs.map((dm) => (
              <option key={dm.maDanhMuc} value={dm.maDanhMuc}>
                {dm.tenDanhMuc}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="DANG_BAN">Đang bán</option>
            <option value="NGUNG_KINH_DOANH">Ngừng kinh doanh</option>
          </select>

          <select
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value)
              setCurrentPage(1)
            }}
          >
            <option value="newest">Mới nhất (Mã SP giảm dần)</option>
            <option value="oldest">Cũ nhất (Mã SP tăng dần)</option>
            <option value="name-asc">Tên sản phẩm A → Z</option>
            <option value="name-desc">Tên sản phẩm Z → A</option>
            <option value="stock-desc">Tồn kho nhiều nhất</option>
            <option value="stock-asc">Tồn kho ít nhất</option>
            <option value="variants-desc">Nhiều biến thể nhất</option>
          </select>
        </div>
      </div>

      <div className="sp-list-subbar">
        <div className="sp-filter-status-info">
          <span>
            Tìm thấy <strong>{filteredProducts.length}</strong> / {totalProducts} sản phẩm
          </span>
          {(searchTerm || categoryFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              type="button"
              className="sp-btn-reset-filters"
              onClick={handleResetFilters}
            >
              XÓA BỘ LỌC
            </button>
          )}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="matrix-empty">
          Không tìm thấy sản phẩm nào phù hợp với bộ lọc tìm kiếm.
        </div>
      ) : (
        <div className="sp-admin-table-wrapper">
          <table className="sp-admin-master-table">
            <thead>
              <tr>
                <th className="th-id">MÃ</th>
                <th className="th-thumb">HÌNH ẢNH</th>
                <th className="th-name">TÊN SẢN PHẨM</th>
                <th className="th-category">DANH MỤC</th>
                <th className="th-brand">THƯƠNG HIỆU</th>
                <th className="th-variants">BIẾN THỂ</th>
                <th className="th-stock">TỒN KHO</th>
                <th className="th-price">KHOẢNG GIÁ</th>
                <th className="th-status">TRẠNG THÁI</th>
                <th className="th-actions">THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map((sp) => {
                const variants = productVariantMap.get(sp.maSanPham) || []
                const isProductActive = sp.tinhTrang !== 'NGUNG_KINH_DOANH'
                const isExpanded = expandedProductIds.has(sp.maSanPham)
                const totalSpStock = variants.reduce(
                  (sum, v) => sum + (v.soLuongTon || 0),
                  0
                )
                const primaryImage =
                  sp.hinhAnh && sp.hinhAnh.length > 0 ? sp.hinhAnh[0] : null

                return (
                  <Fragment key={sp.maSanPham}>
                    <tr className={`sp-master-tr ${isExpanded ? 'is-expanded' : ''}`}>
                      <td className="cell-id">
                        <span className="sp-code-badge">#{sp.maSanPham}</span>
                      </td>

                      <td className="cell-thumb">
                        <button
                          type="button"
                          className="sp-btn-thumb-preview"
                          onClick={() => onViewProduct(sp)}
                          title="Xem chi tiết sản phẩm"
                        >
                          {primaryImage ? (
                            <img
                              src={primaryImage}
                              alt={sp.tenSanPham}
                              className="sp-row-thumb"
                              loading="lazy"
                            />
                          ) : (
                            <div className="sp-row-thumb-empty">NO</div>
                          )}
                        </button>
                      </td>

                      <td className="cell-name">
                        <strong className="sp-row-title">
                          <button
                            type="button"
                            className="sp-btn-name-view"
                            onClick={() => onViewProduct(sp)}
                            title="Xem chi tiết sản phẩm"
                          >
                            {sp.tenSanPham}
                          </button>
                        </strong>
                      </td>

                      <td className="cell-category">
                        <span className="sp-category-pill">{sp.tenDanhMuc}</span>
                      </td>

                      <td className="cell-brand">
                        <div
                          className="sp-brand-tooltip-wrap"
                          data-tooltip={sp.thuongHieu || 'TORANO'}
                        >
                          <span className="sp-brand-text">{sp.thuongHieu || 'TORANO'}</span>
                        </div>
                      </td>

                      <td className="cell-variants">
                        <button
                          type="button"
                          className="sp-badge-variants-btn"
                          onClick={() => toggleExpand(sp.maSanPham)}
                          title={isExpanded ? 'Thu gọn danh sách biến thể' : 'Mở xem danh sách biến thể'}
                        >
                          {variants.length} biến thể
                        </button>
                      </td>

                      <td className="cell-stock">
                        <span
                          className={`sp-stock-badge ${
                            totalSpStock === 0 ? 'out-of-stock' : ''
                          }`}
                        >
                          {totalSpStock.toLocaleString('vi-VN')}
                        </span>
                      </td>

                      <td className="cell-price">
                        {getPriceRangeString(variants)}
                      </td>

                      <td className="cell-status">
                        <span
                          className={`status-tag ${
                            isProductActive ? 'active' : 'inactive'
                          }`}
                        >
                          {formatTinhTrang(sp.tinhTrang)}
                        </span>
                      </td>

                      <td className="cell-actions">
                        <div className="sp-row-action-buttons">
                          <button
                            type="button"
                            className="btn-action-view"
                            onClick={() => onViewProduct(sp)}
                            title="Xem chi tiết sản phẩm"
                          >
                            <Icon name="eye" className="btn-icon" />
                          </button>

                          <button
                            type="button"
                            className="btn-action-edit"
                            onClick={() => onEditProduct(sp)}
                            title="Sửa thông tin sản phẩm"
                          >
                            SỬA
                          </button>

                          {isProductActive ? (
                            <button
                              type="button"
                              className="btn-action-stop"
                              onClick={() => onRequestStopSanPham(sp)}
                              title="Ngừng kinh doanh sản phẩm này"
                            >
                              NGỪNG
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn-action-restore"
                              onClick={() => onRequestRestoreSanPham(sp)}
                              title="Mở bán lại sản phẩm này"
                            >
                              MỞ BÁN
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="sp-detail-tr">
                        <td colSpan={10} className="sp-detail-td">
                          <div className="sp-detail-row">
                            <div className="sp-detail-header">
                              <div className="sp-detail-title">
                                DANH SÁCH BIẾN THỂ SẢN PHẨM #{sp.maSanPham} ({variants.length} BIẾN THỂ)
                              </div>
                              <button
                                type="button"
                                className="btn-detail-add-variant"
                                onClick={() => onAddVariant(sp)}
                              >
                                + THÊM BIẾN THỂ MỚI
                              </button>
                            </div>

                            {variants.length === 0 ? (
                              <div className="sp-detail-empty">
                                Sản phẩm này chưa có biến thể nào được tạo.
                              </div>
                            ) : (
                              <table className="sp-nested-variant-table">
                                <thead>
                                  <tr>
                                    <th>MÃ BIẾN THỂ</th>
                                    <th>MÀU SẮC</th>
                                    <th>KÍCH THƯỚC</th>
                                    <th>TỒN KHO</th>
                                    <th>ĐƠN GIÁ BÁN</th>
                                    <th>TÌNH TRẠNG</th>
                                    <th>THAO TÁC</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {variants.map((ct) => (
                                    <tr key={ct.id}>
                                      <td>
                                        <span className="variant-sku-code">#{ct.id}</span>
                                      </td>
                                      <td>
                                        <span className="variant-color-badge">
                                          {ct.tenMau}
                                        </span>
                                      </td>
                                      <td>
                                        <span className="size-tag-inline">
                                          {ct.tenKichThuoc}
                                        </span>
                                      </td>
                                      <td>
                                        <strong className={ct.soLuongTon === 0 ? 'text-danger' : ''}>
                                          {ct.soLuongTon}
                                        </strong>
                                      </td>
                                      <td className="price-cell">
                                        {Number(ct.donGia).toLocaleString('vi-VN')} ₫
                                      </td>
                                      <td>
                                        <span
                                          className={`status-tag ${
                                            ct.tinhTrang === 'DANG_BAN' ? 'active' : 'inactive'
                                          }`}
                                        >
                                          {formatTinhTrang(ct.tinhTrang)}
                                        </span>
                                      </td>
                                      <td>
                                        <div className="variant-action-group">
                                          <button
                                            type="button"
                                            className="btn-variant-edit"
                                            onClick={() => onEditVariant(ct, sp)}
                                            title="Chỉnh sửa biến thể này"
                                          >
                                            SỬA
                                          </button>

                                          {ct.tinhTrang === 'DANG_BAN' ? (
                                            <button
                                              type="button"
                                              className="btn-stop-variant"
                                              onClick={() =>
                                                onRequestSoftDeleteVariant(ct, sp.tenSanPham)
                                              }
                                            >
                                              NGỪNG BÁN
                                            </button>
                                          ) : (
                                            <button
                                              type="button"
                                              className="btn-restore-variant"
                                              onClick={() =>
                                                onRequestRestoreVariant(ct, sp.tenSanPham)
                                              }
                                            >
                                              MỞ BÁN
                                            </button>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="sp-pagination-bar">
          <div className="sp-pagination-info">
            Hiển thị{' '}
            <strong>
              {(currentPage - 1) * itemsPerPage + 1} -{' '}
              {Math.min(currentPage * itemsPerPage, filteredProducts.length)}
            </strong>{' '}
            trong tổng số <strong>{filteredProducts.length}</strong> sản phẩm
          </div>

          <div className="sp-pagination-controls">
            <label className="sp-items-per-page">
              <span>Hiển thị:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value))
                  setCurrentPage(1)
                }}
              >
                <option value={10}>10 / trang</option>
                <option value={20}>20 / trang</option>
                <option value={50}>50 / trang</option>
                <option value={100}>100 / trang</option>
              </select>
            </label>

            <button
              type="button"
              className="sp-page-btn"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
            >
              «
            </button>
            <button
              type="button"
              className="sp-page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              ‹
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((page) => {
                return (
                  page === 1 ||
                  page === totalPages ||
                  Math.abs(page - currentPage) <= 2
                )
              })
              .map((page, idx, arr) => {
                const prev = arr[idx - 1]
                const hasGap = prev && page - prev > 1
                return (
                  <span key={page} className="sp-page-wrapper">
                    {hasGap && <span className="sp-page-ellipsis">...</span>}
                    <button
                      type="button"
                      className={`sp-page-btn ${
                        currentPage === page ? 'active' : ''
                      }`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  </span>
                )
              })}

            <button
              type="button"
              className="sp-page-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              ›
            </button>
            <button
              type="button"
              className="sp-page-btn"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
            >
              »
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default SavedProductList
