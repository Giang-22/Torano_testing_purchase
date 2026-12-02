import { useEffect, useMemo, useState } from 'react'
import { mauApi } from './mauApi'
import { sanPhamApi } from '../sanpham/sanPhamApi'
import ConfirmModal from '../../components/ConfirmModal'
import ToastNotification from '../../components/ToastNotification'
import Icon from '../../components/Icon'
import './MauPage.css'

function resolveColorHex(rawName) {
  if (!rawName) return '#9E9E9E'
  const name = rawName.toLowerCase()

  if (name.includes('phối đen') || name.includes('đen')) return '#1A1A1A'
  if (name.includes('trắng kem đậm')) return '#EAE0C8'
  if (name.includes('trắng kem') || name.includes('kem')) return '#F5EFE0'
  if (name.includes('trắng') || name.includes('white')) return '#FFFFFF'
  if (name.includes('darknavy') || name.includes('dark navy') || name.includes('navy')) return '#1B2A4A'
  if (name.includes('xanh da trời') || name.includes('dusty blue')) return '#6B9AC4'
  if (name.includes('xanh đá đậm')) return '#365368'
  if (name.includes('xanh đá') || name.includes('xanh biển') || name.includes('blue')) return '#52738A'
  if (name.includes('xanh rêu đậm')) return '#354230'
  if (name.includes('rêu')) return '#4F5D48'
  if (name.includes('hồng đất') || name.includes('hồng')) return '#C48B8B'
  if (name.includes('nâu đậm')) return '#4B321E'
  if (name.includes('nâu rêu')) return '#6E634B'
  if (name.includes('nâu nhạt') || name.includes('grey sand') || name.includes('be')) return '#C8B69E'
  if (name.includes('nâu') || name.includes('brown')) return '#7C5338'
  if (name.includes('xám đậm') || name.includes('ghi đậm')) return '#525252'
  if (name.includes('xám cát') || name.includes('xám be')) return '#D2CBBF'
  if (name.includes('xám nhạt')) return '#D9D9D9'
  if (name.includes('xám') || name.includes('grey') || name.includes('gray') || name.includes('ghi')) return '#8E8E8E'
  if (name.includes('đỏ') || name.includes('red') || name.includes('đô')) return '#9E1F28'
  if (name.includes('vàng') || name.includes('yellow')) return '#D4AF37'
  if (name.includes('cam') || name.includes('orange')) return '#D35400'
  if (name.includes('tím')) return '#5B4B7A'

  return '#7A7A7A'
}

function MauPage() {
  const [maus, setMaus] = useState([])
  const [chiTietSanPhams, setChiTietSanPhams] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [newTenMau, setNewTenMau] = useState('')
  const [creating, setCreating] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [usageFilter, setUsageFilter] = useState('ALL')
  const [sortOption, setSortOption] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const [editingItem, setEditingItem] = useState(null)
  const [editTenMau, setEditTenMau] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const [toast, setToast] = useState(null)
  const [modalLoading, setModalLoading] = useState(false)
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    variant: 'danger',
    badgeText: '',
    title: '',
    message: '',
    subMessage: '',
    confirmLabel: 'XÁC NHẬN',
    onConfirm: null,
  })

  const notify = (type, title, message) => {
    setToast({ type, title, message })
  }

  const fetchData = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const [mauRes, ctRes] = await Promise.all([
        mauApi.getAll(),
        sanPhamApi.getAllChiTiet().catch(() => ({ data: [] })),
      ])
      setMaus(mauRes.data || [])
      setChiTietSanPhams(ctRes.data || [])
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách màu sắc từ máy chủ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const isAnyModalOpen = Boolean(editingItem || confirmState.isOpen)

  useEffect(() => {
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isAnyModalOpen])

  const colorStatsMap = useMemo(() => {
    const map = new Map()
    chiTietSanPhams.forEach((ct) => {
      const key = Number(ct.maMau)
      const current = map.get(key) || { variants: 0, stock: 0, productIds: new Set() }
      current.variants += 1
      current.stock += Number(ct.soLuongTon || 0)
      if (ct.maSanPham) current.productIds.add(ct.maSanPham)
      map.set(key, current)
    })
    return map
  }, [chiTietSanPhams])

  const colorsInUse = useMemo(
    () => maus.filter((m) => (colorStatsMap.get(Number(m.maMau))?.variants || 0) > 0).length,
    [maus, colorStatsMap]
  )

  const unusedColors = maus.length - colorsInUse

  const filteredList = useMemo(() => {
    return maus
      .filter((m) => {
        const variants = colorStatsMap.get(Number(m.maMau))?.variants || 0
        if (usageFilter === 'IN_USE' && variants === 0) return false
        if (usageFilter === 'UNUSED' && variants > 0) return false
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase().trim()
          const idMatch = String(m.maMau).includes(q)
          const nameMatch = (m.tenMau || '').toLowerCase().includes(q)
          if (!idMatch && !nameMatch) return false
        }
        return true
      })
      .sort((a, b) => {
        const statsA = colorStatsMap.get(Number(a.maMau)) || { variants: 0, stock: 0 }
        const statsB = colorStatsMap.get(Number(b.maMau)) || { variants: 0, stock: 0 }
        switch (sortOption) {
          case 'oldest':
            return a.maMau - b.maMau
          case 'name-asc':
            return (a.tenMau || '').localeCompare(b.tenMau || '', 'vi')
          case 'name-desc':
            return (b.tenMau || '').localeCompare(a.tenMau || '', 'vi')
          case 'variants-desc':
            return statsB.variants - statsA.variants
          case 'stock-desc':
            return statsB.stock - statsA.stock
          case 'newest':
          default:
            return b.maMau - a.maMau
        }
      })
  }, [maus, colorStatsMap, usageFilter, searchTerm, sortOption])

  const totalPages = Math.max(1, Math.ceil(filteredList.length / itemsPerPage))

  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredList.slice(start, start + itemsPerPage)
  }, [filteredList, currentPage, itemsPerPage])

  const handleCreate = async (e) => {
    e.preventDefault()
    const trimmed = newTenMau.trim()
    if (!trimmed) {
      notify('error', 'THIẾU THÔNG TIN', 'Vui lòng nhập tên màu sắc')
      return
    }
    setCreating(true)
    try {
      await mauApi.create({ tenMau: trimmed })
      setNewTenMau('')
      await fetchData()
      notify('success', 'THÊM MÀU SẮC THÀNH CÔNG', `Đã thêm màu "${trimmed}" vào kho màu sắc.`)
    } catch (err) {
      notify('error', 'KHÔNG THỂ THÊM MÀU SẮC', err.message || 'Lỗi khi tạo màu sắc mới')
    } finally {
      setCreating(false)
    }
  }

  const handleOpenEdit = (m) => {
    setEditingItem(m)
    setEditTenMau(m.tenMau || '')
  }

  const handleCloseEdit = () => {
    if (savingEdit) return
    setEditingItem(null)
    setEditTenMau('')
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editingItem) return
    const trimmed = editTenMau.trim()
    if (!trimmed) {
      notify('error', 'THIẾU THÔNG TIN', 'Tên màu sắc không được để trống')
      return
    }
    setSavingEdit(true)
    try {
      await mauApi.update(editingItem.maMau, { tenMau: trimmed })
      setEditingItem(null)
      await fetchData()
      notify(
        'success',
        'CẬP NHẬT THÀNH CÔNG',
        `Đã đổi tên màu #${editingItem.maMau} thành "${trimmed}".`
      )
    } catch (err) {
      notify('error', 'LỖI CẬP NHẬT MÀU SẮC', err.message || 'Không thể cập nhật màu sắc')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleRequestDelete = (m) => {
    const stats = colorStatsMap.get(Number(m.maMau)) || { variants: 0 }
    setConfirmState({
      isOpen: true,
      variant: 'danger',
      badgeText: 'XÓA MÀU SẮC',
      title: 'XÁC NHẬN XÓA MÀU SẮC',
      message: `Bạn có chắc chắn muốn xóa màu "${m.tenMau}" (#${m.maMau}) khỏi hệ thống?`,
      subMessage:
        stats.variants > 0
          ? `Lưu ý: Màu sắc này đang được sử dụng bởi ${stats.variants} biến thể sản phẩm. Hệ thống có thể chặn xóa để bảo toàn dữ liệu.`
          : 'Màu sắc này chưa gắn với biến thể nào và có thể xóa an toàn.',
      confirmLabel: 'XÓA MÀU SẮC',
      onConfirm: async () => {
        setModalLoading(true)
        try {
          await mauApi.delete(m.maMau)
          setConfirmState((prev) => ({ ...prev, isOpen: false }))
          await fetchData()
          notify('success', 'ĐÃ XÓA MÀU SẮC', `Đã xóa màu "${m.tenMau}" (#${m.maMau}).`)
        } catch (err) {
          notify(
            'error',
            'KHÔNG THỂ XÓA MÀU SẮC',
            err.message || 'Màu sắc đang được sử dụng bởi biến thể sản phẩm'
          )
        } finally {
          setModalLoading(false)
        }
      },
    })
  }

  const handleResetFilters = () => {
    setSearchTerm('')
    setUsageFilter('ALL')
    setSortOption('newest')
    setCurrentPage(1)
  }

  const hasActiveFilter = searchTerm.trim() !== '' || usageFilter !== 'ALL' || sortOption !== 'newest'

  return (
    <div className="adm-mau-container">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        variant={confirmState.variant}
        badgeText={confirmState.badgeText}
        title={confirmState.title}
        message={confirmState.message}
        subMessage={confirmState.subMessage}
        confirmLabel={confirmState.confirmLabel}
        loading={modalLoading}
        onConfirm={confirmState.onConfirm}
        onCancel={() => !modalLoading && setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />

      {editingItem && (
        <div
          className="owen-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={handleCloseEdit}
        >
          <div className="adm-mau-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-mau-modal-head">
              <div>
                <span className="adm-mau-modal-badge">CHỈNH SỬA MÀU SẮC</span>
                <h3>CẬP NHẬT MÀU SẮC #{editingItem.maMau}</h3>
              </div>
              <button
                type="button"
                className="adm-mau-modal-close"
                onClick={handleCloseEdit}
                disabled={savingEdit}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="adm-mau-modal-form">
              <div className="adm-mau-field">
                <label>TÊN MÀU SẮC *</label>
                <div className="adm-mau-preview-input-row">
                  <input
                    type="text"
                    value={editTenMau}
                    onChange={(e) => setEditTenMau(e.target.value)}
                    placeholder="Nhập tên màu sắc..."
                    autoFocus
                    required
                  />
                </div>
              </div>
              <div className="adm-mau-modal-actions">
                <button
                  type="button"
                  className="adm-mau-btn-cancel"
                  onClick={handleCloseEdit}
                  disabled={savingEdit}
                >
                  HỦY BỎ
                </button>
                <button type="submit" className="adm-mau-btn-save" disabled={savingEdit}>
                  {savingEdit ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <header className="adm-mau-page-header">
        <div>
          <h1>Quản lý màu sắc</h1>
        </div>
        <button type="button" className="adm-mau-btn-refresh" onClick={fetchData}>
          Làm mới
        </button>
      </header>

      <div className="adm-mau-kpi-grid">
        <button
          type="button"
          className={`adm-mau-kpi-card adm-mau-kpi-1 ${usageFilter === 'ALL' ? 'is-active' : ''}`}
          onClick={() => {
            setUsageFilter('ALL')
            setCurrentPage(1)
          }}
        >
          <span className="adm-mau-kpi-icon">
            <Icon name="grid" />
          </span>
          <span className="adm-mau-kpi-copy">
            <span className="adm-mau-kpi-label">Tổng màu sắc</span>
            <strong className="adm-mau-kpi-value">{maus.length.toLocaleString('vi-VN')}</strong>
            <span className="adm-mau-kpi-hint">Màu sắc trong hệ thống</span>
          </span>
        </button>

        <button
          type="button"
          className={`adm-mau-kpi-card adm-mau-kpi-2 ${
            usageFilter === 'IN_USE' ? 'is-active' : ''
          }`}
          onClick={() => {
            setUsageFilter((prev) => (prev === 'IN_USE' ? 'ALL' : 'IN_USE'))
            setCurrentPage(1)
          }}
        >
          <span className="adm-mau-kpi-icon">
            <Icon name="bag" />
          </span>
          <span className="adm-mau-kpi-copy">
            <span className="adm-mau-kpi-label">Đang sử dụng</span>
            <strong className="adm-mau-kpi-value">{colorsInUse.toLocaleString('vi-VN')}</strong>
            <span className="adm-mau-kpi-hint">Đã gắn với biến thể</span>
          </span>
        </button>

        <button
          type="button"
          className={`adm-mau-kpi-card adm-mau-kpi-3 ${
            usageFilter === 'UNUSED' ? 'is-active' : ''
          }`}
          onClick={() => {
            setUsageFilter((prev) => (prev === 'UNUSED' ? 'ALL' : 'UNUSED'))
            setCurrentPage(1)
          }}
        >
          <span className="adm-mau-kpi-icon">
            <Icon name="close" />
          </span>
          <span className="adm-mau-kpi-copy">
            <span className="adm-mau-kpi-label">Chưa sử dụng</span>
            <strong className="adm-mau-kpi-value">{unusedColors.toLocaleString('vi-VN')}</strong>
            <span className="adm-mau-kpi-hint">Màu chưa gắn sản phẩm</span>
          </span>
        </button>

        <div className="adm-mau-kpi-card adm-mau-kpi-4">
          <span className="adm-mau-kpi-icon">
            <Icon name="store" />
          </span>
          <span className="adm-mau-kpi-copy">
            <span className="adm-mau-kpi-label">Tổng biến thể</span>
            <strong className="adm-mau-kpi-value">
              {chiTietSanPhams.length.toLocaleString('vi-VN')}
            </strong>
            <span className="adm-mau-kpi-hint">Biến thể phân theo màu</span>
          </span>
        </div>
      </div>

      <div className="adm-mau-top-bar">
        <form className="adm-mau-create-bar" onSubmit={handleCreate}>
          <span className="adm-mau-create-label">Thêm màu sắc mới</span>
          <input
            type="text"
            placeholder="VD: Đen, Trắng, Xanh Navy, Xám nhạt..."
            value={newTenMau}
            onChange={(e) => setNewTenMau(e.target.value)}
            disabled={creating}
          />
          <button type="submit" className="adm-mau-btn-primary" disabled={creating}>
            {creating ? 'Đang thêm...' : '+ Thêm màu sắc'}
          </button>
        </form>
      </div>

      {errorMsg && <div className="adm-mau-alert-error">{errorMsg}</div>}

      <div className="adm-mau-panel">
        <div className="adm-mau-toolbar">
          <div className="adm-mau-search-box">
            <Icon name="search" className="adm-mau-search-icon" />
            <input
              type="text"
              placeholder="Tìm theo mã (#ID) hoặc tên màu sắc..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
            />
            {searchTerm && (
              <button
                type="button"
                className="adm-mau-search-clear"
                onClick={() => {
                  setSearchTerm('')
                  setCurrentPage(1)
                }}
              >
                ×
              </button>
            )}
          </div>

          <div className="adm-mau-filters">
            <select
              value={usageFilter}
              onChange={(e) => {
                setUsageFilter(e.target.value)
                setCurrentPage(1)
              }}
            >
              <option value="ALL">Tất cả màu sắc ({maus.length})</option>
              <option value="IN_USE">Đang sử dụng ({colorsInUse})</option>
              <option value="UNUSED">Chưa sử dụng ({unusedColors})</option>
            </select>

            <select
              value={sortOption}
              onChange={(e) => {
                setSortOption(e.target.value)
                setCurrentPage(1)
              }}
            >
              <option value="newest">Sắp xếp: Mới nhất</option>
              <option value="oldest">Sắp xếp: Cũ nhất</option>
              <option value="name-asc">Tên: A → Z</option>
              <option value="name-desc">Tên: Z → A</option>
              <option value="variants-desc">Nhiều biến thể nhất</option>
              <option value="stock-desc">Tồn kho nhiều nhất</option>
            </select>

            {hasActiveFilter && (
              <button type="button" className="adm-mau-btn-reset" onClick={handleResetFilters}>
                XÓA LỌC
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="adm-mau-empty">Đang tải danh sách màu sắc...</div>
        ) : filteredList.length === 0 ? (
          <div className="adm-mau-empty">
            <p>Không tìm thấy màu sắc nào phù hợp.</p>
            {hasActiveFilter && (
              <button type="button" className="adm-mau-btn-reset" onClick={handleResetFilters}>
                XEM TẤT CẢ MÀU SẮC
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="adm-mau-table-wrap">
              <table className="adm-mau-table">
                <thead>
                  <tr>
                    <th style={{ width: '100px' }}>MÃ</th>
                    <th style={{ width: '120px' }}>MẪU MÀU</th>
                    <th>TÊN MÀU SẮC</th>
                    <th style={{ width: '170px' }}>SỐ SẢN PHẨM</th>
                    <th style={{ width: '170px' }}>SỐ BIẾN THỂ</th>
                    <th style={{ width: '170px' }}>TỔNG TỒN KHO</th>
                    <th style={{ width: '170px', textAlign: 'right' }}>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((m) => {
                    const stats = colorStatsMap.get(Number(m.maMau)) || {
                      variants: 0,
                      stock: 0,
                      productIds: new Set(),
                    }
                    const hex = resolveColorHex(m.tenMau)
                    return (
                      <tr key={m.maMau}>
                        <td className="adm-mau-td-id">#{m.maMau}</td>
                        <td>
                          <div className="adm-mau-swatch-cell">
                            <span
                              className="adm-mau-swatch-box"
                              style={{ backgroundColor: hex }}
                              title={m.tenMau}
                            />
                          </div>
                        </td>
                        <td className="adm-mau-td-name">{m.tenMau}</td>
                        <td>
                          <span className="adm-mau-product-count">
                            {stats.productIds.size} sản phẩm
                          </span>
                        </td>
                        <td>
                          <span
                            className={`adm-mau-count-badge ${
                              stats.variants > 0 ? 'has-data' : 'is-empty'
                            }`}
                          >
                            {stats.variants} biến thể
                          </span>
                        </td>
                        <td>
                          <span className="adm-mau-stock-val">
                            {stats.stock.toLocaleString('vi-VN')}
                          </span>
                        </td>
                        <td className="adm-mau-td-actions">
                          <button
                            type="button"
                            className="adm-mau-btn-edit"
                            onClick={() => handleOpenEdit(m)}
                          >
                            SỬA
                          </button>
                          <button
                            type="button"
                            className="adm-mau-btn-delete"
                            onClick={() => handleRequestDelete(m)}
                          >
                            XÓA
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="adm-mau-pagination">
              <div className="adm-mau-page-info">
                Hiển thị{' '}
                <strong>
                  {(currentPage - 1) * itemsPerPage + 1} -{' '}
                  {Math.min(currentPage * itemsPerPage, filteredList.length)}
                </strong>{' '}
                trên tổng số <strong>{filteredList.length}</strong> màu sắc
              </div>

              <div className="adm-mau-page-controls">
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
                </select>

                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  ‹ TRƯỚC
                </button>
                <span className="adm-mau-page-num">
                  Trang {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  SAU ›
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default MauPage
