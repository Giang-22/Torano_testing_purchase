import { useState, useMemo } from 'react'
import Icon from '../../../components/Icon'

function VariantMatrixSection({
  maus = [],
  kichThuocs = [],
  selectedMauIds = [],
  selectedKichThuocIds = [],
  onToggleMau,
  onToggleKichThuoc,
  onSelectMaus,
  onSelectKichThuocs,
  generatedKeys = [],
  enabledVariants = [],
  variantMap = {},
  onUpdateVariantField,
  onSetAllVariantsEnabled,
  bulkSoLuong,
  setBulkSoLuong,
  bulkDonGia,
  setBulkDonGia,
  onApplyBulk,
  getMauName,
  getKichThuocName,
  loading,
}) {
  const [searchMau, setSearchMau] = useState('')
  const [sizeCategory, setSizeCategory] = useState('ALL')

  const filteredMaus = useMemo(() => {
    if (!searchMau.trim()) return maus
    const q = searchMau.trim().toLowerCase()
    return maus.filter((m) => m.tenMau && m.tenMau.toLowerCase().includes(q))
  }, [maus, searchMau])

  const selectedMauObjects = useMemo(() => {
    return maus.filter((m) => selectedMauIds.includes(m.maMau))
  }, [maus, selectedMauIds])

  const categorizeKichThuoc = (name) => {
    const clean = String(name || '').trim().toUpperCase()
    const letterSizes = ['XS', 'S', 'M', 'L', 'XL', '2XL', 'XXL', '3XL', '4XL', '5XL', 'FREE', 'FREESIZE']
    if (letterSizes.includes(clean)) return 'AO'
    const num = parseInt(clean, 10)
    if (!isNaN(num)) {
      if (num >= 26 && num <= 36) return 'QUAN'
      if (num >= 37 && num <= 46) return 'SO_MI'
    }
    return 'KHAC'
  }

  const kichThuocCategories = useMemo(() => {
    const ao = []
    const quan = []
    const somi = []
    const khac = []
    kichThuocs.forEach((kt) => {
      const cat = categorizeKichThuoc(kt.tenKichThuoc)
      if (cat === 'AO') ao.push(kt)
      else if (cat === 'QUAN') quan.push(kt)
      else if (cat === 'SO_MI') somi.push(kt)
      else khac.push(kt)
    })
    return { ao, quan, somi, khac }
  }, [kichThuocs])

  const displayedKichThuocs = useMemo(() => {
    if (sizeCategory === 'AO') return kichThuocCategories.ao
    if (sizeCategory === 'QUAN') return kichThuocCategories.quan
    if (sizeCategory === 'SO_MI') return kichThuocCategories.somi
    if (sizeCategory === 'KHAC') return kichThuocCategories.khac
    return kichThuocs
  }, [sizeCategory, kichThuocs, kichThuocCategories])

  const selectedKichThuocObjects = useMemo(() => {
    return kichThuocs.filter((kt) => selectedKichThuocIds.includes(kt.maKichThuoc))
  }, [kichThuocs, selectedKichThuocIds])

  const handleSelectAllFilteredMaus = () => {
    if (!onSelectMaus) return
    const idsToAdd = filteredMaus.map((m) => m.maMau)
    const combined = Array.from(new Set([...selectedMauIds, ...idsToAdd]))
    onSelectMaus(combined)
  }

  const handleClearAllMaus = () => {
    if (onSelectMaus) {
      onSelectMaus([])
    } else {
      selectedMauIds.forEach((id) => onToggleMau(id))
    }
  }

  const handleClearAllKichThuocs = () => {
    if (onSelectKichThuocs) {
      onSelectKichThuocs([])
    } else {
      selectedKichThuocIds.forEach((id) => onToggleKichThuoc(id))
    }
  }

  return (
    <div className="sp-panel">
      <div className="sp-panel-head">
        <h2>CẤU HÌNH BIẾN THỂ SẢN PHẨM</h2>
        <span className="sp-panel-badge">
          Đã chọn {enabledVariants.length}/{generatedKeys.length} tổ hợp
        </span>
      </div>

      <div className="selector-section">
        <div className="selector-head-row">
          <label className="selector-title">
            BƯỚC 1: CHỌN MÀU SẮC
          </label>
          <div className="selector-head-actions">
            {selectedMauIds.length > 0 && (
              <button
                type="button"
                className="btn-mini-preset danger"
                onClick={handleClearAllMaus}
              >
                ✕ Bỏ chọn tất cả ({selectedMauIds.length})
              </button>
            )}
            <span className="selector-count-badge">
              Đã chọn {selectedMauIds.length} màu
            </span>
          </div>
        </div>

        <div className="selector-toolbar">
          <div className="selector-search-box">
            <span className="search-glyph-wrap">
              <Icon
                name="search"
                width="14"
                height="14"
                strokeWidth="2"
                stroke="currentColor"
                fill="none"
              />
            </span>
            <input
              type="text"
              placeholder="Tìm kiếm màu sắc..."
              value={searchMau}
              onChange={(e) => setSearchMau(e.target.value)}
            />
            {searchMau && (
              <button
                type="button"
                className="btn-clear-inline"
                onClick={() => setSearchMau('')}
              >
                ✕
              </button>
            )}
          </div>
          {searchMau && filteredMaus.length > 0 && (
            <div className="selector-quick-actions">
              <button
                type="button"
                className="btn-mini-preset"
                onClick={handleSelectAllFilteredMaus}
              >
                + Chọn kết quả tìm ({filteredMaus.length})
              </button>
            </div>
          )}
        </div>

        {selectedMauObjects.length > 0 && (
          <div className="selected-chips-container">
            <span className="chips-title">ĐANG CHỌN ({selectedMauObjects.length}):</span>
            <div className="chips-list">
              {selectedMauObjects.map((m) => (
                <span key={m.maMau} className="active-chip">
                  {m.tenMau}
                  <button
                    type="button"
                    onClick={() => onToggleMau(m.maMau)}
                    title="Bỏ chọn màu này"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {maus.length === 0 ? (
          <p className="empty-hint">Chưa có màu sắc. Hãy thêm tại Kho Màu sắc phía trên.</p>
        ) : filteredMaus.length === 0 ? (
          <div className="selector-not-found">
            Không tìm thấy màu sắc nào phù hợp với từ khóa &ldquo;{searchMau}&rdquo;
          </div>
        ) : (
          <div className="toggle-group-scrollbox">
            {filteredMaus.map((m) => {
              const active = selectedMauIds.includes(m.maMau)
              return (
                <button
                  type="button"
                  key={m.maMau}
                  className={`owen-swatch-pill ${active ? 'active' : ''}`}
                  onClick={() => onToggleMau(m.maMau)}
                >
                  {active ? '✓ ' : ''}
                  {m.tenMau}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="selector-section">
        <div className="selector-head-row">
          <label className="selector-title">
            BƯỚC 2: CHỌN KÍCH CỠ
          </label>
          <div className="selector-head-actions">
            {selectedKichThuocIds.length > 0 && (
              <button
                type="button"
                className="btn-mini-preset danger"
                onClick={handleClearAllKichThuocs}
              >
                ✕ Bỏ chọn tất cả ({selectedKichThuocIds.length})
              </button>
            )}
            <span className="selector-count-badge">
              Đã chọn {selectedKichThuocIds.length} kích cỡ
            </span>
          </div>
        </div>

        <div className="size-category-tabs">
          <button
            type="button"
            className={`tab-btn ${sizeCategory === 'ALL' ? 'active' : ''}`}
            onClick={() => setSizeCategory('ALL')}
          >
            TẤT CẢ ({kichThuocs.length})
          </button>
          {kichThuocCategories.ao.length > 0 && (
            <button
              type="button"
              className={`tab-btn ${sizeCategory === 'AO' ? 'active' : ''}`}
              onClick={() => setSizeCategory('AO')}
            >
              SIZE ÁO ({kichThuocCategories.ao.length})
            </button>
          )}
          {kichThuocCategories.quan.length > 0 && (
            <button
              type="button"
              className={`tab-btn ${sizeCategory === 'QUAN' ? 'active' : ''}`}
              onClick={() => setSizeCategory('QUAN')}
            >
              SIZE QUẦN ({kichThuocCategories.quan.length})
            </button>
          )}
          {kichThuocCategories.somi.length > 0 && (
            <button
              type="button"
              className={`tab-btn ${sizeCategory === 'SO_MI' ? 'active' : ''}`}
              onClick={() => setSizeCategory('SO_MI')}
            >
              SIZE SƠ MI ({kichThuocCategories.somi.length})
            </button>
          )}
          {kichThuocCategories.khac.length > 0 && (
            <button
              type="button"
              className={`tab-btn ${sizeCategory === 'KHAC' ? 'active' : ''}`}
              onClick={() => setSizeCategory('KHAC')}
            >
              KHÁC ({kichThuocCategories.khac.length})
            </button>
          )}
        </div>

        {selectedKichThuocObjects.length > 0 && (
          <div className="selected-chips-container">
            <span className="chips-title">
              ĐANG CHỌN ({selectedKichThuocObjects.length}):
            </span>
            <div className="chips-list">
              {selectedKichThuocObjects.map((kt) => (
                <span key={kt.maKichThuoc} className="active-chip">
                  {kt.tenKichThuoc}
                  <button
                    type="button"
                    onClick={() => onToggleKichThuoc(kt.maKichThuoc)}
                    title="Bỏ chọn kích thước này"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {kichThuocs.length === 0 ? (
          <p className="empty-hint">
            Chưa có kích thước. Hãy thêm tại Kho Kích thước phía trên.
          </p>
        ) : displayedKichThuocs.length === 0 ? (
          <div className="selector-not-found">
            Không có kích thước nào trong nhóm này.
          </div>
        ) : (
          <div className="toggle-group-scrollbox">
            {displayedKichThuocs.map((kt) => {
              const active = selectedKichThuocIds.includes(kt.maKichThuoc)
              return (
                <button
                  type="button"
                  key={kt.maKichThuoc}
                  className={`owen-size-pill ${active ? 'active' : ''}`}
                  onClick={() => onToggleKichThuoc(kt.maKichThuoc)}
                >
                  {kt.tenKichThuoc}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="variant-matrix-section">
        <div className="matrix-header">
          <label>
            BƯỚC 3: XÁC NHẬN BIẾN THỂ VÀ GIÁ BÁN ({enabledVariants.length}/
            {generatedKeys.length} BIẾN THỂ)
          </label>
          {generatedKeys.length > 0 && onSetAllVariantsEnabled && (
            <div className="matrix-quick-toggle">
              <button
                type="button"
                className="btn-matrix-toggle"
                onClick={() => onSetAllVariantsEnabled(true)}
              >
                ✓ BÁN TẤT CẢ ({generatedKeys.length})
              </button>
              <button
                type="button"
                className="btn-matrix-toggle secondary"
                onClick={() => onSetAllVariantsEnabled(false)}
              >
                ✕ BỎ TẤT CẢ
              </button>
            </div>
          )}
        </div>

        {generatedKeys.length === 0 ? (
          <div className="matrix-empty">
            Hãy chọn ít nhất 1 Màu sắc và 1 Kích cỡ ở phía trên để sinh danh sách biến thể.
          </div>
        ) : (
          <>
            <div className="bulk-bar">
              <span>ĐIỀN NHANH CHO DÒNG ĐANG TÍCH:</span>
              <input
                type="number"
                min="0"
                placeholder="Số lượng tồn"
                value={bulkSoLuong}
                onChange={(e) => setBulkSoLuong(e.target.value)}
              />
              <input
                type="number"
                min="1000"
                step="1000"
                placeholder="Đơn giá (VNĐ)"
                value={bulkDonGia}
                onChange={(e) => setBulkDonGia(e.target.value)}
              />
              <button type="button" onClick={onApplyBulk}>
                ÁP DỤNG ĐỒNG LOẠT
              </button>
            </div>

            <div className="table-scroll">
              <table className="variant-table">
                <thead>
                  <tr>
                    <th className="center-cell">BÁN?</th>
                    <th>BIẾN THỂ (MÀU - SIZE)</th>
                    <th>SỐ LƯỢNG TỒN</th>
                    <th>ĐƠN GIÁ (VNĐ)</th>
                  </tr>
                </thead>
                <tbody>
                  {generatedKeys.map((key) => {
                    const row = variantMap[key]
                    if (!row) return null
                    return (
                      <tr
                        key={key}
                        className={row.enabled ? 'row-enabled' : 'row-disabled'}
                      >
                        <td className="center-cell">
                          <input
                            type="checkbox"
                            checked={row.enabled}
                            onChange={(e) =>
                              onUpdateVariantField(key, 'enabled', e.target.checked)
                            }
                          />
                        </td>
                        <td>
                          <strong>{getMauName(row.maMau)}</strong> — SIZE{' '}
                          <strong>{getKichThuocName(row.maKichThuoc)}</strong>
                          {!row.enabled && (
                            <span className="skip-badge"> (BỎ QUA)</span>
                          )}
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            disabled={!row.enabled}
                            value={row.soLuongTon}
                            onChange={(e) =>
                              onUpdateVariantField(key, 'soLuongTon', e.target.value)
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1000"
                            step="1000"
                            disabled={!row.enabled}
                            value={row.donGia}
                            onChange={(e) =>
                              onUpdateVariantField(key, 'donGia', e.target.value)
                            }
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <button type="submit" className="btn-submit-sp" disabled={loading}>
        {loading
          ? 'ĐANG LƯU SẢN PHẨM & BIẾN THỂ...'
          : `LƯU SẢN PHẨM & TẠO ${enabledVariants.length} BIẾN THỂ ĐÃ CHỌN`}
      </button>
    </div>
  )
}

export default VariantMatrixSection
