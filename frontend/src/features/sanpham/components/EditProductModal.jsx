import { useState, useEffect } from 'react'
import { sanPhamApi } from '../sanPhamApi'

function EditProductModal({
  isOpen,
  product,
  variants = [],
  danhMucs = [],
  maus = [],
  kichThuocs = [],
  onClose,
  onSave,
  onEditVariant,
  loading,
}) {
  const [tenSanPham, setTenSanPham] = useState('')
  const [maDanhMuc, setMaDanhMuc] = useState('')
  const [thuongHieu, setThuongHieu] = useState('TORANO')
  const [tinhTrang, setTinhTrang] = useState('DANG_BAN')
  const [moTa, setMoTa] = useState('')
  const [hinhAnhUrls, setHinhAnhUrls] = useState([])
  const [manualImageUrl, setManualImageUrl] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [draftVariants, setDraftVariants] = useState([])
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (product && isOpen) {
      setTenSanPham(product.tenSanPham || '')
      setMaDanhMuc(product.maDanhMuc ? String(product.maDanhMuc) : '')
      setThuongHieu(product.thuongHieu || 'TORANO')
      setTinhTrang(product.tinhTrang || 'DANG_BAN')
      setMoTa(product.moTa || '')
      setHinhAnhUrls(Array.isArray(product.hinhAnh) ? [...product.hinhAnh] : [])
      setManualImageUrl('')
      setErrorMessage('')
    }
  }, [product, isOpen])

  useEffect(() => {
    if (product && isOpen) {
      setDraftVariants((prev) => {
        const unsavedNewRows = prev.filter(
          (item) => item.isNew && item.maSanPham === product.maSanPham
        )
        const mappedExisting = variants.map((v) => ({
          id: v.id,
          isNew: false,
          maSanPham: product.maSanPham,
          maMau: v.maMau ? String(v.maMau) : '',
          maKichThuoc: v.maKichThuoc ? String(v.maKichThuoc) : '',
          soLuongTon: v.soLuongTon !== undefined ? String(v.soLuongTon) : '0',
          donGia: v.donGia !== undefined ? String(v.donGia) : '0',
          tinhTrang: v.tinhTrang || 'DANG_BAN',
        }))
        return [...mappedExisting, ...unsavedNewRows]
      })
    } else if (!isOpen) {
      setDraftVariants([])
    }
  }, [product, isOpen, variants])

  if (!isOpen || !product) return null

  const handleRemoveImage = (indexToRemove) => {
    setHinhAnhUrls((prev) => prev.filter((_, idx) => idx !== indexToRemove))
  }

  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim()
    if (!trimmed) return
    setHinhAnhUrls((prev) => [...prev, trimmed])
    setManualImageUrl('')
  }

  const handleUploadFiles = async (event) => {
    const files = event.target.files
    if (!files || files.length === 0) return
    setUploadingImage(true)
    setErrorMessage('')
    try {
      const response = await sanPhamApi.uploadImages(files)
      const uploadedUrls = response.data || []
      setHinhAnhUrls((prev) => [...prev, ...uploadedUrls])
    } catch (err) {
      setErrorMessage(err.message || 'Tải ảnh lên thất bại')
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  const handleVariantFieldChange = (index, field, value) => {
    setDraftVariants((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    )
  }

  const handleToggleVariantStatus = (index) => {
    setDraftVariants((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item
        const nextStatus =
          item.tinhTrang === 'NGUNG_KINH_DOANH' ? 'DANG_BAN' : 'NGUNG_KINH_DOANH'
        return { ...item, tinhTrang: nextStatus }
      })
    )
  }

  const handleAddDraftVariant = () => {
    const defaultMau = maus[0]?.maMau ? String(maus[0].maMau) : ''
    const defaultSize = kichThuocs[0]?.maKichThuoc ? String(kichThuocs[0].maKichThuoc) : ''
    setDraftVariants((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}-${prev.length}`,
        isNew: true,
        maSanPham: product.maSanPham,
        maMau: defaultMau,
        maKichThuoc: defaultSize,
        soLuongTon: '50',
        donGia: '350000',
        tinhTrang: 'DANG_BAN',
      },
    ])
  }

  const handleRemoveNewDraftVariant = (index) => {
    setDraftVariants((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!tenSanPham.trim()) {
      setErrorMessage('Tên sản phẩm không được để trống')
      return
    }
    if (!maDanhMuc) {
      setErrorMessage('Vui lòng chọn danh mục cho sản phẩm')
      return
    }

    const seenPairs = new Set()
    for (let i = 0; i < draftVariants.length; i += 1) {
      const v = draftVariants[i]
      const rowLabel = v.isNew ? `Biến thể mới dòng #${i + 1}` : `Biến thể #${v.id}`
      if (!v.maMau) {
        setErrorMessage(`${rowLabel}: Vui lòng chọn màu sắc`)
        return
      }
      if (!v.maKichThuoc) {
        setErrorMessage(`${rowLabel}: Vui lòng chọn kích thước`)
        return
      }
      const stockNum = Number(v.soLuongTon)
      if (v.soLuongTon === '' || Number.isNaN(stockNum) || stockNum < 0) {
        setErrorMessage(`${rowLabel}: Số lượng tồn kho phải lớn hơn hoặc bằng 0`)
        return
      }
      const priceNum = Number(v.donGia)
      if (v.donGia === '' || Number.isNaN(priceNum) || priceNum < 1000) {
        setErrorMessage(`${rowLabel}: Đơn giá bán phải từ 1.000 ₫ trở lên`)
        return
      }
      const pairKey = `${v.maMau}-${v.maKichThuoc}`
      if (seenPairs.has(pairKey)) {
        setErrorMessage(`${rowLabel}: Bị trùng cặp Màu sắc và Kích thước với biến thể khác`)
        return
      }
      seenPairs.add(pairKey)
    }

    const productPayload = {
      tenSanPham: tenSanPham.trim(),
      maDanhMuc: Number(maDanhMuc),
      thuongHieu: thuongHieu.trim() || 'TORANO',
      tinhTrang,
      moTa: moTa.trim(),
      hinhAnh: hinhAnhUrls,
    }

    const variantUpdates = draftVariants.map((v) => ({
      id: v.isNew ? null : v.id,
      isNew: v.isNew,
      maSanPham: product.maSanPham,
      maMau: Number(v.maMau),
      maKichThuoc: Number(v.maKichThuoc),
      soLuongTon: parseInt(v.soLuongTon, 10),
      donGia: parseFloat(v.donGia),
      tinhTrang: v.tinhTrang,
    }))

    onSave(product.maSanPham, productPayload, variantUpdates)
  }

  return (
    <div
      className="sp-modal-overlay"
      onClick={loading ? undefined : onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="sp-modal-container sp-edit-full-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sp-modal-header">
          <div className="sp-modal-title-group">
            <h3>CHỈNH SỬA SẢN PHẨM #{product.maSanPham}</h3>
          </div>
          <button
            type="button"
            className="sp-modal-close-btn"
            onClick={onClose}
            disabled={loading}
            aria-label="Đóng"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="sp-modal-form">
          <div className="sp-modal-body sp-edit-full-body">
            {errorMessage && (
              <div className="sp-alert sp-alert-error">{errorMessage}</div>
            )}

            <div className="sp-edit-section-block">
              <div className="sp-edit-section-head">
                <h4>1. THÔNG TIN SẢN PHẨM &amp; HÌNH ẢNH</h4>
              </div>

              <div className="sp-row-2">
                <div className="sp-field">
                  <label>TÊN SẢN PHẨM *</label>
                  <input
                    type="text"
                    value={tenSanPham}
                    onChange={(e) => setTenSanPham(e.target.value)}
                    placeholder="Nhập tên sản phẩm..."
                    required
                  />
                </div>

                <div className="sp-field">
                  <label>DANH MỤC *</label>
                  <select
                    value={maDanhMuc}
                    onChange={(e) => setMaDanhMuc(e.target.value)}
                    required
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {danhMucs.map((dm) => (
                      <option key={dm.maDanhMuc} value={dm.maDanhMuc}>
                        {dm.tenDanhMuc} (#{dm.maDanhMuc})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sp-row-2">
                <div className="sp-field">
                  <label>THƯƠNG HIỆU</label>
                  <input
                    type="text"
                    value={thuongHieu}
                    onChange={(e) => setThuongHieu(e.target.value)}
                    placeholder="TORANO"
                  />
                </div>

                <div className="sp-field">
                  <label>TÌNH TRẠNG KINH DOANH</label>
                  <select
                    value={tinhTrang}
                    onChange={(e) => setTinhTrang(e.target.value)}
                  >
                    <option value="DANG_BAN">Đang bán</option>
                    <option value="NGUNG_KINH_DOANH">Ngừng kinh doanh</option>
                  </select>
                </div>
              </div>

              <div className="sp-field">
                <label>MÔ TẢ SẢN PHẨM</label>
                <textarea
                  rows={3}
                  value={moTa}
                  onChange={(e) => setMoTa(e.target.value)}
                  placeholder="Nhập mô tả sản phẩm..."
                />
              </div>

              <div className="sp-field">
                <label>QUẢN LÝ HÌNH ẢNH SẢN PHẨM</label>
                <div className="upload-box">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleUploadFiles}
                    disabled={uploadingImage}
                  />
                  {uploadingImage && (
                    <span className="uploading-badge">Đang tải ảnh lên...</span>
                  )}
                </div>

                <div className="manual-url-row">
                  <input
                    type="url"
                    placeholder="Dán link ảnh trực tiếp..."
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                  />
                  <button type="button" onClick={handleAddManualUrl}>
                    THÊM LINK
                  </button>
                </div>

                {hinhAnhUrls.length > 0 && (
                  <div className="image-preview-list">
                    {hinhAnhUrls.map((url, idx) => (
                      <div key={idx} className="image-preview-item">
                        <img src={url} alt={`Ảnh ${idx + 1}`} />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          title="Xóa ảnh này"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="sp-edit-section-block">
              <div className="sp-edit-section-head">
                <h4>2. DANH SÁCH BIẾN THỂ SẢN PHẨM ({draftVariants.length} BIẾN THỂ)</h4>
                <button
                  type="button"
                  className="sp-btn-add-draft-variant"
                  onClick={handleAddDraftVariant}
                >
                  + THÊM BIẾN THỂ
                </button>
              </div>

              {draftVariants.length === 0 ? (
                <div className="sp-edit-variants-empty">
                  Sản phẩm này chưa có biến thể nào. Nhấn &ldquo;+ THÊM BIẾN THỂ&rdquo; để khởi tạo.
                </div>
              ) : (
                <div className="sp-edit-variants-table-wrap">
                  <table className="sp-edit-variants-table">
                    <thead>
                      <tr>
                        <th style={{ width: '76px' }}>MÃ BT</th>
                        <th style={{ minWidth: '155px' }}>MÀU SẮC</th>
                        <th style={{ width: '110px' }}>KÍCH THƯỚC</th>
                        <th style={{ width: '110px' }}>TỒN KHO</th>
                        <th style={{ width: '140px' }}>ĐƠN GIÁ (VNĐ)</th>
                        <th style={{ width: '132px' }}>TRẠNG THÁI</th>
                        <th style={{ width: '175px', textAlign: 'right' }}>THAO TÁC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draftVariants.map((v, idx) => {
                        const isStopped = v.tinhTrang === 'NGUNG_KINH_DOANH'
                        return (
                          <tr
                            key={v.id}
                            className={isStopped ? 'sp-edit-vrow-stopped' : ''}
                          >
                            <td className="sp-edit-vcell-id">
                              {v.isNew ? (
                                <span className="sp-edit-vnew-badge">MỚI</span>
                              ) : (
                                `#${v.id}`
                              )}
                            </td>
                            <td>
                              <select
                                value={v.maMau}
                                onChange={(e) =>
                                  handleVariantFieldChange(idx, 'maMau', e.target.value)
                                }
                                required
                              >
                                <option value="">-- Chọn màu --</option>
                                {maus.map((m) => (
                                  <option key={m.maMau} value={m.maMau}>
                                    {m.tenMau}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <select
                                value={v.maKichThuoc}
                                onChange={(e) =>
                                  handleVariantFieldChange(idx, 'maKichThuoc', e.target.value)
                                }
                                required
                              >
                                <option value="">-- Size --</option>
                                {kichThuocs.map((k) => (
                                  <option key={k.maKichThuoc} value={k.maKichThuoc}>
                                    {k.tenKichThuoc}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                value={v.soLuongTon}
                                onChange={(e) =>
                                  handleVariantFieldChange(idx, 'soLuongTon', e.target.value)
                                }
                                required
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="1000"
                                step="1000"
                                value={v.donGia}
                                onChange={(e) =>
                                  handleVariantFieldChange(idx, 'donGia', e.target.value)
                                }
                                required
                              />
                            </td>
                            <td>
                              <span
                                className={`status-tag ${isStopped ? 'inactive' : 'active'}`}
                              >
                                {isStopped ? 'Ngừng kinh doanh' : 'Đang bán'}
                              </span>
                            </td>
                            <td className="sp-edit-vcell-actions">
                              {v.isNew ? (
                                <button
                                  type="button"
                                  className="sp-edit-vbtn-remove"
                                  onClick={() => handleRemoveNewDraftVariant(idx)}
                                >
                                  XÓA DÒNG
                                </button>
                              ) : (
                                <div className="sp-edit-vaction-group">
                                  {onEditVariant && (
                                    <button
                                      type="button"
                                      className="sp-edit-vbtn-edit"
                                      onClick={() =>
                                        onEditVariant(
                                          {
                                            id: v.id,
                                            maSanPham: product.maSanPham,
                                            maMau: Number(v.maMau),
                                            maKichThuoc: Number(v.maKichThuoc),
                                            soLuongTon: Number(v.soLuongTon),
                                            donGia: Number(v.donGia),
                                            tinhTrang: v.tinhTrang,
                                          },
                                          product
                                        )
                                      }
                                    >
                                      SỬA
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className={
                                      isStopped
                                        ? 'sp-edit-vbtn-restore'
                                        : 'sp-edit-vbtn-stop'
                                    }
                                    onClick={() => handleToggleVariantStatus(idx)}
                                  >
                                    {isStopped ? 'MỞ BÁN LẠI' : 'NGỪNG'}
                                  </button>
                                </div>
                              )}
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

          <div className="sp-modal-footer">
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={onClose}
              disabled={loading}
            >
              HỦY
            </button>
            <button
              type="submit"
              className="btn-modal-submit"
              disabled={loading || uploadingImage}
            >
              {loading ? 'ĐANG LƯU...' : 'LƯU'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProductModal
