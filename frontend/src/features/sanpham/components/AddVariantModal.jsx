import { useState, useEffect } from 'react'

function AddVariantModal({
  isOpen,
  product,
  maus,
  kichThuocs,
  onClose,
  onSave,
  loading,
}) {
  const [maMau, setMaMau] = useState('')
  const [maKichThuoc, setMaKichThuoc] = useState('')
  const [soLuongTon, setSoLuongTon] = useState('50')
  const [donGia, setDonGia] = useState('350000')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (isOpen) {
      if (maus && maus.length > 0) setMaMau(String(maus[0].maMau))
      if (kichThuocs && kichThuocs.length > 0) setMaKichThuoc(String(kichThuocs[0].maKichThuoc))
      setSoLuongTon('50')
      setDonGia('350000')
      setErrorMessage('')
    }
  }, [isOpen, maus, kichThuocs])

  if (!isOpen || !product) return null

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
      setErrorMessage('Số lượng tồn kho không hợp lệ')
      return
    }
    const parsedPrice = parseFloat(donGia)
    if (isNaN(parsedPrice) || parsedPrice < 1000) {
      setErrorMessage('Đơn giá phải từ 1.000 ₫ trở lên')
      return
    }

    const payload = {
      maSanPham: product.maSanPham,
      maMau: Number(maMau),
      maKichThuoc: Number(maKichThuoc),
      soLuongTon: parsedStock,
      donGia: parsedPrice,
      tinhTrang: 'DANG_BAN',
    }

    onSave(payload)
  }

  return (
    <div className="sp-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="sp-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="sp-modal-header">
          <div className="sp-modal-title-group">
            <span className="sp-modal-badge">THÊM BIẾN THỂ</span>
            <h3>THÊM BIẾN THỂ MỚI</h3>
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
            <div className="sp-modal-sub-info">
              Sản phẩm: <strong>{product.tenSanPham}</strong> (Mã SP: #{product.maSanPham})
            </div>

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
                  required
                />
              </div>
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
              {loading ? 'ĐANG TẠO BIẾN THỂ...' : 'TẠO BIẾN THỂ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddVariantModal
