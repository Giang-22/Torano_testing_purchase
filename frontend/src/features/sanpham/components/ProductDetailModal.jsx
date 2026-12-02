import { useState, useMemo } from 'react'

function ProductDetailModal({
  isOpen,
  product,
  variants = [],
  onClose,
  onEditProduct,
  onAddVariant,
  onEditVariant,
}) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  const images = useMemo(() => {
    if (!product || !Array.isArray(product.hinhAnh) || product.hinhAnh.length === 0) {
      return []
    }
    return product.hinhAnh
  }, [product])

  const totalStock = useMemo(() => {
    return variants.reduce((sum, v) => sum + (v.soLuongTon || 0), 0)
  }, [variants])

  const priceRange = useMemo(() => {
    if (!variants || variants.length === 0) return 'Chưa có giá'
    const prices = variants.map((v) => Number(v.donGiaHienTai || v.donGia || 0)).filter((p) => p > 0)
    if (prices.length === 0) return '0 ₫'
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    if (min === max) {
      return `${min.toLocaleString('vi-VN')} ₫`
    }
    return `${min.toLocaleString('vi-VN')} ₫ – ${max.toLocaleString('vi-VN')} ₫`
  }, [variants])

  const formattedMoTa = useMemo(() => {
    if (!product?.moTa) return 'Chưa có thông tin mô tả chi tiết cho sản phẩm này.'
    let text = product.moTa
    text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    text = text.replace(/\s*(📌|📍|•|✔|–|\+|-|\d+\.\s|Smart Fabric:|Smart Fit:|Smart Choice:|Chất liệu:|Màu sắc:|Phom dáng:|Size:|Xuất xứ:|Tính năng nổi bật:|Mix:|Hướng dẫn sử dụng:|Lưu ý nhỏ:|CHÍNH SÁCH ĐỔI:|THÔNG TIN SẢN PHẨM:)/g, '\n$1')
    text = text.replace(/\n\s*\n\s*\n+/g, '\n\n').trim()
    return text
  }, [product?.moTa])

  if (!isOpen || !product) return null

  const isProductActive = product.tinhTrang === 'DANG_BAN'
  const currentImage = images[selectedImageIndex] || images[0] || ''

  const handleOpenStorefront = () => {
    window.open(`/san-pham/${product.maSanPham}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="sp-modal-overlay" onClick={onClose}>
      <div
        className="sp-modal-container sp-detail-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sp-modal-header">
          <div className="sp-detail-header-left">
            <h3>
              CHI TIẾT SẢN PHẨM <span className="sp-detail-code-accent">#{product.maSanPham}</span>
            </h3>
            <span className={`status-tag ${isProductActive ? 'active' : 'inactive'}`}>
              {isProductActive ? 'Đang bán' : 'Ngừng kinh doanh'}
            </span>
          </div>
          <button type="button" className="sp-modal-close-btn" onClick={onClose} title="Đóng">
            ×
          </button>
        </div>

        <div className="sp-modal-body sp-detail-modal-body">
          <div className="sp-detail-top-grid">
            <div className="sp-detail-gallery">
              <div className="sp-detail-main-img-box">
                {currentImage ? (
                  <img src={currentImage} alt={product.tenSanPham} className="sp-detail-main-img" />
                ) : (
                  <div className="sp-detail-no-img">NO IMAGE</div>
                )}
              </div>

              {images.length > 1 && (
                <div className="sp-detail-thumb-strip">
                  {images.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`sp-detail-thumb-btn ${idx === selectedImageIndex ? 'active' : ''}`}
                      onClick={() => setSelectedImageIndex(idx)}
                    >
                      <img src={url} alt={`Thumbnail ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="sp-detail-info-col">
              <h2 className="sp-detail-title">{product.tenSanPham}</h2>

              <div className="sp-detail-meta-row">
                <div className="sp-detail-meta-item">
                  <span className="meta-label">DANH MỤC:</span>
                  <span className="meta-value sp-category-pill">{product.tenDanhMuc || 'Chưa phân loại'}</span>
                </div>
                <div className="sp-detail-meta-item">
                  <span className="meta-label">THƯƠNG HIỆU:</span>
                  <span className="meta-value">{product.thuongHieu || 'TORANO'}</span>
                </div>
                <div className="sp-detail-meta-item">
                  <span className="meta-label">MÃ QUẢN TRỊ:</span>
                  <span className="meta-value meta-code">#{product.maSanPham}</span>
                </div>
              </div>

              <div className="sp-detail-kpi-grid">
                <div className="sp-detail-kpi-box">
                  <span className="kpi-num">{variants.length}</span>
                  <span className="kpi-txt">Biến thể màu sắc & size</span>
                </div>
                <div className="sp-detail-kpi-box">
                  <span className="kpi-num">{totalStock.toLocaleString('vi-VN')}</span>
                  <span className="kpi-txt">Tổng sản phẩm tồn kho</span>
                </div>
                <div className="sp-detail-kpi-box sp-detail-kpi-price-box">
                  <span className="kpi-num kpi-price">{priceRange}</span>
                  <span className="kpi-txt">Khoảng giá niêm yết</span>
                </div>
              </div>

              <div className="sp-detail-desc-box">
                <span className="desc-heading">MÔ TẢ SẢN PHẨM</span>
                <div className="desc-content">
                  {formattedMoTa}
                </div>
              </div>
            </div>
          </div>

          <div className="sp-detail-variants-section">
            <div className="sp-detail-variants-head">
              <h4>DANH SÁCH BIẾN THỂ CHI TIẾT ({variants.length})</h4>
              <button
                type="button"
                className="btn-add-var-quick"
                onClick={() => onAddVariant(product)}
              >
                + THÊM BIẾN THỂ MỚI
              </button>
            </div>

            {variants.length === 0 ? (
              <div className="sp-detail-empty-vars">
                Sản phẩm này chưa có biến thể màu sắc hay kích thước nào.
              </div>
            ) : (
              <div className="sp-detail-vars-table-wrap">
                <table className="sp-detail-vars-table">
                  <thead>
                    <tr>
                      <th>MÃ BIẾN THỂ</th>
                      <th>MÀU SẮC</th>
                      <th>KÍCH THƯỚC</th>
                      <th>TỒN KHO</th>
                      <th>ĐƠN GIÁ BÁN</th>
                      <th>TRẠNG THÁI</th>
                      <th className="th-var-actions">THAO TÁC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((v) => {
                      const isVarActive = v.tinhTrang === 'DANG_BAN'
                      const donGiaGoc = Number(v.donGia || 0)
                      const donGiaBan = Number(v.donGiaHienTai || v.donGia || 0)
                      const hasSale = v.coKhuyenMai && donGiaBan < donGiaGoc

                      return (
                        <tr key={v.id}>
                          <td>
                            <span className="var-id-tag">#{v.id}</span>
                          </td>
                          <td>
                            <strong className="var-color-txt">{v.tenMau || 'Tiêu chuẩn'}</strong>
                          </td>
                          <td>
                            <span className="var-size-pill">{v.tenKichThuoc || 'Freesize'}</span>
                          </td>
                          <td>
                            <span className={`var-stock-badge ${v.soLuongTon === 0 ? 'empty' : ''}`}>
                              {Number(v.soLuongTon || 0).toLocaleString('vi-VN')}
                            </span>
                          </td>
                          <td>
                            <div className="var-price-cell">
                              <span className="current-price">{donGiaBan.toLocaleString('vi-VN')} ₫</span>
                              {hasSale && (
                                <span className="old-price">{donGiaGoc.toLocaleString('vi-VN')} ₫</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className={`status-tag ${isVarActive ? 'active' : 'inactive'}`}>
                              {isVarActive ? 'Đang bán' : 'Ngừng bán'}
                            </span>
                          </td>
                          <td className="td-var-actions">
                            <button
                              type="button"
                              className="btn-action-var-edit"
                              onClick={() => onEditVariant(v, product)}
                            >
                              SỬA
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="sp-modal-footer sp-detail-modal-footer">
          <button
            type="button"
            className="btn-modal-storefront"
            onClick={handleOpenStorefront}
          >
            XEM TRÊN WEBSITE ↗
          </button>
          <div className="sp-detail-footer-right">
            <button
              type="button"
              className="btn-modal-edit-sp"
              onClick={() => onEditProduct(product)}
            >
              SỬA SẢN PHẨM
            </button>
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={onClose}
            >
              ĐÓNG
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailModal
