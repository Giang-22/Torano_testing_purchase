import { useEffect, useState, useMemo, useRef } from 'react'
import { danhMucApi } from '../danhmuc/danhMucApi'
import { mauApi } from '../mau/mauApi'
import { kichThuocApi } from '../kichthuoc/kichThuocApi'
import { sanPhamApi } from './sanPhamApi'
import ConfirmModal from '../../components/ConfirmModal'
import ToastNotification from '../../components/ToastNotification'
import VariantMatrixSection from './components/VariantMatrixSection'
import SavedProductList from './components/SavedProductList'
import EditProductModal from './components/EditProductModal'
import EditVariantModal from './components/EditVariantModal'
import AddVariantModal from './components/AddVariantModal'
import ProductDetailModal from './components/ProductDetailModal'
import ExcelPreviewModal from './components/ExcelPreviewModal'
import { parseProductExcelFile } from './utils/excelParser'
import './SanPhamPage.css'

function SanPhamPage() {
  const [danhMucs, setDanhMucs] = useState([])
  const [maus, setMaus] = useState([])
  const [kichThuocs, setKichThuocs] = useState([])
  const [sanPhams, setSanPhams] = useState([])
  const [chiTietSanPhams, setChiTietSanPhams] = useState([])

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [tenSanPham, setTenSanPham] = useState('')
  const [thuongHieu, setThuongHieu] = useState('TORANO')
  const [maDanhMuc, setMaDanhMuc] = useState('')
  const [tinhTrang, setTinhTrang] = useState('DANG_BAN')
  const [moTa, setMoTa] = useState('')
  const [hinhAnhUrls, setHinhAnhUrls] = useState([])
  const [manualImageUrl, setManualImageUrl] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)

  const [selectedMauIds, setSelectedMauIds] = useState([])
  const [selectedKichThuocIds, setSelectedKichThuocIds] = useState([])
  const [variantMap, setVariantMap] = useState({})
  const [bulkSoLuong, setBulkSoLuong] = useState('50')
  const [bulkDonGia, setBulkDonGia] = useState('350000')

  const [editingProduct, setEditingProduct] = useState(null)
  const [editingVariant, setEditingVariant] = useState(null)
  const [editingVariantProduct, setEditingVariantProduct] = useState(null)
  const [addingVariantProduct, setAddingVariantProduct] = useState(null)
  const [viewingProduct, setViewingProduct] = useState(null)

  const viewingVariants = useMemo(() => {
    if (!viewingProduct) return []
    return chiTietSanPhams.filter((ct) => ct.maSanPham === viewingProduct.maSanPham)
  }, [viewingProduct, chiTietSanPhams])

  const editingProductVariants = useMemo(() => {
    if (!editingProduct) return []
    return chiTietSanPhams.filter((ct) => ct.maSanPham === editingProduct.maSanPham)
  }, [editingProduct, chiTietSanPhams])

  const [loading, setLoading] = useState(false)
  const [importingExcel, setImportingExcel] = useState(false)
  const [parsingExcel, setParsingExcel] = useState(false)
  const [pendingExcelFile, setPendingExcelFile] = useState(null)
  const [excelPreviewData, setExcelPreviewData] = useState(null)
  const excelInputRef = useRef(null)
  const [modalLoading, setModalLoading] = useState(false)
  const [modalActionLoading, setModalActionLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [toast, setToast] = useState(null)
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    variant: 'default',
    badgeText: '',
    title: '',
    message: '',
    subMessage: '',
    confirmLabel: 'XÁC NHẬN',
    onConfirm: null,
  })

  const notify = (type, title, message) => {
    if (type === 'error') {
      setErrorMsg(message)
      setSuccessMsg('')
    } else {
      setSuccessMsg(message)
      setErrorMsg('')
    }
    setToast({ type, title, message })
  }

  const closeConfirmModal = () => {
    if (modalLoading) return
    setConfirmState((prev) => ({ ...prev, isOpen: false, onConfirm: null }))
  }

  const fetchAllData = async () => {
    try {
      const [dmRes, mauRes, ktRes, spRes] = await Promise.all([
        danhMucApi.getAll(),
        mauApi.getAll(),
        kichThuocApi.getAll(),
        sanPhamApi.getAll(),
      ])
      const dmList = dmRes.data || []
      setDanhMucs(dmList)
      if (dmList.length > 0 && !maDanhMuc) {
        setMaDanhMuc(String(dmList[0].maDanhMuc))
      }
      setMaus(mauRes.data || [])
      setKichThuocs(ktRes.data || [])
      setSanPhams(spRes.data || [])
    } catch (err) {
      notify(
        'error',
        'LỖI KẾT NỐI DỮ LIỆU',
        err.message || 'Không thể tải danh mục và sản phẩm từ máy chủ Backend'
      )
    }

    try {
      const ctRes = await sanPhamApi.getAllChiTiet()
      setChiTietSanPhams(ctRes.data || [])
    } catch (err) {
      notify(
        'warning',
        'CẢNH BÁO',
        'Đang nạp biến thể sản phẩm...'
      )
    }
  }

  useEffect(() => {
    fetchAllData()
  }, [])

  const isAnyModalOpen = Boolean(
    viewingProduct ||
      excelPreviewData ||
      editingProduct ||
      editingVariant ||
      addingVariantProduct ||
      confirmState.isOpen
  )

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

  useEffect(() => {
    setVariantMap((prev) => {
      const next = {}
      selectedMauIds.forEach((maMau) => {
        selectedKichThuocIds.forEach((maKichThuoc) => {
          const key = `${maMau}-${maKichThuoc}`
          if (prev[key]) {
            next[key] = prev[key]
          } else {
            next[key] = {
              maMau,
              maKichThuoc,
              enabled: true,
              soLuongTon: bulkSoLuong || '50',
              donGia: bulkDonGia || '350000',
            }
          }
        })
      })
      return next
    })
  }, [selectedMauIds, selectedKichThuocIds])

  const toggleMau = (id) => {
    setSelectedMauIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleKichThuoc = (id) => {
    setSelectedKichThuocIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const updateVariantField = (key, field, val) => {
    setVariantMap((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: val,
      },
    }))
  }

  const handleApplyBulk = () => {
    if (!bulkSoLuong && !bulkDonGia) return
    setVariantMap((prev) => {
      const updated = { ...prev }
      Object.keys(updated).forEach((k) => {
        if (updated[k].enabled) {
          updated[k] = {
            ...updated[k],
            soLuongTon: bulkSoLuong,
            donGia: bulkDonGia,
          }
        }
      })
      return updated
    })
  }

  const handleSetAllVariantsEnabled = (enabled) => {
    setVariantMap((prev) => {
      const updated = { ...prev }
      Object.keys(updated).forEach((k) => {
        if (updated[k]) {
          updated[k] = { ...updated[k], enabled }
        }
      })
      return updated
    })
  }

  const handleUploadFiles = async (e) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setUploadingImage(true)
    try {
      const res = await sanPhamApi.uploadImages(files)
      const uploaded = res.data || []
      setHinhAnhUrls((prev) => [...prev, ...uploaded])
      notify(
        'success',
        'TẢI ẢNH THÀNH CÔNG',
        `Đã tải lên thành công ${uploaded.length} hình ảnh sản phẩm`
      )
    } catch (err) {
      notify(
        'error',
        'LỖI TẢI ẢNH',
        err.message || 'Không thể tải ảnh lên máy chủ'
      )
    } finally {
      setUploadingImage(false)
      e.target.value = ''
    }
  }

  const handleAddManualUrl = () => {
    if (!manualImageUrl.trim()) return
    setHinhAnhUrls((prev) => [...prev, manualImageUrl.trim()])
    setManualImageUrl('')
  }

  const handleRemoveImage = (index) => {
    setHinhAnhUrls((prev) => prev.filter((_, idx) => idx !== index))
  }

  const generatedKeys = []
  selectedMauIds.forEach((maMau) => {
    selectedKichThuocIds.forEach((maKichThuoc) => {
      generatedKeys.push(`${maMau}-${maKichThuoc}`)
    })
  })

  const enabledVariants = generatedKeys
    .map((key) => variantMap[key])
    .filter((item) => item && item.enabled)

  const handleCreateProductAndVariants = async (e) => {
    e.preventDefault()

    if (!tenSanPham.trim()) {
      notify('error', 'THIẾU THÔNG TIN', 'Vui lòng nhập tên sản phẩm')
      return
    }
    if (!maDanhMuc) {
      notify('error', 'THIẾU THÔNG TIN', 'Vui lòng chọn danh mục sản phẩm')
      return
    }
    if (enabledVariants.length === 0) {
      notify(
        'error',
        'CHƯA CHỌN BIẾN THỂ',
        'Vui lòng tích chọn ít nhất 1 biến thể (Màu sắc + Kích thước) để bán'
      )
      return
    }

    for (const v of enabledVariants) {
      if (Number(v.soLuongTon) < 0 || isNaN(Number(v.soLuongTon))) {
        notify('error', 'DỮ LIỆU KHÔNG HỢP LỆ', 'Số lượng tồn của biến thể phải >= 0')
        return
      }
      if (Number(v.donGia) < 1000 || isNaN(Number(v.donGia))) {
        notify(
          'error',
          'DỮ LIỆU KHÔNG HỢP LỆ',
          'Đơn giá của biến thể phải từ 1.000đ trở lên'
        )
        return
      }
    }

    setLoading(true)
    try {
      const spRes = await sanPhamApi.create({
        tenSanPham: tenSanPham.trim(),
        thuongHieu: thuongHieu.trim(),
        moTa: moTa.trim(),
        tinhTrang,
        maDanhMuc: Number(maDanhMuc),
        hinhAnh: hinhAnhUrls,
      })

      const createdSanPham = spRes.data
      const createdSpId = createdSanPham.maSanPham

      const variantPromises = enabledVariants.map((v) =>
        sanPhamApi.createChiTiet({
          maSanPham: createdSpId,
          maMau: Number(v.maMau),
          maKichThuoc: Number(v.maKichThuoc),
          soLuongTon: Number(v.soLuongTon),
          donGia: Number(v.donGia),
          tinhTrang: tinhTrang || 'DANG_BAN',
        })
      )

      await Promise.all(variantPromises)

      notify(
        'success',
        'TẠO SẢN PHẨM THÀNH CÔNG',
        `Đã tạo xong sản phẩm "${tenSanPham}" với ${enabledVariants.length} biến thể.`
      )

      setTenSanPham('')
      setMoTa('')
      setHinhAnhUrls([])
      setManualImageUrl('')
      setSelectedMauIds([])
      setSelectedKichThuocIds([])
      setVariantMap({})
      setShowCreateForm(false)

      await fetchAllData()
    } catch (err) {
      notify('error', 'LỖI TẠO SẢN PHẨM', err.message || 'Không thể tạo sản phẩm và biến thể')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenEditProduct = (sp) => {
    setEditingProduct(sp)
  }

  const handleCloseEditProduct = () => {
    if (modalActionLoading) return
    setEditingProduct(null)
  }

  const handleSaveEditProduct = async (maSanPham, payload, variantUpdates = []) => {
    setModalActionLoading(true)
    try {
      await sanPhamApi.update(maSanPham, payload)

      if (Array.isArray(variantUpdates) && variantUpdates.length > 0) {
        const variantTasks = variantUpdates.map((v) => {
          if (v.isNew) {
            return sanPhamApi.createChiTiet({
              maSanPham,
              maMau: v.maMau,
              maKichThuoc: v.maKichThuoc,
              soLuongTon: v.soLuongTon,
              donGia: v.donGia,
              tinhTrang: v.tinhTrang || 'DANG_BAN',
            })
          }
          return sanPhamApi.updateChiTiet(v.id, {
            maSanPham,
            maMau: v.maMau,
            maKichThuoc: v.maKichThuoc,
            soLuongTon: v.soLuongTon,
            donGia: v.donGia,
            tinhTrang: v.tinhTrang,
          })
        })
        await Promise.all(variantTasks)
      }

      notify(
        'success',
        'CẬP NHẬT SẢN PHẨM THÀNH CÔNG',
        'Cập nhật sản phẩm thành công'
      )
      setEditingProduct(null)
      await fetchAllData()
    } catch (err) {
      notify('error', 'LỖI CẬP NHẬT SẢN PHẨM', err.message || 'Không thể cập nhật sản phẩm')
    } finally {
      setModalActionLoading(false)
    }
  }

  const handleOpenEditVariant = (variant, parentProduct) => {
    setEditingVariant(variant)
    setEditingVariantProduct(parentProduct)
  }

  const handleCloseEditVariant = () => {
    if (modalActionLoading) return
    setEditingVariant(null)
    setEditingVariantProduct(null)
  }

  const handleSaveEditVariant = async (variantId, payload) => {
    setModalActionLoading(true)
    try {
      await sanPhamApi.updateChiTiet(variantId, payload)
      notify(
        'success',
        'CẬP NHẬT THÀNH CÔNG',
        `Đã lưu thay đổi cho biến thể #${variantId}.`
      )
      setEditingVariant(null)
      setEditingVariantProduct(null)
      await fetchAllData()
    } catch (err) {
      notify('error', 'LỖI CẬP NHẬT BIẾN THỂ', err.message || 'Không thể cập nhật biến thể')
    } finally {
      setModalActionLoading(false)
    }
  }

  const handleOpenAddVariant = (product) => {
    setAddingVariantProduct(product)
  }

  const handleCloseAddVariant = () => {
    if (modalActionLoading) return
    setAddingVariantProduct(null)
  }

  const handleSaveAddVariant = async (payload) => {
    setModalActionLoading(true)
    try {
      await sanPhamApi.createChiTiet(payload)
      notify(
        'success',
        'THÊM BIẾN THỂ THÀNH CÔNG',
        `Đã bổ sung biến thể mới cho sản phẩm "${addingVariantProduct?.tenSanPham}".`
      )
      setAddingVariantProduct(null)
      await fetchAllData()
    } catch (err) {
      notify('error', 'LỖI THÊM BIẾN THỂ', err.message || 'Không thể tạo biến thể mới')
    } finally {
      setModalActionLoading(false)
    }
  }

  const requestStopSanPham = (sp) => {
    setConfirmState({
      isOpen: true,
      variant: 'danger',
      badgeText: 'NGỪNG KINH DOANH',
      title: 'XÁC NHẬN NGỪNG KINH DOANH SẢN PHẨM',
      message: `Bạn có chắc chắn muốn ngừng kinh doanh sản phẩm "${sp.tenSanPham}" (#${sp.maSanPham}) không?`,
      subMessage: '',
      confirmLabel: 'XÁC NHẬN NGỪNG BÁN',
      onConfirm: async () => {
        setModalLoading(true)
        try {
          await sanPhamApi.delete(sp.maSanPham)
          await fetchAllData()
          notify(
            'warning',
            'ĐÃ NGỪNG KINH DOANH SẢN PHẨM',
            `Sản phẩm "${sp.tenSanPham}" (#${sp.maSanPham}) đã chuyển sang trạng thái Ngừng kinh doanh.`
          )
          setConfirmState((prev) => ({ ...prev, isOpen: false }))
        } catch (err) {
          notify('error', 'KHÔNG THỂ NGỪNG KINH DOANH', err.message)
        } finally {
          setModalLoading(false)
        }
      },
    })
  }

  const requestRestoreSanPham = (sp) => {
    setConfirmState({
      isOpen: true,
      variant: 'restore',
      badgeText: 'KHÔI PHỤC KINH DOANH',
      title: 'MỞ BÁN LẠI SẢN PHẨM',
      message: `Bạn muốn mở bán lại sản phẩm "${sp.tenSanPham}" (#${sp.maSanPham}) trên hệ thống?`,
      subMessage:
        'Trạng thái sản phẩm sẽ được chuyển ngay lập tức về "Đang bán".',
      confirmLabel: 'MỞ BÁN LẠI NGAY',
      onConfirm: async () => {
        setModalLoading(true)
        try {
          await sanPhamApi.restore(sp.maSanPham)
          await fetchAllData()
          notify(
            'success',
            'ĐÃ MỞ BÁN LẠI SẢN PHẨM',
            `Sản phẩm "${sp.tenSanPham}" (#${sp.maSanPham}) đã hoạt động trở lại (Đang bán).`
          )
          setConfirmState((prev) => ({ ...prev, isOpen: false }))
        } catch (err) {
          notify('error', 'KHÔNG THỂ MỞ BÁN LẠI', err.message)
        } finally {
          setModalLoading(false)
        }
      },
    })
  }

  const requestSoftDeleteVariant = (ct, tenSanPhamParent) => {
    setConfirmState({
      isOpen: true,
      variant: 'warning',
      badgeText: 'NGỪNG BÁN BIẾN THỂ',
      title: 'XÁC NHẬN NGỪNG KINH DOANH BIẾN THỂ',
      message: `Chuyển biến thể Màu ${ct.tenMau} — Size ${ct.tenKichThuoc} của sản phẩm "${tenSanPhamParent}" sang trạng thái Ngừng kinh doanh?`,
      subMessage: `Mã biến thể: #${ct.id} | Tồn kho: ${ct.soLuongTon} | Đơn giá: ${Number(
        ct.donGia
      ).toLocaleString('vi-VN')} ₫. Bạn vẫn có thể Mở bán lại sau này.`,
      confirmLabel: 'NGỪNG KINH DOANH',
      onConfirm: async () => {
        setModalLoading(true)
        try {
          await sanPhamApi.deleteChiTiet(ct.id)
          await fetchAllData()
          notify(
            'warning',
            'ĐÃ NGỪNG BÁN BIẾN THỂ',
            `Biến thể #${ct.id} (${ct.tenMau} - Size ${ct.tenKichThuoc}) đã chuyển sang Ngừng kinh doanh.`
          )
          setConfirmState((prev) => ({ ...prev, isOpen: false }))
        } catch (err) {
          notify('error', 'LỖI NGỪNG BÁN BIẾN THỂ', err.message)
        } finally {
          setModalLoading(false)
        }
      },
    })
  }

  const requestRestoreVariant = (ct, tenSanPhamParent) => {
    setConfirmState({
      isOpen: true,
      variant: 'restore',
      badgeText: 'MỞ BÁN LẠI BIẾN THỂ',
      title: 'XÁC NHẬN MỞ BÁN LẠI BIẾN THỂ',
      message: `Khôi phục biến thể Màu ${ct.tenMau} — Size ${ct.tenKichThuoc} của sản phẩm "${tenSanPhamParent}" về trạng thái Đang bán?`,
      subMessage: `Mã biến thể: #${ct.id} | Tồn kho hiện tại: ${ct.soLuongTon} | Đơn giá: ${Number(
        ct.donGia
      ).toLocaleString('vi-VN')} ₫.`,
      confirmLabel: 'MỞ BÁN LẠI',
      onConfirm: async () => {
        setModalLoading(true)
        try {
          await sanPhamApi.restoreChiTiet(ct.id)
          await fetchAllData()
          notify(
            'success',
            'ĐÃ MỞ BÁN LẠI BIẾN THỂ',
            `Biến thể #${ct.id} (${ct.tenMau} - Size ${ct.tenKichThuoc}) đã chuyển về trạng thái Đang bán.`
          )
          setConfirmState((prev) => ({ ...prev, isOpen: false }))
        } catch (err) {
          notify('error', 'LỖI MỞ BÁN LẠI BIẾN THỂ', err.message)
        } finally {
          setModalLoading(false)
        }
      },
    })
  }

  const handleSelectExcelFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setParsingExcel(true)
    try {
      const preview = await parseProductExcelFile(file, {
        existingProducts: sanPhams,
        existingCategories: danhMucs,
        existingMaus: maus,
        existingKichThuocs: kichThuocs,
      })
      setPendingExcelFile(file)
      setExcelPreviewData(preview)
    } catch (err) {
      notify(
        'error',
        'KHÔNG THỂ ĐỌC FILE EXCEL',
        err.message || 'File Excel không hợp lệ hoặc không đúng cấu trúc mẫu'
      )
    } finally {
      setParsingExcel(false)
      e.target.value = ''
    }
  }

  const handleCloseExcelPreview = () => {
    if (importingExcel) return
    setPendingExcelFile(null)
    setExcelPreviewData(null)
  }

  const handleChooseAnotherExcelFile = () => {
    if (importingExcel) return
    setPendingExcelFile(null)
    setExcelPreviewData(null)
    excelInputRef.current?.click()
  }

  const handleConfirmImportExcel = async () => {
    if (!pendingExcelFile) return
    setImportingExcel(true)
    try {
      const res = await sanPhamApi.importExcel(pendingExcelFile)
      const importedCount = res.data?.length || excelPreviewData?.totalProducts || 0
      notify(
        'success',
        'IMPORT EXCEL THÀNH CÔNG',
        `Đã nhập thành công ${importedCount} sản phẩm cùng các biến thể từ file "${pendingExcelFile.name}"!`
      )
      setPendingExcelFile(null)
      setExcelPreviewData(null)
      await fetchAllData()
    } catch (err) {
      notify(
        'error',
        'LỖI IMPORT EXCEL',
        err.message || 'Không thể nhập dữ liệu từ file Excel vào hệ thống'
      )
    } finally {
      setImportingExcel(false)
    }
  }

  const getMauName = (maMau) =>
    maus.find((m) => m.maMau === Number(maMau))?.tenMau || `Màu #${maMau}`

  const getKichThuocName = (maKichThuoc) =>
    kichThuocs.find((k) => k.maKichThuoc === Number(maKichThuoc))?.tenKichThuoc ||
    `Size #${maKichThuoc}`

  return (
    <div className="sp-container">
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
        onCancel={closeConfirmModal}
      />

      <EditProductModal
        isOpen={Boolean(editingProduct)}
        product={editingProduct}
        variants={editingProductVariants}
        danhMucs={danhMucs}
        maus={maus}
        kichThuocs={kichThuocs}
        onClose={handleCloseEditProduct}
        onSave={handleSaveEditProduct}
        onEditVariant={handleOpenEditVariant}
        loading={modalActionLoading}
      />

      <EditVariantModal
        isOpen={Boolean(editingVariant)}
        variant={editingVariant}
        productName={editingVariantProduct?.tenSanPham}
        maus={maus}
        kichThuocs={kichThuocs}
        onClose={handleCloseEditVariant}
        onSave={handleSaveEditVariant}
        loading={modalActionLoading}
      />

      <AddVariantModal
        isOpen={Boolean(addingVariantProduct)}
        product={addingVariantProduct}
        maus={maus}
        kichThuocs={kichThuocs}
        onClose={handleCloseAddVariant}
        onSave={handleSaveAddVariant}
        loading={modalActionLoading}
      />

      <ProductDetailModal
        isOpen={Boolean(viewingProduct)}
        product={viewingProduct}
        variants={viewingVariants}
        onClose={() => setViewingProduct(null)}
        onEditProduct={(p) => {
          setViewingProduct(null)
          handleOpenEditProduct(p)
        }}
        onAddVariant={(p) => {
          setViewingProduct(null)
          handleOpenAddVariant(p)
        }}
        onEditVariant={(v, p) => {
          setViewingProduct(null)
          handleOpenEditVariant(v, p)
        }}
      />

      <ExcelPreviewModal
        isOpen={Boolean(excelPreviewData)}
        previewData={excelPreviewData}
        loading={importingExcel}
        onClose={handleCloseExcelPreview}
        onConfirmImport={handleConfirmImportExcel}
        onChooseAnotherFile={handleChooseAnotherExcelFile}
      />

      <div className="sp-header">
        <div>
          <h1>Quản lý sản phẩm</h1>
        </div>
        <div className="sp-header-actions">
          <button
            type="button"
            className={`btn-toggle-create-form ${showCreateForm ? 'active' : ''}`}
            onClick={() => setShowCreateForm((prev) => !prev)}
          >
            {showCreateForm ? 'THU GỌN FORM TẠO MỚI' : '+ TẠO SẢN PHẨM MỚI'}
          </button>
          <label className="btn-excel-label">
            {parsingExcel
              ? 'ĐANG ĐỌC FILE...'
              : importingExcel
                ? 'ĐANG NHẬP TỪ FILE...'
                : 'NHẬP TỪ FILE'}
            <input
              ref={excelInputRef}
              type="file"
              accept=".xlsx"
              onChange={handleSelectExcelFile}
              disabled={importingExcel || parsingExcel}
              style={{ display: 'none' }}
            />
          </label>
          <button type="button" className="btn-refresh" onClick={fetchAllData}>
            LÀM MỚI
          </button>
        </div>
      </div>

      {errorMsg && <div className="sp-alert sp-alert-error">{errorMsg}</div>}
      {successMsg && <div className="sp-alert sp-alert-success">{successMsg}</div>}

      {showCreateForm && (
        <div className="sp-create-accordion-wrapper">
          <form className="sp-main-form" onSubmit={handleCreateProductAndVariants}>
            <div className="sp-form-grid">
              <div className="sp-panel">
                <div className="sp-panel-head">
                  <h2>THÔNG TIN SẢN PHẨM CHUNG</h2>
                </div>

                <div className="sp-field">
                  <label>TÊN SẢN PHẨM *</label>
                  <input
                    type="text"
                    placeholder="VD: ÁO SƠ MI BAMBOO DÀI TAY TORANO"
                    value={tenSanPham}
                    onChange={(e) => setTenSanPham(e.target.value)}
                    required
                  />
                </div>

                <div className="sp-row-2">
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

                  <div className="sp-field">
                    <label>THƯƠNG HIỆU</label>
                    <input
                      type="text"
                      value={thuongHieu}
                      onChange={(e) => setThuongHieu(e.target.value)}
                    />
                  </div>
                </div>

                <div className="sp-field">
                  <label>TÌNH TRẠNG KINH DOANH</label>
                  <select value={tinhTrang} onChange={(e) => setTinhTrang(e.target.value)}>
                    <option value="DANG_BAN">Đang bán</option>
                    <option value="NGUNG_KINH_DOANH">Ngừng kinh doanh</option>
                  </select>
                </div>

                <div className="sp-field">
                  <label>MÔ TẢ SẢN PHẨM</label>
                  <textarea
                    rows={3}
                    placeholder="Chất liệu, phom dáng, hướng dẫn bảo quản..."
                    value={moTa}
                    onChange={(e) => setMoTa(e.target.value)}
                  />
                </div>

                <div className="sp-field">
                  <label>HÌNH ẢNH SẢN PHẨM</label>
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
                      placeholder="Hoặc dán trực tiếp URL hình ảnh..."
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
                          <img src={url} alt={`preview-${idx}`} />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            title="Xóa ảnh"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <VariantMatrixSection
                maus={maus}
                kichThuocs={kichThuocs}
                selectedMauIds={selectedMauIds}
                selectedKichThuocIds={selectedKichThuocIds}
                onToggleMau={toggleMau}
                onToggleKichThuoc={toggleKichThuoc}
                onSelectMaus={setSelectedMauIds}
                onSelectKichThuocs={setSelectedKichThuocIds}
                generatedKeys={generatedKeys}
                enabledVariants={enabledVariants}
                variantMap={variantMap}
                onUpdateVariantField={updateVariantField}
                onSetAllVariantsEnabled={handleSetAllVariantsEnabled}
                bulkSoLuong={bulkSoLuong}
                setBulkSoLuong={setBulkSoLuong}
                bulkDonGia={bulkDonGia}
                setBulkDonGia={setBulkDonGia}
                onApplyBulk={handleApplyBulk}
                getMauName={getMauName}
                getKichThuocName={getKichThuocName}
                loading={loading}
              />
            </div>
          </form>
        </div>
      )}

      <SavedProductList
        sanPhams={sanPhams}
        chiTietSanPhams={chiTietSanPhams}
        danhMucs={danhMucs}
        onViewProduct={setViewingProduct}
        onEditProduct={handleOpenEditProduct}
        onRequestStopSanPham={requestStopSanPham}
        onRequestRestoreSanPham={requestRestoreSanPham}
        onEditVariant={handleOpenEditVariant}
        onAddVariant={handleOpenAddVariant}
        onRequestSoftDeleteVariant={requestSoftDeleteVariant}
        onRequestRestoreVariant={requestRestoreVariant}
      />
    </div>
  )
}

export default SanPhamPage
