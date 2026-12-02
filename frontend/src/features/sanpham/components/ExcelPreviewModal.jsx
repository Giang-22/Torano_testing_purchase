import { Fragment, useState, useEffect } from 'react'

const formatPriceRange = (minPrice, maxPrice) => {
  if (!minPrice && !maxPrice) return '0 ₫'
  if (minPrice === maxPrice) {
    return `${Number(minPrice).toLocaleString('vi-VN')} ₫`
  }
  return `${Number(minPrice).toLocaleString('vi-VN')} ₫ ~ ${Number(maxPrice).toLocaleString('vi-VN')} ₫`
}

function ExcelPreviewModal({
  isOpen,
  previewData,
  loading,
  onClose,
  onConfirmImport,
  onChooseAnotherFile,
}) {
  const [expandedNames, setExpandedNames] = useState(new Set())

  useEffect(() => {
    if (previewData?.products) {
      if (previewData.products.length <= 15) {
        setExpandedNames(new Set(previewData.products.map((p) => p.tenSanPham)))
      } else {
        setExpandedNames(new Set([previewData.products[0]?.tenSanPham].filter(Boolean)))
      }
    }
  }, [previewData])

  if (!isOpen || !previewData) return null

  const toggleProductVariants = (tenSanPham) => {
    setExpandedNames((prev) => {
      const next = new Set(prev)
      if (next.has(tenSanPham)) {
        next.delete(tenSanPham)
      } else {
        next.add(tenSanPham)
      }
      return next
    })
  }

  return (
    <div className="sp-modal-overlay" onClick={loading ? undefined : onClose}>
      <div
        className="sp-modal-container sp-excel-preview-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sp-modal-header">
          <div className="sp-modal-title-group">
            <h3>XEM TRƯỚC DỮ LIỆU NHẬP TỪ EXCEL</h3>
          </div>
          <button
            type="button"
            className="sp-modal-close-btn"
            onClick={onClose}
            disabled={loading}
            title="Đóng"
          >
            ×
          </button>
        </div>

        <div className="sp-modal-body sp-excel-preview-body">
          {previewData.warnings.length > 0 && (
            <div className="sp-excel-warning-box">
              <div className="sp-excel-warning-title">
                PHÁT HIỆN {previewData.warnings.length} DÒNG CẦN LƯU Ý TRONG FILE EXCEL:
              </div>
              <ul className="sp-excel-warning-list">
                {previewData.warnings.slice(0, 8).map((w, idx) => (
                  <li key={idx}>
                    <strong>Dòng #{w.excelRowNumber}</strong> ({w.tenSanPham}):{' '}
                    {w.messages.join(', ')}
                  </li>
                ))}
                {previewData.warnings.length > 8 && (
                  <li>
                    ...và {previewData.warnings.length - 8} dòng cảnh báo khác.
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="sp-excel-list-head">
            <h4>
              DANH SÁCH SẢN PHẨM &amp; BIẾN THỂ SẼ ĐƯỢC NHẬP ({previewData.totalProducts} SẢN PHẨM)
            </h4>
          </div>

          <div className="sp-excel-table-wrap">
            <table className="sp-excel-preview-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>HÌNH ẢNH</th>
                  <th>TÊN SẢN PHẨM</th>
                  <th>DANH MỤC</th>
                  <th>THƯƠNG HIỆU</th>
                  <th>BIẾN THỂ</th>
                  <th>TỔNG TỒN</th>
                  <th>KHOẢNG GIÁ</th>
                  <th className="excel-th-import-type">PHÂN LOẠI NHẬP</th>
                </tr>
              </thead>
              <tbody>
                {previewData.products.map((p) => {
                  const isExpanded = expandedNames.has(p.tenSanPham)
                  const primaryImg = p.hinhAnh && p.hinhAnh.length > 0 ? p.hinhAnh[0] : null

                  return (
                    <Fragment key={p.tenSanPham}>
                      <tr
                        className={`sp-excel-prod-row ${isExpanded ? 'expanded' : ''}`}
                        onClick={() => toggleProductVariants(p.tenSanPham)}
                      >
                        <td className="excel-td-idx">#{p.previewIndex}</td>
                        <td className="excel-td-thumb">
                          {primaryImg ? (
                            <img
                              src={primaryImg}
                              alt={p.tenSanPham}
                              className="sp-row-thumb"
                            />
                          ) : (
                            <div className="sp-row-thumb-empty">NO</div>
                          )}
                        </td>
                        <td className="excel-td-name">
                          <strong>{p.tenSanPham}</strong>
                          {p.hinhAnh.length > 1 && (
                            <span className="excel-img-count">
                              {p.hinhAnh.length} hình ảnh
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="sp-category-pill">{p.tenDanhMuc}</span>
                        </td>
                        <td className="excel-td-brand">
                          <div
                            className="sp-brand-tooltip-wrap"
                            data-tooltip={p.thuongHieu || 'TORANO'}
                          >
                            <span className="sp-brand-text">{p.thuongHieu || 'TORANO'}</span>
                          </div>
                        </td>
                        <td>
                          <span className="sp-badge-variants-btn">
                            {p.variants.length} biến thể
                          </span>
                        </td>
                        <td>
                          <strong>{p.totalStock.toLocaleString('vi-VN')}</strong>
                        </td>
                        <td className="excel-td-price">
                          {formatPriceRange(p.minPrice, p.maxPrice)}
                        </td>
                        <td className="excel-td-import-type">
                          {p.isExistingInDb ? (
                            <span className="excel-status-badge existing">
                              <span className="excel-status-main">ĐÃ CÓ</span>
                              <span className="excel-status-sub">THÊM BIẾN THỂ</span>
                            </span>
                          ) : (
                            <span className="excel-status-badge new">
                              <span className="excel-status-main">SẢN PHẨM MỚI</span>
                            </span>
                          )}
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="sp-excel-variants-tr">
                          <td colSpan={9} className="sp-excel-variants-td">
                            <div className="sp-excel-variants-box">
                              {p.moTa && (
                                <div className="sp-excel-prod-desc">
                                  <strong>Mô tả:</strong> {p.moTa}
                                </div>
                              )}
                              <table className="sp-excel-subtable">
                                <thead>
                                  <tr>
                                    <th>DÒNG EXCEL</th>
                                    <th>MÀU SẮC</th>
                                    <th>KÍCH THƯỚC</th>
                                    <th>SỐ LƯỢNG TỒN</th>
                                    <th>ĐƠN GIÁ BÁN</th>
                                    <th>KIỂM TRA HỢP LỆ</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {p.variants.map((v, vIdx) => (
                                    <tr key={`${v.excelRowNumber}-${vIdx}`}>
                                      <td>Dòng #{v.excelRowNumber}</td>
                                      <td>
                                        <strong>{v.tenMau}</strong>
                                      </td>
                                      <td>
                                        <span className="size-tag-inline">
                                          {v.tenKichThuoc}
                                        </span>
                                      </td>
                                      <td>
                                        <strong
                                          className={v.soLuongTon <= 0 ? 'text-danger' : ''}
                                        >
                                          {v.soLuongTon.toLocaleString('vi-VN')}
                                        </strong>
                                      </td>
                                      <td className="price-cell">
                                        {Number(v.donGia).toLocaleString('vi-VN')} ₫
                                      </td>
                                      <td>
                                        {v.rowWarnings.length > 0 ? (
                                          <span className="excel-row-warn">
                                            {v.rowWarnings.join(' • ')}
                                          </span>
                                        ) : (
                                          <span className="excel-row-ok">Hợp lệ</span>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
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
        </div>

        <div className="sp-modal-footer sp-excel-preview-footer">
          <button
            type="button"
            className="btn-modal-cancel"
            onClick={onChooseAnotherFile}
            disabled={loading}
          >
            CHỌN FILE KHÁC
          </button>

          <div className="sp-excel-footer-right">
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={onClose}
              disabled={loading}
            >
              HỦY BỎ
            </button>
            <button
              type="button"
              className="btn-modal-submit"
              onClick={onConfirmImport}
              disabled={loading}
            >
              {loading
                ? 'ĐANG NHẬP VÀO HỆ THỐNG...'
                : `XÁC NHẬN NHẬP ${previewData.totalProducts} SẢN PHẨM (${previewData.totalVariants} BIẾN THỂ)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ExcelPreviewModal
