import { useEffect, useMemo, useState } from 'react'
import { kichThuocApi } from './kichThuocApi'
import { sanPhamApi } from '../sanpham/sanPhamApi'
import ConfirmModal from '../../components/ConfirmModal'
import ToastNotification from '../../components/ToastNotification'
import Icon from '../../components/Icon'
import './KichThuocPage.css'

function resolveSizeGroup(tenKichThuoc) {
  const val = String(tenKichThuoc || '').trim().toUpperCase()
  if (/^\d+$/.test(val)) {
    return { key: 'NUMERIC', label: 'Size số (Quần / Phụ kiện)' }
  }
  return { key: 'ALPHA', label: 'Size chữ (Áo / Trang phục)' }
}

function KichThuocPage() {
  const [kichThuocs, setKichThuocs] = useState([])
  const [chiTietSanPhams, setChiTietSanPhams] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [newTenKichThuoc, setNewTenKichThuoc] = useState('')
  const [creating, setCreating] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [usageFilter, setUsageFilter] = useState('ALL')
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [sortOption, setSortOption] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const [editingItem, setEditingItem] = useState(null)
  const [editTenKichThuoc, setEditTenKichThuoc] = useState('')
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
      const [ktRes, ctRes] = await Promise.all([
        kichThuocApi.getAll(),
        sanPhamApi.getAllChiTiet().catch(() => ({ data: [] })),
      ])
      setKichThuocs(ktRes.data || [])
      setChiTietSanPhams(ctRes.data || [])
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách kích thước từ máy chủ')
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

  const sizeStatsMap = useMemo(() => {
    const map = new Map()
    chiTietSanPhams.forEach((ct) => {
      const key = Number(ct.maKichThuoc)
      const current = map.get(key) || { variants: 0, stock: 0, productIds: new Set() }
      current.variants += 1
      current.stock += Number(ct.soLuongTon || 0)
      if (ct.maSanPham) current.productIds.add(ct.maSanPham)
      map.set(key, current)
    })
    return map
  }, [chiTietSanPhams])

  const sizesInUse = useMemo(
    () =>
      kichThuocs.filter((kt) => (sizeStatsMap.get(Number(kt.maKichThuoc))?.variants || 0) > 0)
        .length,
    [kichThuocs, sizeStatsMap]
  )

  const unusedSizes = kichThuocs.length - sizesInUse

  const filteredList = useMemo(() => {
    return kichThuocs
      .filter((kt) => {
        const variants = sizeStatsMap.get(Number(kt.maKichThuoc))?.variants || 0
        if (usageFilter === 'IN_USE' && variants === 0) return false
        if (usageFilter === 'UNUSED' && variants > 0) return false
        if (groupFilter !== 'ALL') {
          const grp = resolveSizeGroup(kt.tenKichThuoc)
          if (grp.key !== groupFilter) return false
        }
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase().trim()
          const idMatch = String(kt.maKichThuoc).includes(q)
          const nameMatch = (kt.tenKichThuoc || '').toLowerCase().includes(q)
          if (!idMatch && !nameMatch) return false
        }
        return true
      })
      .sort((a, b) => {
        const statsA = sizeStatsMap.get(Number(a.maKichThuoc)) || { variants: 0, stock: 0 }
        const statsB = sizeStatsMap.get(Number(b.maKichThuoc)) || { variants: 0, stock: 0 }
        switch (sortOption) {
          case 'oldest':
            return a.maKichThuoc - b.maKichThuoc
          case 'name-asc':
            return (a.tenKichThuoc || '').localeCompare(b.tenKichThuoc || '', 'vi', {
              numeric: true,
            })
          case 'name-desc':
            return (b.tenKichThuoc || '').localeCompare(a.tenKichThuoc || '', 'vi', {
              numeric: true,
            })
          case 'variants-desc':
            return statsB.variants - statsA.variants
          case 'stock-desc':
            return statsB.stock - statsA.stock
          case 'newest':
          default:
            return b.maKichThuoc - a.maKichThuoc
        }
      })
  }, [kichThuocs, sizeStatsMap, usageFilter, groupFilter, searchTerm, sortOption])

  const totalPages = Math.max(1, Math.ceil(filteredList.length / itemsPerPage))

  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredList.slice(start, start + itemsPerPage)
  }, [filteredList, currentPage, itemsPerPage])

  const handleCreate = async (e) => {
    e.preventDefault()
    const trimmed = newTenKichThuoc.trim()
    if (!trimmed) {
      notify('error', 'THIẾU THÔNG TIN', 'Vui lòng nhập tên kích thước (Size)')
      return
    }
    setCreating(true)
    try {
      await kichThuocApi.create({ tenKichThuoc: trimmed })
      setNewTenKichThuoc('')
      await fetchData()
      notify(
        'success',
        'THÊM KÍCH THƯỚC THÀNH CÔNG',
        `Đã thêm kích thước "${trimmed}" vào hệ thống.`
      )
    } catch (err) {
      notify('error', 'KHÔNG THỂ THÊM KÍCH THƯỚC', err.message || 'Lỗi khi tạo kích thước mới')
    } finally {
      setCreating(false)
    }
  }

  const handleOpenEdit = (kt) => {
    setEditingItem(kt)
    setEditTenKichThuoc(kt.tenKichThuoc || '')
  }

  const handleCloseEdit = () => {
    if (savingEdit) return
    setEditingItem(null)
    setEditTenKichThuoc('')
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editingItem) return
    const trimmed = editTenKichThuoc.trim()
    if (!trimmed) {
      notify('error', 'THIẾU THÔNG TIN', 'Tên kích thước không được để trống')
      return
    }
    setSavingEdit(true)
    try {
      await kichThuocApi.update(editingItem.maKichThuoc, { tenKichThuoc: trimmed })
      setEditingItem(null)
      await fetchData()
      notify(
        'success',
        'CẬP NHẬT THÀNH CÔNG',
        `Đã đổi tên kích thước #${editingItem.maKichThuoc} thành "${trimmed}".`
      )
    } catch (err) {
      notify('error', 'LỖI CẬP NHẬT KÍCH THƯỚC', err.message || 'Không thể cập nhật kích thước')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleRequestDelete = (kt) => {
    const stats = sizeStatsMap.get(Number(kt.maKichThuoc)) || { variants: 0 }
    setConfirmState({
      isOpen: true,
      variant: 'danger',
      badgeText: 'XÓA KÍCH THƯỚC',
      title: 'XÁC NHẬN XÓA KÍCH THƯỚC',
      message: `Bạn có chắc chắn muốn xóa kích thước "${kt.tenKichThuoc}" (#${kt.maKichThuoc}) khỏi hệ thống?`,
      subMessage:
        stats.variants > 0
          ? `Lưu ý: Kích thước này đang được sử dụng bởi ${stats.variants} biến thể sản phẩm. Hệ thống có thể chặn xóa để bảo toàn dữ liệu.`
          : 'Kích thước này chưa gắn với biến thể nào và có thể xóa an toàn.',
      confirmLabel: 'XÓA KÍCH THƯỚC',
      onConfirm: async () => {
        setModalLoading(true)
        try {
          await kichThuocApi.delete(kt.maKichThuoc)
          setConfirmState((prev) => ({ ...prev, isOpen: false }))
          await fetchData()
          notify(
            'success',
            'ĐÃ XÓA KÍCH THƯỚC',
            `Đã xóa kích thước "${kt.tenKichThuoc}" (#${kt.maKichThuoc}).`
          )
        } catch (err) {
          notify(
            'error',
            'KHÔNG THỂ XÓA KÍCH THƯỚC',
            err.message || 'Kích thước đang được sử dụng bởi biến thể sản phẩm'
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
    setGroupFilter('ALL')
    setSortOption('newest')
    setCurrentPage(1)
  }

  const hasActiveFilter =
    searchTerm.trim() !== '' ||
    usageFilter !== 'ALL' ||
    groupFilter !== 'ALL' ||
    sortOption !== 'newest'

  return (
    <div className="adm-size-container">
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
          <div className="adm-size-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-size-modal-head">
              <div>
                <span className="adm-size-modal-badge">CHỈNH SỬA KÍCH THƯỚC</span>
                <h3>CẬP NHẬT KÍCH THƯỚC #{editingItem.maKichThuoc}</h3>
              </div>
              <button
                type="button"
                className="adm-size-modal-close"
                onClick={handleCloseEdit}
                disabled={savingEdit}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="adm-size-modal-form">
              <div className="adm-size-field">
                <label>TÊN KÍCH THƯỚC (SIZE) *</label>
                <div className="adm-size-preview-input-row">
                  <input
                    type="text"
                    value={editTenKichThuoc}
                    onChange={(e) => setEditTenKichThuoc(e.target.value)}
                    placeholder="VD: S, M, L, XL, 29, 30..."
                    autoFocus
                    required
                  />
                </div>
              </div>
              <div className="adm-size-modal-actions">
                <button
                  type="button"
                  className="adm-size-btn-cancel"
                  onClick={handleCloseEdit}
                  disabled={savingEdit}
                >
                  HỦY BỎ
                </button>
                <button type="submit" className="adm-size-btn-save" disabled={savingEdit}>
                  {savingEdit ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <header className="adm-size-page-header">
        <div>
          <h1>Quản lý kích thước</h1>
        </div>
        <button type="button" className="adm-size-btn-refresh" onClick={fetchData}>
          Làm mới
        </button>
      </header>

      <div className="adm-size-kpi-grid">
        <button
          type="button"
          className={`adm-size-kpi-card adm-size-kpi-1 ${usageFilter === 'ALL' ? 'is-active' : ''}`}
          onClick={() => {
            setUsageFilter('ALL')
            setCurrentPage(1)
          }}
        >
          <span className="adm-size-kpi-icon">
            <Icon name="grid" />
          </span>
          <span className="adm-size-kpi-copy">
            <span className="adm-size-kpi-label">Tổng kích thước</span>
            <strong className="adm-size-kpi-value">
              {kichThuocs.length.toLocaleString('vi-VN')}
            </strong>
            <span className="adm-size-kpi-hint">Kích cỡ trong hệ thống</span>
          </span>
        </button>

        <button
          type="button"
          className={`adm-size-kpi-card adm-size-kpi-2 ${
            usageFilter === 'IN_USE' ? 'is-active' : ''
          }`}
          onClick={() => {
            setUsageFilter((prev) => (prev === 'IN_USE' ? 'ALL' : 'IN_USE'))
            setCurrentPage(1)
          }}
        >
          <span className="adm-size-kpi-icon">
            <Icon name="bag" />
          </span>
          <span className="adm-size-kpi-copy">
            <span className="adm-size-kpi-label">Đang sử dụng</span>
            <strong className="adm-size-kpi-value">{sizesInUse.toLocaleString('vi-VN')}</strong>
            <span className="adm-size-kpi-hint">Đã gắn với biến thể</span>
          </span>
        </button>

        <button
          type="button"
          className={`adm-size-kpi-card adm-size-kpi-3 ${
            usageFilter === 'UNUSED' ? 'is-active' : ''
          }`}
          onClick={() => {
            setUsageFilter((prev) => (prev === 'UNUSED' ? 'ALL' : 'UNUSED'))
            setCurrentPage(1)
          }}
        >
          <span className="adm-size-kpi-icon">
            <Icon name="close" />
          </span>
          <span className="adm-size-kpi-copy">
            <span className="adm-size-kpi-label">Chưa sử dụng</span>
            <strong className="adm-size-kpi-value">{unusedSizes.toLocaleString('vi-VN')}</strong>
            <span className="adm-size-kpi-hint">Size chưa gắn sản phẩm</span>
          </span>
        </button>

        <div className="adm-size-kpi-card adm-size-kpi-4">
          <span className="adm-size-kpi-icon">
            <Icon name="store" />
          </span>
          <span className="adm-size-kpi-copy">
            <span className="adm-size-kpi-label">Tổng biến thể</span>
            <strong className="adm-size-kpi-value">
              {chiTietSanPhams.length.toLocaleString('vi-VN')}
            </strong>
            <span className="adm-size-kpi-hint">Biến thể phân theo size</span>
          </span>
        </div>
      </div>

      <div className="adm-size-top-bar">
        <form className="adm-size-create-bar" onSubmit={handleCreate}>
          <span className="adm-size-create-label">Thêm kích thước mới</span>
          <input
            type="text"
            placeholder="VD: S, M, L, XL, XXL, 29, 30, 31, 32..."
            value={newTenKichThuoc}
            onChange={(e) => setNewTenKichThuoc(e.target.value)}
            disabled={creating}
          />
          <button type="submit" className="adm-size-btn-primary" disabled={creating}>
            {creating ? 'Đang thêm...' : '+ Thêm kích thước'}
          </button>
        </form>
      </div>

      {errorMsg && <div className="adm-size-alert-error">{errorMsg}</div>}

      <div className="adm-size-panel">
        <div className="adm-size-toolbar">
          <div className="adm-size-search-box">
            <Icon name="search" className="adm-size-search-icon" />
            <input
              type="text"
              placeholder="Tìm theo mã (#ID) hoặc tên kích thước (S, M, L, 29, 30)..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
            />
            {searchTerm && (
              <button
                type="button"
                className="adm-size-search-clear"
                onClick={() => {
                  setSearchTerm('')
                  setCurrentPage(1)
                }}
              >
                ×
              </button>
            )}
          </div>

          <div className="adm-size-filters">
            <select
              value={groupFilter}
              onChange={(e) => {
                setGroupFilter(e.target.value)
                setCurrentPage(1)
              }}
            >
              <option value="ALL">Tất cả nhóm size</option>
              <option value="ALPHA">Size chữ (Áo / Trang phục)</option>
              <option value="NUMERIC">Size số (Quần / Phụ kiện)</option>
            </select>

            <select
              value={usageFilter}
              onChange={(e) => {
                setUsageFilter(e.target.value)
                setCurrentPage(1)
              }}
            >
              <option value="ALL">Tất cả trạng thái ({kichThuocs.length})</option>
              <option value="IN_USE">Đang sử dụng ({sizesInUse})</option>
              <option value="UNUSED">Chưa sử dụng ({unusedSizes})</option>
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
              <button type="button" className="adm-size-btn-reset" onClick={handleResetFilters}>
                XÓA LỌC
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="adm-size-empty">Đang tải danh sách kích thước...</div>
        ) : filteredList.length === 0 ? (
          <div className="adm-size-empty">
            <p>Không tìm thấy kích thước nào phù hợp.</p>
            {hasActiveFilter && (
              <button type="button" className="adm-size-btn-reset" onClick={handleResetFilters}>
                XEM TẤT CẢ KÍCH THƯỚC
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="adm-size-table-wrap">
              <table className="adm-size-table">
                <thead>
                  <tr>
                    <th style={{ width: '90px' }}>MÃ</th>
                    <th style={{ width: '130px' }}>NHÃN SIZE</th>
                    <th>TÊN KÍCH THƯỚC</th>
                    <th style={{ width: '210px' }}>PHÂN NHÓM</th>
                    <th style={{ width: '150px' }}>SỐ SẢN PHẨM</th>
                    <th style={{ width: '150px' }}>SỐ BIẾN THỂ</th>
                    <th style={{ width: '150px' }}>TỔNG TỒN KHO</th>
                    <th style={{ width: '170px', textAlign: 'right' }}>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((kt) => {
                    const stats = sizeStatsMap.get(Number(kt.maKichThuoc)) || {
                      variants: 0,
                      stock: 0,
                      productIds: new Set(),
                    }
                    const grp = resolveSizeGroup(kt.tenKichThuoc)
                    return (
                      <tr key={kt.maKichThuoc}>
                        <td className="adm-size-td-id">#{kt.maKichThuoc}</td>
                        <td>
                          <span className="adm-size-pill">{kt.tenKichThuoc}</span>
                        </td>
                        <td className="adm-size-td-name">Size {kt.tenKichThuoc}</td>
                        <td>
                          <span className="adm-size-group-tag">{grp.label}</span>
                        </td>
                        <td>
                          <span className="adm-size-product-count">
                            {stats.productIds.size} sản phẩm
                          </span>
                        </td>
                        <td>
                          <span
                            className={`adm-size-count-badge ${
                              stats.variants > 0 ? 'has-data' : 'is-empty'
                            }`}
                          >
                            {stats.variants} biến thể
                          </span>
                        </td>
                        <td>
                          <span className="adm-size-stock-val">
                            {stats.stock.toLocaleString('vi-VN')}
                          </span>
                        </td>
                        <td className="adm-size-td-actions">
                          <button
                            type="button"
                            className="adm-size-btn-edit"
                            onClick={() => handleOpenEdit(kt)}
                          >
                            SỬA
                          </button>
                          <button
                            type="button"
                            className="adm-size-btn-delete"
                            onClick={() => handleRequestDelete(kt)}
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

            <div className="adm-size-pagination">
              <div className="adm-size-page-info">
                Hiển thị{' '}
                <strong>
                  {(currentPage - 1) * itemsPerPage + 1} -{' '}
                  {Math.min(currentPage * itemsPerPage, filteredList.length)}
                </strong>{' '}
                trên tổng số <strong>{filteredList.length}</strong> kích thước
              </div>

              <div className="adm-size-page-controls">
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
                <span className="adm-size-page-num">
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

export default KichThuocPage
