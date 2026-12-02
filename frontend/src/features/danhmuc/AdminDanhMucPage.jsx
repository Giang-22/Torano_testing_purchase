import { useEffect, useMemo, useState } from 'react'
import { danhMucApi } from './danhMucApi'
import { sanPhamApi } from '../sanpham/sanPhamApi'
import ConfirmModal from '../../components/ConfirmModal'
import ToastNotification from '../../components/ToastNotification'
import Icon from '../../components/Icon'
import './AdminDanhMucPage.css'

function AdminDanhMucPage() {
  const [danhMucs, setDanhMucs] = useState([])
  const [sanPhams, setSanPhams] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [newTenDanhMuc, setNewTenDanhMuc] = useState('')
  const [creating, setCreating] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [usageFilter, setUsageFilter] = useState('ALL')
  const [sortOption, setSortOption] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const [editingItem, setEditingItem] = useState(null)
  const [editTenDanhMuc, setEditTenDanhMuc] = useState('')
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
      const [dmRes, spRes] = await Promise.all([
        danhMucApi.getAll(),
        sanPhamApi.getAll().catch(() => ({ data: [] })),
      ])
      setDanhMucs(dmRes.data || [])
      setSanPhams(spRes.data || [])
    } catch (err) {
      setErrorMsg(err.message || 'Không thể tải danh sách danh mục từ máy chủ')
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

  const categoryStatsMap = useMemo(() => {
    const map = new Map()
    sanPhams.forEach((sp) => {
      const key = Number(sp.maDanhMuc)
      const current = map.get(key) || { total: 0, active: 0, inactive: 0 }
      current.total += 1
      if (sp.tinhTrang === 'NGUNG_KINH_DOANH') {
        current.inactive += 1
      } else {
        current.active += 1
      }
      map.set(key, current)
    })
    return map
  }, [sanPhams])

  const categoriesWithProducts = useMemo(
    () =>
      danhMucs.filter((dm) => (categoryStatsMap.get(Number(dm.maDanhMuc))?.total || 0) > 0)
        .length,
    [danhMucs, categoryStatsMap]
  )

  const emptyCategories = danhMucs.length - categoriesWithProducts

  const filteredList = useMemo(() => {
    return danhMucs
      .filter((dm) => {
        const count = categoryStatsMap.get(Number(dm.maDanhMuc))?.total || 0
        if (usageFilter === 'HAS_PRODUCTS' && count === 0) return false
        if (usageFilter === 'EMPTY' && count > 0) return false
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase().trim()
          const idMatch = String(dm.maDanhMuc).includes(q)
          const nameMatch = (dm.tenDanhMuc || '').toLowerCase().includes(q)
          if (!idMatch && !nameMatch) return false
        }
        return true
      })
      .sort((a, b) => {
        const countA = categoryStatsMap.get(Number(a.maDanhMuc))?.total || 0
        const countB = categoryStatsMap.get(Number(b.maDanhMuc))?.total || 0
        switch (sortOption) {
          case 'oldest':
            return a.maDanhMuc - b.maDanhMuc
          case 'name-asc':
            return (a.tenDanhMuc || '').localeCompare(b.tenDanhMuc || '', 'vi')
          case 'name-desc':
            return (b.tenDanhMuc || '').localeCompare(a.tenDanhMuc || '', 'vi')
          case 'products-desc':
            return countB - countA
          case 'newest':
          default:
            return b.maDanhMuc - a.maDanhMuc
        }
      })
  }, [danhMucs, categoryStatsMap, usageFilter, searchTerm, sortOption])

  const totalPages = Math.max(1, Math.ceil(filteredList.length / itemsPerPage))

  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredList.slice(start, start + itemsPerPage)
  }, [filteredList, currentPage, itemsPerPage])

  const handleCreate = async (e) => {
    e.preventDefault()
    const trimmed = newTenDanhMuc.trim()
    if (!trimmed) {
      notify('error', 'THIẾU THÔNG TIN', 'Vui lòng nhập tên danh mục sản phẩm')
      return
    }
    setCreating(true)
    try {
      await danhMucApi.create({ tenDanhMuc: trimmed })
      setNewTenDanhMuc('')
      await fetchData()
      notify('success', 'THÊM DANH MỤC THÀNH CÔNG', `Đã thêm danh mục "${trimmed}" vào hệ thống.`)
    } catch (err) {
      notify('error', 'KHÔNG THỂ THÊM DANH MỤC', err.message || 'Lỗi khi tạo danh mục mới')
    } finally {
      setCreating(false)
    }
  }

  const handleOpenEdit = (dm) => {
    setEditingItem(dm)
    setEditTenDanhMuc(dm.tenDanhMuc || '')
  }

  const handleCloseEdit = () => {
    if (savingEdit) return
    setEditingItem(null)
    setEditTenDanhMuc('')
  }

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!editingItem) return
    const trimmed = editTenDanhMuc.trim()
    if (!trimmed) {
      notify('error', 'THIẾU THÔNG TIN', 'Tên danh mục không được để trống')
      return
    }
    setSavingEdit(true)
    try {
      await danhMucApi.update(editingItem.maDanhMuc, { tenDanhMuc: trimmed })
      setEditingItem(null)
      await fetchData()
      notify(
        'success',
        'CẬP NHẬT THÀNH CÔNG',
        `Đã đổi tên danh mục #${editingItem.maDanhMuc} thành "${trimmed}".`
      )
    } catch (err) {
      notify('error', 'LỖI CẬP NHẬT DANH MỤC', err.message || 'Không thể cập nhật danh mục')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleRequestDelete = (dm) => {
    const stats = categoryStatsMap.get(Number(dm.maDanhMuc)) || { total: 0 }
    setConfirmState({
      isOpen: true,
      variant: 'danger',
      badgeText: 'XÓA DANH MỤC',
      title: 'XÁC NHẬN XÓA DANH MỤC',
      message: `Bạn có chắc chắn muốn xóa danh mục "${dm.tenDanhMuc}" (#${dm.maDanhMuc}) không?`,
      subMessage:
        stats.total > 0
          ? `Lưu ý: Hiện đang có ${stats.total} sản phẩm thuộc danh mục này. Hệ thống có thể từ chối xóa nếu còn sản phẩm liên kết.`
          : 'Danh mục này chưa có sản phẩm nào liên kết và có thể xóa an toàn.',
      confirmLabel: 'XÓA DANH MỤC',
      onConfirm: async () => {
        setModalLoading(true)
        try {
          await danhMucApi.delete(dm.maDanhMuc)
          setConfirmState((prev) => ({ ...prev, isOpen: false }))
          await fetchData()
          notify('success', 'ĐÃ XÓA DANH MỤC', `Đã xóa danh mục "${dm.tenDanhMuc}" (#${dm.maDanhMuc}).`)
        } catch (err) {
          notify(
            'error',
            'KHÔNG THỂ XÓA DANH MỤC',
            err.message || 'Danh mục đang được sử dụng bởi sản phẩm trong hệ thống'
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
    <div className="adm-attr-container">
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
          <div className="adm-attr-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="adm-attr-modal-head">
              <div>
                <span className="adm-attr-modal-badge">CHỈNH SỬA DANH MỤC</span>
                <h3>CẬP NHẬT DANH MỤC #{editingItem.maDanhMuc}</h3>
              </div>
              <button
                type="button"
                className="adm-attr-modal-close"
                onClick={handleCloseEdit}
                disabled={savingEdit}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="adm-attr-modal-form">
              <div className="adm-attr-field">
                <label>TÊN DANH MỤC *</label>
                <input
                  type="text"
                  value={editTenDanhMuc}
                  onChange={(e) => setEditTenDanhMuc(e.target.value)}
                  placeholder="Nhập tên danh mục..."
                  autoFocus
                  required
                />
              </div>
              <div className="adm-attr-modal-actions">
                <button
                  type="button"
                  className="adm-attr-btn-cancel"
                  onClick={handleCloseEdit}
                  disabled={savingEdit}
                >
                  HỦY BỎ
                </button>
                <button type="submit" className="adm-attr-btn-save" disabled={savingEdit}>
                  {savingEdit ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <header className="adm-attr-page-header">
        <div>
          <h1>Quản lý danh mục</h1>
        </div>
        <button type="button" className="adm-attr-btn-refresh" onClick={fetchData}>
          Làm mới
        </button>
      </header>

      <div className="adm-attr-kpi-grid">
        <button
          type="button"
          className={`adm-attr-kpi-card adm-attr-kpi-1 ${usageFilter === 'ALL' ? 'is-active' : ''}`}
          onClick={() => {
            setUsageFilter('ALL')
            setCurrentPage(1)
          }}
        >
          <span className="adm-attr-kpi-icon">
            <Icon name="grid" />
          </span>
          <span className="adm-attr-kpi-copy">
            <span className="adm-attr-kpi-label">Tổng danh mục</span>
            <strong className="adm-attr-kpi-value">{danhMucs.length.toLocaleString('vi-VN')}</strong>
            <span className="adm-attr-kpi-hint">Danh mục trong hệ thống</span>
          </span>
        </button>

        <button
          type="button"
          className={`adm-attr-kpi-card adm-attr-kpi-2 ${
            usageFilter === 'HAS_PRODUCTS' ? 'is-active' : ''
          }`}
          onClick={() => {
            setUsageFilter((prev) => (prev === 'HAS_PRODUCTS' ? 'ALL' : 'HAS_PRODUCTS'))
            setCurrentPage(1)
          }}
        >
          <span className="adm-attr-kpi-icon">
            <Icon name="bag" />
          </span>
          <span className="adm-attr-kpi-copy">
            <span className="adm-attr-kpi-label">Đang có sản phẩm</span>
            <strong className="adm-attr-kpi-value">
              {categoriesWithProducts.toLocaleString('vi-VN')}
            </strong>
            <span className="adm-attr-kpi-hint">Danh mục đã gắn sản phẩm</span>
          </span>
        </button>

        <button
          type="button"
          className={`adm-attr-kpi-card adm-attr-kpi-3 ${usageFilter === 'EMPTY' ? 'is-active' : ''}`}
          onClick={() => {
            setUsageFilter((prev) => (prev === 'EMPTY' ? 'ALL' : 'EMPTY'))
            setCurrentPage(1)
          }}
        >
          <span className="adm-attr-kpi-icon">
            <Icon name="close" />
          </span>
          <span className="adm-attr-kpi-copy">
            <span className="adm-attr-kpi-label">Chưa có sản phẩm</span>
            <strong className="adm-attr-kpi-value">{emptyCategories.toLocaleString('vi-VN')}</strong>
            <span className="adm-attr-kpi-hint">Danh mục trống</span>
          </span>
        </button>

        <div className="adm-attr-kpi-card adm-attr-kpi-4">
          <span className="adm-attr-kpi-icon">
            <Icon name="store" />
          </span>
          <span className="adm-attr-kpi-copy">
            <span className="adm-attr-kpi-label">Tổng sản phẩm</span>
            <strong className="adm-attr-kpi-value">{sanPhams.length.toLocaleString('vi-VN')}</strong>
            <span className="adm-attr-kpi-hint">Sản phẩm đã phân loại</span>
          </span>
        </div>
      </div>

      <div className="adm-attr-top-bar">
        <form className="adm-attr-create-bar" onSubmit={handleCreate}>
          <span className="adm-attr-create-label">Thêm danh mục mới</span>
          <input
            type="text"
            placeholder="VD: Áo Sơ Mi, Áo Polo, Quần Âu..."
            value={newTenDanhMuc}
            onChange={(e) => setNewTenDanhMuc(e.target.value)}
            disabled={creating}
          />
          <button type="submit" className="adm-attr-btn-primary" disabled={creating}>
            {creating ? 'Đang thêm...' : '+ Thêm danh mục'}
          </button>
        </form>
      </div>

      {errorMsg && <div className="adm-attr-alert-error">{errorMsg}</div>}

      <div className="adm-attr-panel">
        <div className="adm-attr-toolbar">
          <div className="adm-attr-search-box">
            <Icon name="search" className="adm-attr-search-icon" />
            <input
              type="text"
              placeholder="Tìm theo mã (#ID) hoặc tên danh mục..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
            />
            {searchTerm && (
              <button
                type="button"
                className="adm-attr-search-clear"
                onClick={() => {
                  setSearchTerm('')
                  setCurrentPage(1)
                }}
              >
                ×
              </button>
            )}
          </div>

          <div className="adm-attr-filters">
            <select
              value={usageFilter}
              onChange={(e) => {
                setUsageFilter(e.target.value)
                setCurrentPage(1)
              }}
            >
              <option value="ALL">Tất cả trạng thái ({danhMucs.length})</option>
              <option value="HAS_PRODUCTS">Có sản phẩm ({categoriesWithProducts})</option>
              <option value="EMPTY">Chưa có sản phẩm ({emptyCategories})</option>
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
              <option value="products-desc">Nhiều sản phẩm nhất</option>
            </select>

            {hasActiveFilter && (
              <button type="button" className="adm-attr-btn-reset" onClick={handleResetFilters}>
                XÓA LỌC
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="adm-attr-empty">Đang tải danh sách danh mục...</div>
        ) : filteredList.length === 0 ? (
          <div className="adm-attr-empty">
            <p>Không tìm thấy danh mục nào phù hợp.</p>
            {hasActiveFilter && (
              <button type="button" className="adm-attr-btn-reset" onClick={handleResetFilters}>
                XEM TẤT CẢ DANH MỤC
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="adm-attr-table-wrap">
              <table className="adm-attr-table">
                <thead>
                  <tr>
                    <th style={{ width: '110px' }}>MÃ</th>
                    <th>TÊN DANH MỤC</th>
                    <th style={{ width: '180px' }}>SỐ SẢN PHẨM</th>
                    <th style={{ width: '240px' }}>TRẠNG THÁI SẢN PHẨM</th>
                    <th style={{ width: '170px', textAlign: 'right' }}>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((dm) => {
                    const stats = categoryStatsMap.get(Number(dm.maDanhMuc)) || {
                      total: 0,
                      active: 0,
                      inactive: 0,
                    }
                    return (
                      <tr key={dm.maDanhMuc}>
                        <td className="adm-attr-td-id">#{dm.maDanhMuc}</td>
                        <td className="adm-attr-td-name">{dm.tenDanhMuc}</td>
                        <td>
                          <span
                            className={`adm-attr-count-badge ${
                              stats.total > 0 ? 'has-data' : 'is-empty'
                            }`}
                          >
                            {stats.total} sản phẩm
                          </span>
                        </td>
                        <td>
                          {stats.total > 0 ? (
                            <div className="adm-attr-status-pills">
                              <span className="adm-attr-pill-active">
                                {stats.active} đang bán
                              </span>
                              {stats.inactive > 0 && (
                                <span className="adm-attr-pill-inactive">
                                  {stats.inactive} ngừng bán
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="adm-attr-text-muted">Chưa có sản phẩm</span>
                          )}
                        </td>
                        <td className="adm-attr-td-actions">
                          <button
                            type="button"
                            className="adm-attr-btn-edit"
                            onClick={() => handleOpenEdit(dm)}
                          >
                            SỬA
                          </button>
                          <button
                            type="button"
                            className="adm-attr-btn-delete"
                            onClick={() => handleRequestDelete(dm)}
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

            <div className="adm-attr-pagination">
              <div className="adm-attr-page-info">
                Hiển thị{' '}
                <strong>
                  {(currentPage - 1) * itemsPerPage + 1} -{' '}
                  {Math.min(currentPage * itemsPerPage, filteredList.length)}
                </strong>{' '}
                trên tổng số <strong>{filteredList.length}</strong> danh mục
              </div>

              <div className="adm-attr-page-controls">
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
                <span className="adm-attr-page-num">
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

export default AdminDanhMucPage
