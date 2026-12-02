import { useEffect, useState } from 'react'
import ClientLink from '../../components/ClientLink'
import { loadVietnamProvinces, resolveMergedProvinceAlias } from '../../data/vietnamAdministrativeData'
import { donHangApi } from './donHangApi'
import { gioHangApi } from '../giohang/gioHangApi'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { PENDING_VOUCHER_KEY } from '../../data/mockGiamGia'
import './ThongTinGiaoHangPage.css'

export default function ThongTinGiaoHangPage() {
  const { showToast } = useToast()
  const { user: authUser, isAuthenticated } = useAuth()
  const [checkoutData, setCheckoutData] = useState(null)
  const [shippingMethods, setShippingMethods] = useState([])
  const [paymentMethods, setPaymentMethods] = useState([])
  const [vouchers, setVouchers] = useState([])
  const [provinces, setProvinces] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [selectedProvince, setSelectedProvince] = useState('Thành phố Hà Nội')
  const [selectedDistrict, setSelectedDistrict] = useState('')
  const [selectedWard, setSelectedWard] = useState('')
  const [streetAddress, setStreetAddress] = useState('')
  const [orderNote, setOrderNote] = useState('')

  const [selectedShippingId, setSelectedShippingId] = useState(1)
  const [selectedPaymentId, setSelectedPaymentId] = useState(1)
  const [voucherInput, setVoucherInput] = useState(() => localStorage.getItem(PENDING_VOUCHER_KEY) || '')
  const [appliedVoucher, setAppliedVoucher] = useState(null)
  const [isInvoiceRequired, setIsInvoiceRequired] = useState(false)
  const [companyName, setCompanyName] = useState('')
  const [taxCode, setTaxCode] = useState('')
  const [companyAddress, setCompanyAddress] = useState('')

  const [showVnPayModal, setShowVnPayModal] = useState(false)
  const [pendingOrderPayload, setPendingOrderPayload] = useState(null)
  const [generatedOrderCode, setGeneratedOrderCode] = useState('')

  const [touched, setTouched] = useState({})
  const [addressRecommendations, setAddressRecommendations] = useState([])
  const [recommendationIndex, setRecommendationIndex] = useState(0)
  const [showRecommendations, setShowRecommendations] = useState(false)
  const [loadingRecommendations, setLoadingRecommendations] = useState(false)

  const handleNextRecommendation = (e) => {
    if (e) e.stopPropagation()
    if (!addressRecommendations.length) return
    setRecommendationIndex((prev) => (prev + 1) % addressRecommendations.length)
  }

  const handlePrevRecommendation = (e) => {
    if (e) e.stopPropagation()
    if (!addressRecommendations.length) return
    setRecommendationIndex((prev) => (prev - 1 + addressRecommendations.length) % addressRecommendations.length)
  }

  useEffect(() => {
    const rawOrder = sessionStorage.getItem('torano_checkout_order')
    if (rawOrder) {
      try {
        setCheckoutData(JSON.parse(rawOrder))
      } catch {
        setCheckoutData(null)
      }
    }

    let user = authUser
    if (!user) {
      try {
        const stored = localStorage.getItem('torano-auth') || localStorage.getItem('torano_user')
        if (stored) {
          const parsed = JSON.parse(stored)
          user = parsed.user || parsed
        }
      } catch {}
    }
    if (user) {
      if (user.hoTen || user.tenKhachHang) setFullName(user.hoTen || user.tenKhachHang)
      if (user.soDienThoai) setPhone(user.soDienThoai)
      if (user.email) setEmail(user.email)
    }

    let isMounted = true

    const initData = async () => {
      const provPromise = loadVietnamProvinces()
        .then((provList) => {
          if (isMounted && Array.isArray(provList)) {
            setProvinces(provList)
          }
        })
        .catch(() => {})

      try {
        const [shipRes, payRes, discRes] = await Promise.all([
          donHangApi.getShippingMethods(),
          donHangApi.getPaymentMethods(),
          donHangApi.getDiscounts()
        ])
        if (!isMounted) return
        if (shipRes?.data) setShippingMethods(shipRes.data)
        if (payRes?.data) setPaymentMethods(payRes.data)
        if (discRes?.data) setVouchers(discRes.data)

        const resolvedMaTaiKhoan = user?.maTaiKhoan || user?.id || null
        if (resolvedMaTaiKhoan) {
          try {
            const recRes = await donHangApi.getAddressRecommendations(resolvedMaTaiKhoan)
            if (isMounted && recRes?.data && Array.isArray(recRes.data)) {
              setAddressRecommendations(recRes.data)
            }
          } catch {}
        }
      } catch {
        if (isMounted) {
          setShippingMethods([
            { maPhuongThucVanChuyen: 1, tenPhuongThucVanChuyen: 'Giao hàng - Tiêu chuẩn', phiVanChuyen: 15000 },
            { maPhuongThucVanChuyen: 2, tenPhuongThucVanChuyen: 'Giao hàng - Hỏa tốc', phiVanChuyen: 35000 }
          ])
          setPaymentMethods([
            { maPhuongThucThanhToan: 1, tenPhuongThucThanhToan: 'Thanh toán khi nhận hàng (COD)' },
            { maPhuongThucThanhToan: 2, tenPhuongThucThanhToan: 'Thanh toán thẻ VNPAY (ATM, VISA, MasterCard)' }
          ])
        }
      } finally {
        await provPromise
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    initData()

    return () => {
      isMounted = false
    }
  }, [])

  const currentProvinceData = provinces.find((p) => p.name === selectedProvince)
  const districtList = currentProvinceData?.districts || []
  const currentDistrictData = districtList.find((d) => d.name === selectedDistrict)
  const wardList = currentDistrictData?.wards || []

  const handleProvinceChange = (provinceName) => {
    setSelectedProvince(provinceName)
    setSelectedDistrict('')
    setSelectedWard('')
  }

  const handleDistrictChange = (districtName) => {
    setSelectedDistrict(districtName)
    setSelectedWard('')
  }

  const handleToggleRecommendations = async () => {
    if (showRecommendations) {
      setShowRecommendations(false)
      return
    }

    let resolvedUser = authUser
    if (!resolvedUser) {
      try {
        const stored = localStorage.getItem('torano-auth') || localStorage.getItem('torano_user')
        if (stored) {
          const parsed = JSON.parse(stored)
          resolvedUser = parsed.user || parsed
        }
      } catch {}
    }
    const resolvedMaTaiKhoan = resolvedUser?.maTaiKhoan || resolvedUser?.id || null

    if (addressRecommendations.length === 0 && resolvedMaTaiKhoan && !loadingRecommendations) {
      setLoadingRecommendations(true)
      try {
        const recRes = await donHangApi.getAddressRecommendations(resolvedMaTaiKhoan)
        if (recRes?.data && Array.isArray(recRes.data) && recRes.data.length > 0) {
          setAddressRecommendations(recRes.data)
          setShowRecommendations(true)
          return
        }
      } catch {
      } finally {
        setLoadingRecommendations(false)
      }
    }

    if (addressRecommendations.length > 0) {
      setShowRecommendations(true)
    }
  }

  const handleSelectRecommendation = (rec) => {
    if (!rec) return

    if (rec.tenKhachHang) setFullName(rec.tenKhachHang)
    if (rec.soDienThoai) setPhone(rec.soDienThoai)
    if (rec.email) setEmail(rec.email)

    const normalizeAdminName = (str) => {
      if (!str) return ''
      return str
        .toLowerCase()
        .trim()
        .replace(/^(thành phố|tỉnh|tp\.|tp)\s*/i, '')
        .replace(/^(quận|huyện|thị xã|tx\.|q\.|h\.)\s*/i, '')
        .replace(/^(phường|xã|thị trấn|p\.|x\.|tt\.)\s*/i, '')
        .trim()
    }

    const rawProv = (rec.tinhThanh || '').trim()
    const cleanProv = normalizeAdminName(rawProv)
    const legacyMergedProv = resolveMergedProvinceAlias(cleanProv)
    const matchedProvince = provinces.find((p) => {
      return p.name.toLowerCase() === rawProv.toLowerCase() ||
        normalizeAdminName(p.name) === cleanProv ||
        (legacyMergedProv && p.name === legacyMergedProv)
    }) || provinces.find((p) => {
      const cleanP = normalizeAdminName(p.name)
      return (cleanProv && cleanP.includes(cleanProv)) || (cleanProv && cleanProv.includes(cleanP))
    })

    const targetProvince = matchedProvince ? matchedProvince.name : (rec.tinhThanh || '')
    setSelectedProvince(targetProvince)

    const distList = matchedProvince?.districts || []
    const rawDist = (rec.quanHuyen || '').trim()
    const cleanDist = normalizeAdminName(rawDist)
    const matchedDistrict = distList.find((d) => {
      return d.name.toLowerCase() === rawDist.toLowerCase() ||
        normalizeAdminName(d.name) === cleanDist
    }) || (cleanProv ? distList.find((d) => {
      const cleanD = normalizeAdminName(d.name)
      return cleanDist && cleanD.includes(cleanDist) && cleanD.includes(cleanProv)
    }) : null) || distList.find((d) => {
      const cleanD = normalizeAdminName(d.name)
      return (cleanDist && cleanD.includes(cleanDist)) || (cleanDist && cleanDist.includes(cleanD))
    })

    const targetDistrict = matchedDistrict ? matchedDistrict.name : (rec.quanHuyen || '')
    setSelectedDistrict(targetDistrict)

    const wList = matchedDistrict?.wards || []
    const rawWard = (rec.phuongXa || '').trim()
    const cleanWard = normalizeAdminName(rawWard)
    const matchedWard = wList.find((w) => {
      return w.toLowerCase() === rawWard.toLowerCase() ||
        normalizeAdminName(w) === cleanWard
    }) || wList.find((w) => {
      const cleanW = normalizeAdminName(w)
      return (cleanWard && cleanW.includes(cleanWard)) || (cleanWard && cleanWard.includes(cleanW))
    })

    const targetWard = matchedWard || (rec.phuongXa || '')
    setSelectedWard(targetWard)

    setStreetAddress(rec.diaChiCuThe || '')
    setShowRecommendations(false)
    showToast('Đã tự động điền thông tin giao hàng!')
  }

  const items = checkoutData?.items || []
  const totalQuantity = items.reduce((sum, item) => sum + (item.soLuong || 1), 0)
  const merchandiseTotal = items.reduce((sum, item) => sum + (item.donGia || 0) * (item.soLuong || 1), 0)

  const activeShipping = shippingMethods.find((s) => s.maPhuongThucVanChuyen === selectedShippingId)
  const shippingFee = activeShipping ? Number(activeShipping.phiVanChuyen) : 15000

  let discountAmount = 0
  if (appliedVoucher) {
    if (appliedVoucher.loaiHinhGiamGia === 'PHAN_TRAM') {
      discountAmount = Math.round((merchandiseTotal * Number(appliedVoucher.giaTriGiam)) / 100)
    } else {
      discountAmount = Number(appliedVoucher.giaTriGiam)
    }
    discountAmount = Math.min(discountAmount, merchandiseTotal)
  }

  const finalTotal = Math.max(0, merchandiseTotal - discountAmount) + shippingFee

  const handleApplyVoucher = (codeToApply) => {
    const code = (codeToApply || voucherInput).trim().toUpperCase()
    if (!code) {
      showToast('Vui lòng nhập mã giảm giá')
      return
    }

    const matched = vouchers.find((v) => v.maCode?.toUpperCase() === code)
    if (!matched) {
      showToast('Mã giảm giá không hợp lệ')
      return
    }

    const now = new Date()
    const startDate = matched.ngayBatDau ? new Date(String(matched.ngayBatDau).replace(' ', 'T')) : null
    const endDate = matched.ngayKetThuc ? new Date(String(matched.ngayKetThuc).replace(' ', 'T')) : null

    if (startDate && startDate > now) {
      showToast('Mã giảm giá chưa thể sử dụng')
      return
    }

    if (endDate && endDate < now) {
      showToast('Mã giảm giá đã hết hạn sử dụng')
      return
    }

    if (matched.soLuong != null && Number(matched.soLuong) <= 0) {
      showToast('Mã giảm giá đã hết lượt sử dụng')
      return
    }

    if (matched.donHangToiThieu && merchandiseTotal < Number(matched.donHangToiThieu)) {
      showToast(`Đơn hàng cần tối thiểu ${Number(matched.donHangToiThieu).toLocaleString('vi-VN')}đ để dùng mã này`)
      return
    }

    setAppliedVoucher(matched)
    localStorage.removeItem(PENDING_VOUCHER_KEY)
    showToast(`Áp dụng mã ${matched.maCode} thành công!`)
  }

  const validateForm = () => {
    const errors = {}
    if (!fullName.trim()) errors.fullName = 'Đây là trường bắt buộc.'

    if (!phone.trim()) {
      errors.phone = 'Đây là trường bắt buộc.'
    } else if (!/^[0-9]{10}$/.test(phone.trim())) {
      errors.phone = 'Số điện thoại phải gồm đúng 10 chữ số.'
    }

    if (email.trim() && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email.trim())) {
      errors.email = 'Email phải đúng định dạng !'
    }

    if (!selectedProvince) errors.selectedProvince = 'Đây là trường bắt buộc.'
    if (!selectedDistrict) errors.selectedDistrict = 'Đây là trường bắt buộc.'
    if (!selectedWard) errors.selectedWard = 'Đây là trường bắt buộc.'
    if (!streetAddress.trim()) errors.streetAddress = 'Đây là trường bắt buộc.'
    return errors
  }

  const formErrors = validateForm()
  const isFormValid = Object.keys(formErrors).length === 0

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const executeOrderCreation = async (payload) => {
    setSubmitting(true)
    try {
      const res = await donHangApi.createOrder(payload)
      const orderResult = res?.data || {}

      sessionStorage.setItem('torano_last_order', JSON.stringify({
        ...orderResult,
        items: items
      }))
      sessionStorage.removeItem('torano_checkout_order')

      if (checkoutData?.fromCart) {
        let remainingGuestCount = 0
        let remainingGuestItems = []
        try {
          const rawGuestCart = localStorage.getItem('torano_guest_cart')
          if (rawGuestCart) {
            const guestList = JSON.parse(rawGuestCart)
            const purchasedVariantIds = new Set(
              items.flatMap((i) => [i.chiTietSanPhamId, i.id]).filter(Boolean)
            )
            remainingGuestItems = guestList.filter((g) =>
              !purchasedVariantIds.has(g.chiTietSanPhamId) && !purchasedVariantIds.has(g.id)
            )
            if (remainingGuestItems.length > 0) {
              localStorage.setItem('torano_guest_cart', JSON.stringify(remainingGuestItems))
              remainingGuestCount = remainingGuestItems.reduce((acc, curr) => acc + (curr.soLuong || 0), 0)
            } else {
              localStorage.removeItem('torano_guest_cart')
            }
          }
        } catch {}

        if (payload?.maTaiKhoan) {
          try {
            const count = await gioHangApi.fetchCartCount()
            window.dispatchEvent(new CustomEvent('torano:cart-updated', {
              detail: { count }
            }))
          } catch {
            window.dispatchEvent(new CustomEvent('torano:cart-updated', {}))
          }
        } else {
          window.dispatchEvent(new CustomEvent('torano:cart-updated', {
            detail: { count: remainingGuestCount, items: remainingGuestItems }
          }))
        }
      }

      window.dispatchEvent(new CustomEvent('torano:stock-updated'))

      window.history.pushState({}, '', `/dat-hang-thanh-cong?maDonHang=${orderResult.maDonHang || orderResult.id}`)
      window.dispatchEvent(new PopStateEvent('popstate'))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      showToast(err.message || 'Không thể tạo đơn hàng, vui lòng thử lại')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmitOrder = () => {
    if (!isAuthenticated) {
      showToast('Bạn cần đăng nhập để có thể mua hàng', 'warning')
      return
    }

    setTouched({
      fullName: true,
      phone: true,
      email: true,
      selectedProvince: true,
      selectedDistrict: true,
      selectedWard: true,
      streetAddress: true
    })

    if (!isFormValid) {
      if (formErrors.phone) {
        showToast(formErrors.phone)
        return
      }
      if (formErrors.email) {
        showToast(formErrors.email)
        return
      }
      showToast('Vui lòng điền đầy đủ các thông tin giao hàng bắt buộc')
      return
    }

    if (items.length === 0) {
      showToast('Không có sản phẩm nào trong đơn hàng')
      return
    }

    let user = authUser
    if (!user) {
      try {
        const stored = localStorage.getItem('torano-auth') || localStorage.getItem('torano_user')
        if (stored) {
          const parsed = JSON.parse(stored)
          user = parsed.user || parsed
        }
      } catch {}
    }
    const resolvedMaTaiKhoan = user?.maTaiKhoan || user?.id || null

    let finalOrderNote = orderNote.trim()
    if (isInvoiceRequired && companyName.trim()) {
      finalOrderNote = [finalOrderNote, `Xuất HĐ: ${companyName.trim()} (MST: ${taxCode.trim() || 'N/A'}) - Đ/C: ${companyAddress.trim() || 'N/A'}`].filter(Boolean).join(' | ')
    }

    const payload = {
      maTaiKhoan: resolvedMaTaiKhoan,
      tenKhachHang: fullName.trim(),
      soDienThoai: phone.trim(),
      email: email.trim(),
      tinhThanh: selectedProvince,
      quanHuyen: selectedDistrict,
      phuongXa: selectedWard,
      diaChiCuThe: streetAddress.trim(),
      ghiChu: finalOrderNote,
      maPhuongThucVanChuyen: selectedShippingId,
      maPhuongThucThanhToan: selectedPaymentId,
      maGiamGiaCode: appliedVoucher?.maCode || null,
      xoaKhoiGioHang: Boolean(checkoutData?.fromCart),
      daThanhToan: false,
      items: items.map((i) => ({
        chiTietSanPhamId: i.chiTietSanPhamId || i.id,
        soLuong: i.soLuong || 1
      }))
    }

    const paymentIdNum = Number(selectedPaymentId)
    if (paymentIdNum === 2 || paymentIdNum === 3) {
      const code = `OW1-${Math.floor(100000 + Math.random() * 900000)}`
      setGeneratedOrderCode(code)
      setPendingOrderPayload(payload)
      setShowVnPayModal(true)
      return
    }

    executeOrderCreation(payload)
  }

  const handleConfirmVnPayTransfer = () => {
    setShowVnPayModal(false)
    if (pendingOrderPayload) {
      executeOrderCreation({
        ...pendingOrderPayload,
        daThanhToan: true
      })
    }
  }

  if (loading) {
    return (
      <div className="owen-checkout-page">
        <div className="owen-checkout-breadcrumb">
          <ClientLink href="/">TRANG CHỦ</ClientLink>
          <span>&gt;</span>
          <span>THANH TOÁN</span>
        </div>
        <div className="owen-cart-skeleton-wrap">
          <div className="owen-skeleton-line title" />
          <div className="owen-skeleton-grid">
            <div className="owen-skeleton-box main" />
            <div className="owen-skeleton-box side" />
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="owen-checkout-page">
        <div className="owen-checkout-breadcrumb">
          <ClientLink href="/">TRANG CHỦ</ClientLink>
          <span>&gt;</span>
          <span>THANH TOÁN</span>
        </div>
        <div className="owen-cart-error-card">
          <h2 className="owen-error-title">YÊU CẦU ĐĂNG NHẬP</h2>
          <p className="owen-error-desc">Bạn cần đăng nhập để có thể mua hàng.</p>
          <ClientLink className="owen-error-btn" href="/dang-nhap">
            ĐĂNG NHẬP NGAY
          </ClientLink>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="owen-checkout-page">
        <div className="owen-checkout-breadcrumb">
          <ClientLink href="/">TRANG CHỦ</ClientLink>
          <span>&gt;</span>
          <span>THANH TOÁN</span>
        </div>
        <div className="owen-cart-error-card">
          <h2 className="owen-error-title">CHƯA CÓ SẢN PHẨM THANH TOÁN</h2>
          <p className="owen-error-desc">Vui lòng chọn sản phẩm vào giỏ hàng hoặc chọn Mua ngay từ trang chi tiết sản phẩm.</p>
          <ClientLink className="owen-error-btn" href="/san-pham">
            MUA SẮM NGAY
          </ClientLink>
        </div>
      </div>
    )
  }

  return (
    <div className="owen-checkout-page">
      <nav className="owen-checkout-breadcrumb" aria-label="Đường dẫn">
        <ClientLink href="/">TRANG CHỦ</ClientLink>
        <span>&gt;</span>
        <span style={{ color: '#000000', fontWeight: 600 }}>THANH TOÁN</span>
      </nav>

      <div className="owen-checkout-grid">
        <div className="owen-checkout-form-col">
          <h1 className="owen-checkout-title">Thanh toán</h1>

          <div className="owen-shipping-section-header" style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 className="owen-checkout-sec-title" style={{ margin: 0 }}>Địa chỉ giao hàng</h2>

            {addressRecommendations.length > 0 && (
              <button
                type="button"
                onClick={handleToggleRecommendations}
                style={{
                  background: showRecommendations ? '#000000' : 'transparent',
                  color: showRecommendations ? '#FFFFFF' : '#000000',
                  border: '1px solid #000000',
                  borderRadius: '4px',
                  padding: '6px 12px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>GỢI Ý ĐỊA CHỈ ({addressRecommendations.length})</span>
              </button>
            )}

            {showRecommendations && addressRecommendations.length > 0 && (() => {
              const currentRec = addressRecommendations[recommendationIndex] || addressRecommendations[0]
              return (
                <div
                  className="owen-recommendation-note"
                  style={{
                    position: 'absolute',
                    top: '36px',
                    right: '0',
                    width: '420px',
                    maxWidth: 'calc(100vw - 32px)',
                    zIndex: 70,
                    background: '#FFFFFF',
                    border: '1px solid #000000',
                    borderRadius: '4px',
                    padding: '16px',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #E5E5E5' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#FFFFFF', background: '#000000', padding: '3px 8px', borderRadius: '3px' }}>
                        GỢI Ý TỰ ĐỘNG
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#000000', textTransform: 'uppercase' }}>
                        ĐỊA CHỈ ĐÃ LƯU
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {addressRecommendations.length > 1 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
                          <button
                            type="button"
                            onClick={handlePrevRecommendation}
                            style={{
                              background: '#F5F5F5',
                              border: '1px solid #E5E5E5',
                              borderRadius: '3px',
                              fontSize: '14px',
                              color: '#000000',
                              cursor: 'pointer',
                              width: '24px',
                              height: '24px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700
                            }}
                            aria-label="Địa chỉ trước đó"
                          >
                            ‹
                          </button>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: '#656565', minWidth: '24px', textAlign: 'center' }}>
                            {recommendationIndex + 1}/{addressRecommendations.length}
                          </span>
                          <button
                            type="button"
                            onClick={handleNextRecommendation}
                            style={{
                              background: '#F5F5F5',
                              border: '1px solid #E5E5E5',
                              borderRadius: '3px',
                              fontSize: '14px',
                              color: '#000000',
                              cursor: 'pointer',
                              width: '24px',
                              height: '24px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700
                            }}
                            aria-label="Địa chỉ tiếp theo"
                          >
                            ›
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowRecommendations(false)}
                        style={{
                          background: '#F5F5F5',
                          border: '1px solid #E5E5E5',
                          borderRadius: '3px',
                          fontSize: '12px',
                          color: '#000000',
                          cursor: 'pointer',
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700
                        }}
                        aria-label="Đóng gợi ý địa chỉ"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#F5F5F5',
                      border: '1px solid #E5E5E5',
                      borderRadius: '4px',
                      padding: '12px 14px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#000000', textTransform: 'uppercase' }}>
                          {currentRec.tenKhachHang}
                        </span>
                        {recommendationIndex === 0 && (
                          <span style={{ fontSize: '10px', fontWeight: 700, color: '#FFFFFF', background: '#000000', padding: '1px 6px', borderRadius: '2px', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                            Mới nhất
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#656565' }}>
                        {currentRec.soDienThoai}
                      </span>
                    </div>

                    <div style={{ fontSize: '13px', color: '#323232', lineHeight: 1.4, marginBottom: '10px' }}>
                      {currentRec.diaChiDayDu || [currentRec.diaChiCuThe, currentRec.phuongXa, currentRec.quanHuyen, currentRec.tinhThanh].filter(Boolean).join(', ')}
                    </div>

                    <div style={{ display: 'flex', justifyContent: addressRecommendations.length > 1 ? 'space-between' : 'flex-end', alignItems: 'center' }}>
                      {addressRecommendations.length > 1 && (
                        <button
                          type="button"
                          onClick={handleNextRecommendation}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#000000',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: '4px 0',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <span>Địa chỉ khác</span>
                          <span style={{ fontSize: '14px', fontWeight: 700 }}>→</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSelectRecommendation(currentRec)}
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: '#FFFFFF',
                          background: '#000000',
                          border: 'none',
                          padding: '6px 14px',
                          borderRadius: '3px',
                          cursor: 'pointer'
                        }}
                      >
                        Dùng địa chỉ này
                      </button>
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">
              Họ và Tên <span className="req">*</span>
            </label>
            <input
              type="text"
              className={`owen-form-input ${touched.fullName && formErrors.fullName ? 'error' : ''}`}
              placeholder="Nhập họ và tên người nhận"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={() => handleBlur('fullName')}
            />
            {touched.fullName && formErrors.fullName && (
              <span className="owen-form-error-msg">{formErrors.fullName}</span>
            )}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">
              Số điện thoại <span className="req">*</span>
            </label>
            <input
              type="tel"
              maxLength={10}
              className={`owen-form-input ${touched.phone && formErrors.phone ? 'error' : ''}`}
              placeholder="Nhập số điện thoại liên hệ (10 số)"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              onBlur={() => handleBlur('phone')}
            />
            {touched.phone && formErrors.phone && (
              <span className="owen-form-error-msg">{formErrors.phone}</span>
            )}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">
              Email nhận thông báo đơn hàng
            </label>
            <input
              type="email"
              className={`owen-form-input ${touched.email && formErrors.email ? 'error' : ''}`}
              placeholder="Nhập địa chỉ email (ví dụ: example@domain.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur('email')}
            />
            {touched.email && formErrors.email && (
              <span className="owen-form-error-msg">{formErrors.email}</span>
            )}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">
              Tỉnh/Thành phố <span className="req">*</span>
            </label>
            <select
              className={`owen-form-select ${touched.selectedProvince && formErrors.selectedProvince ? 'error' : ''}`}
              value={selectedProvince}
              onChange={(e) => handleProvinceChange(e.target.value)}
              onBlur={() => handleBlur('selectedProvince')}
            >
              <option value="">Chọn Tỉnh/Thành phố</option>
              {provinces.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
            {touched.selectedProvince && formErrors.selectedProvince && (
              <span className="owen-form-error-msg">{formErrors.selectedProvince}</span>
            )}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">
              Quận/huyện <span className="req">*</span>
            </label>
            <select
              className={`owen-form-select ${touched.selectedDistrict && formErrors.selectedDistrict ? 'error' : ''}`}
              value={selectedDistrict}
              onChange={(e) => handleDistrictChange(e.target.value)}
              onBlur={() => handleBlur('selectedDistrict')}
            >
              <option value="">Vui lòng chọn quận/huyện.</option>
              {districtList.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            {touched.selectedDistrict && formErrors.selectedDistrict && (
              <span className="owen-form-error-msg">{formErrors.selectedDistrict}</span>
            )}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">
              Phường/xã <span className="req">*</span>
            </label>
            <select
              className={`owen-form-select ${touched.selectedWard && formErrors.selectedWard ? 'error' : ''}`}
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
              onBlur={() => handleBlur('selectedWard')}
            >
              <option value="">Vui lòng chọn phường/xã.</option>
              {wardList.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
            {touched.selectedWard && formErrors.selectedWard && (
              <span className="owen-form-error-msg">{formErrors.selectedWard}</span>
            )}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">
              Địa chỉ đường <span className="req">*</span>
            </label>
            <input
              type="text"
              className={`owen-form-input ${touched.streetAddress && formErrors.streetAddress ? 'error' : ''}`}
              placeholder="Địa chỉ đường, số nhà, ngõ ngách"
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
              onBlur={() => handleBlur('streetAddress')}
            />
            {touched.streetAddress && formErrors.streetAddress && (
              <span className="owen-form-error-msg">{formErrors.streetAddress}</span>
            )}
          </div>

          <div className="owen-form-group">
            <label className="owen-form-label">Ghi chú</label>
            <textarea
              className="owen-form-textarea"
              placeholder="Ghi chú về đơn hàng, thời gian nhận hàng hoặc chỉ dẫn giao hàng..."
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
            />
          </div>

          <h2 className="owen-checkout-sec-title" style={{ marginTop: '28px' }}>
            Phương thức vận chuyển
          </h2>
          {shippingMethods.map((ship) => (
            <label
              key={ship.maPhuongThucVanChuyen}
              className={`owen-radio-card ${selectedShippingId === ship.maPhuongThucVanChuyen ? 'active' : ''}`}
            >
              <div className="owen-radio-left">
                <input
                  type="radio"
                  name="shippingMethod"
                  className="owen-radio-input"
                  checked={selectedShippingId === ship.maPhuongThucVanChuyen}
                  onChange={() => setSelectedShippingId(ship.maPhuongThucVanChuyen)}
                />
                <span className="owen-radio-name">{ship.tenPhuongThucVanChuyen}</span>
              </div>
              <span className="owen-radio-fee">
                +{Number(ship.phiVanChuyen).toLocaleString('vi-VN')} đ
              </span>
            </label>
          ))}

          <h2 className="owen-checkout-sec-title" style={{ marginTop: '28px' }}>
            Phương thức thanh toán
          </h2>
          {paymentMethods.map((pay) => {
            const payId = Number(pay.maPhuongThucThanhToan)
            const isSelected = Number(selectedPaymentId) === payId
            return (
              <label
                key={pay.maPhuongThucThanhToan}
                className={`owen-radio-card ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedPaymentId(payId)}
              >
                <div className="owen-radio-left">
                  <input
                    type="radio"
                    name="paymentMethod"
                    className="owen-radio-input"
                    checked={isSelected}
                    onChange={() => setSelectedPaymentId(payId)}
                  />
                  <span className="owen-radio-name">{pay.tenPhuongThucThanhToan}</span>
                </div>
              </label>
            )
          })}
        </div>

        <div className="owen-checkout-summary-col">
          <h2 className="owen-summary-title">Thông tin đơn hàng ({totalQuantity})</h2>

          <table className="owen-summary-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th style={{ textAlign: 'center' }}>Số lượng</th>
                <th style={{ textAlign: 'right' }}>Giá</th>
                <th>Tổng tiền</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const lineTotal = (item.donGia || 0) * (item.soLuong || 1)
                return (
                  <tr key={`summary-item-${idx}`} className="owen-summary-item-row">
                    <td>
                      <div className="owen-summary-prod-cell">
                        <img
                          src={item.hinhAnh || 'https://via.placeholder.com/80x100?text=Torano'}
                          alt={item.tenSp}
                          className="owen-summary-thumb"
                        />
                        <div>
                          <div className="owen-summary-prod-name">{item.tenSp}</div>
                          <div className="owen-summary-prod-meta">
                            {item.mauSac && (
                              <span>
                                Màu sắc: <span className="owen-summary-swatch" style={{ backgroundColor: item.mauSacHex || '#1A1A1A' }} /> {item.mauSac}
                              </span>
                            )}
                            {item.kichThuoc && <span> | Kích cỡ: {item.kichThuoc}</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="owen-summary-qty-cell">{item.soLuong || 1}</td>
                    <td className="owen-summary-price-cell">
                      {Number(item.donGia || 0).toLocaleString('vi-VN')} đ
                    </td>
                    <td className="owen-summary-subtotal-cell">
                      {lineTotal.toLocaleString('vi-VN')} đ
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          <div className="owen-summary-voucher-section">
            <div className="owen-summary-voucher-label">MÃ GIẢM GIÁ</div>
            <div className="owen-voucher-box">
              <input
                type="text"
                className="owen-voucher-input"
                placeholder="Nhập mã giảm giá (ví dụ: TORANO50K)"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value)}
              />
              <button
                type="button"
                className="owen-btn-apply-voucher"
                onClick={() => handleApplyVoucher()}
              >
                Áp dụng
              </button>
            </div>

            <div className="owen-voucher-pills-row">
              {(vouchers.filter((v) => ['TORANO50K', 'TORANO100K', 'GIAM10'].includes(v.maCode)).length > 0
                ? vouchers.filter((v) => ['TORANO50K', 'TORANO100K', 'GIAM10'].includes(v.maCode))
                : vouchers.slice(0, 3)
              ).map((v) => {
                const label = v.loaiHinhGiamGia === 'PHAN_TRAM'
                  ? `${v.maCode} (-${Number(v.giaTriGiam)}%)`
                  : `${v.maCode} (-${Math.round(Number(v.giaTriGiam) / 1000)}k)`
                return (
                  <button
                    key={v.maGiamGia || v.maCode}
                    type="button"
                    className={`owen-voucher-chip ${appliedVoucher?.maCode === v.maCode ? 'selected' : ''}`}
                    onClick={() => handleApplyVoucher(v.maCode)}
                  >
                    {label}
                  </button>
                )
              })}
            </div>

            {appliedVoucher && (
              <div className="owen-applied-voucher-banner">
                <span>Đang áp dụng: <strong>{appliedVoucher.maCode}</strong> (-{discountAmount.toLocaleString('vi-VN')} đ)</span>
                <button
                  type="button"
                  className="owen-applied-voucher-remove"
                  onClick={() => setAppliedVoucher(null)}
                >
                  Gỡ bỏ
                </button>
              </div>
            )}
          </div>

          <div className="owen-summary-calc-rows">
            <div className="owen-summary-calc-row">
              <span>Tổng sản phẩm</span>
              <span>{totalQuantity}</span>
            </div>
            <div className="owen-summary-calc-row">
              <span>Tổng tiền hàng</span>
              <span>{merchandiseTotal.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="owen-summary-calc-row">
              <span>Phí vận chuyển</span>
              <span>{shippingFee.toLocaleString('vi-VN')} đ</span>
            </div>
            {discountAmount > 0 && (
              <div className="owen-summary-calc-row" style={{ color: '#DB2C38', fontWeight: 600 }}>
                <span>Giảm giá</span>
                <span>-{discountAmount.toLocaleString('vi-VN')} đ</span>
              </div>
            )}
            <div className="owen-summary-calc-row highlight">
              <span>Tổng thanh toán</span>
              <span>{finalTotal.toLocaleString('vi-VN')} đ</span>
            </div>
          </div>

          <div className="owen-summary-actions-section">
            <label className="owen-invoice-checkbox-wrap">
              <input
                type="checkbox"
                className="owen-radio-input"
                checked={isInvoiceRequired}
                onChange={(e) => setIsInvoiceRequired(e.target.checked)}
              />
              <span>Xuất hóa đơn công ty</span>
            </label>

            {isInvoiceRequired && (
              <div className="owen-invoice-fields">
                <div className="owen-form-group">
                  <label className="owen-form-label">Tên công ty</label>
                  <input
                    type="text"
                    className="owen-form-input"
                    placeholder="Nhập tên doanh nghiệp / công ty"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
                <div className="owen-form-group">
                  <label className="owen-form-label">Mã số thuế</label>
                  <input
                    type="text"
                    className="owen-form-input"
                    placeholder="Nhập mã số thuế doanh nghiệp"
                    value={taxCode}
                    onChange={(e) => setTaxCode(e.target.value)}
                  />
                </div>
                <div className="owen-form-group">
                  <label className="owen-form-label">Địa chỉ công ty</label>
                  <input
                    type="text"
                    className="owen-form-input"
                    placeholder="Địa chỉ trụ sở xuất hóa đơn"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              className="owen-btn-order-submit"
              onClick={handleSubmitOrder}
              disabled={submitting}
            >
              {submitting ? 'ĐANG XỬ LÝ ĐƠN HÀNG...' : 'ĐẶT HÀNG'}
            </button>
          </div>
        </div>
      </div>

      {showVnPayModal && (
        <div className="owen-vnpay-modal-backdrop" onClick={() => setShowVnPayModal(false)}>
          <div className="owen-vnpay-modal" onClick={(e) => e.stopPropagation()}>
            <div className="owen-vnpay-modal-header">
              <h3 className="owen-vnpay-title">
                {Number(selectedPaymentId) === 3 ? 'THANH TOÁN QUA VÍ VNPAY (QR)' : 'THANH TOÁN QUA CHUYỂN KHOẢN (VIETQR)'}
              </h3>
              <button
                type="button"
                className="owen-size-modal-close"
                onClick={() => setShowVnPayModal(false)}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: '13px', color: '#656565', marginBottom: '16px' }}>
              {Number(selectedPaymentId) === 3
                ? 'Mở ứng dụng Ví VNPAY hoặc App Ngân hàng hỗ trợ VNPAY-QR để quét mã'
                : 'Mở ứng dụng Ngân hàng bất kỳ để quét mã QR chuyển khoản nhanh'}
            </p>

            <div className="owen-vnpay-qr-wrap">
              <img
                src={`https://img.vietqr.io/image/MB-0384385537-compact2.png?amount=${finalTotal}&addInfo=${generatedOrderCode}&accountName=CONG%20TY%20TORANO`}
                alt="QR Code VNPAY"
                className="owen-vnpay-qr-img"
              />
            </div>

            <div className="owen-vnpay-bank-info">
              <div className="owen-vnpay-bank-row">
                <span>Ngân hàng thụ hưởng:</span>
                <span>MB Bank (Ngân hàng Quân Đội)</span>
              </div>
              <div className="owen-vnpay-bank-row">
                <span>Số tài khoản:</span>
                <span>0384385537</span>
              </div>
              <div className="owen-vnpay-bank-row">
                <span>Chủ tài khoản:</span>
                <span>CONG TY THOI TRANG TORANO</span>
              </div>
              <div className="owen-vnpay-bank-row">
                <span>Số tiền thanh toán:</span>
                <span style={{ color: '#DB2C38', fontWeight: 700 }}>
                  {finalTotal.toLocaleString('vi-VN')} đ
                </span>
              </div>
              <div className="owen-vnpay-bank-row">
                <span>Nội dung chuyển khoản:</span>
                <span style={{ color: '#004B87', fontWeight: 700 }}>
                  {generatedOrderCode}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="owen-btn-confirm-payment"
              onClick={handleConfirmVnPayTransfer}
              disabled={submitting}
            >
              {submitting ? 'ĐANG XỬ LÝ...' : 'TÔI ĐÃ CHUYỂN KHOẢN THÀNH CÔNG'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
