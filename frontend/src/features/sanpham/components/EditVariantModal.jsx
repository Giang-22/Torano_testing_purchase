import { useState, useEffect } from 'react'

function EditVariantModal({
  isOpen,
  variant,
  productName,
  maus,
  kichThuocs,
  onClose,
  onSave,
  loading,
}) {
  const [maMau, setMaMau] = useState('')
  const [maKichThuoc, setMaKichThuoc] = useState('')
  const [soLuongTon, setSoLuongTon] = useState('')
  const [donGia, setDonGia] = useState('')
  const [tinhTrang, setTinhTrang] = useState('DANG_BAN')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (variant && isOpen) {
      setMaMau(variant.maMau ? String(variant.maMau) : '')
      setMaKichThuoc(variant.maKichThuoc ? String(variant.maKichThuoc) : '')
      setSoLuongTon(variant.soLuongTon !== undefined ? String(variant.soLuongTon) : '0')
      setDonGia(variant.donGia !== undefined ? String(variant.donGia) : '0')
      setTinhTrang(variant.tinhTrang || 'DANG_BAN')
      setErrorMessage('')
    }
  }, [variant, isOpen])

  if (!isOpen || !variant) return null

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!maMau) {
      setErrorMessage('Vui lòng chọn màu sắc')
      return
    }
    if (!maKichThuoc) {
      setErrorMessage('Vui lòng chọn kích thước')
      return
    }
    const parsedStock = parseInt(soLuongTon, 10)
    if (isNaN(parsedStock) || parsedStock < 0) {
      setErrorMessage('Số lượng tồn kho phải là số không âm')
      return
    }
    const parsedPrice = parseFloat(donGia)
    if (isNaN(parsedPrice) || parsedPrice < 1000) {
      setErrorMessage('Đơn giá bán phải từ 1.000 ₫ trở lên')
      return
    }

    const payload = {
      maSanPham: variant.maSanPham,
      maMau: Number(maMau),
      maKichThuoc: Number(maKichThuoc),
      soLuongTon: parsedStock,
      donGia: parsedPrice,
      tinhTrang,
    }

    onSave(variant.id, payload)
  }

  return (
    <div
      className="sp-modal-overlay sp-submodal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="sp-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="sp-modal-header">
          <div className="sp-modal-title-group">
            <span className="sp-modal-badge">SỬA BIẾN THỂ</span>
            <h3>CHỈNH SỬA BIẾN THỂ #{variant.id}</h3>
          </div>
          <button
            type="button"
            className="sp-modal-close-btn"
            onClick={onClose}
            aria-label="Đóng"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="sp-modal-form">
          <div className="sp-modal-body">
            {productName && (
              <div className="sp-modal-sub-info">
                Sản phẩm: <strong>{productName}</strong> (Mã SP: #{variant.maSanPham})
              </div>
            )}

            {errorMessage && (
              <div className="sp-alert sp-alert-error">{errorMessage}</div>
            )}

            <div className="sp-row-2">
              <div className="sp-field">
                <label>MÀU SẮC *</label>
                <select
                  value={maMau}
                  onChange={(e) => setMaMau(e.target.value)}
                  required
                >
                  <option value="">-- Chọn màu sắc --</option>
                  {maus.map((m) => (
                    <option key={m.maMau} value={m.maMau}>
                      {m.tenMau} (#{m.maMau})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sp-field">
                <label>KÍCH THƯỚC *</label>
                <select
                  value={maKichThuoc}
                  onChange={(e) => setMaKichThuoc(e.target.value)}
                  required
                >
                  <option value="">-- Chọn size --</option>
                  {kichThuocs.map((k) => (
                    <option key={k.maKichThuoc} value={k.maKichThuoc}>
                      {k.tenKichThuoc} (#{k.maKichThuoc})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sp-row-2">
              <div className="sp-field">
                <label>SỐ LƯỢNG TỒN KHO *</label>
                <input
                  type="number"
                  min="0"
                  value={soLuongTon}
                  onChange={(e) => setSoLuongTon(e.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              <div className="sp-field">
                <label>ĐƠN GIÁ BÁN (VNĐ) *</label>
                <input
                  type="number"
                  min="1000"
                  step="1000"
                  value={donGia}
                  onChange={(e) => setDonGia(e.target.value)}
                  placeholder="350000"
                  required
                />
              </div>
            </div>

            <div className="sp-field">
              <label>TÌNH TRẠNG KINH DOANH BIẾN THỂ</label>
              <select
                value={tinhTrang}
                onChange={(e) => setTinhTrang(e.target.value)}
              >
                <option value="DANG_BAN">Đang bán</option>
                <option value="NGUNG_KINH_DOANH">Ngừng kinh doanh</option>
              </select>
            </div>
          </div>

          <div className="sp-modal-footer">
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={onClose}
              disabled={loading}
            >
              HỦY BỎ
            </button>
            <button
              type="submit"
              className="btn-modal-submit"
              disabled={loading}
            >
              {loading ? 'ĐANG LƯU BIẾN THỂ...' : 'LƯU BIẾN THỂ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditVariantModal
