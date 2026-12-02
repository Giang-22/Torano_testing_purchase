import { useState } from 'react'
import { authApi } from './authApi'
import { useAuth } from '../../context/AuthContext'
import DonHangPage from '../donhang/DonHangPage'
import './AuthPage.css'

export default function AuthPage({ onNavigate, initialMode = 'dang-nhap' }) {
  const { user: currentUser, isAuthenticated, login } = useAuth()
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [matKhau, setMatKhau] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  if (isAuthenticated && currentUser) {
    return <DonHangPage onNavigate={onNavigate} />
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setError('')
    setSuccessMsg('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')
    setLoading(true)

    try {
      if (mode === 'dang-ky') {
        await authApi.dangKy({ email, matKhau })
        setSuccessMsg('Đăng ký tài khoản thành công. Quý khách có thể đăng nhập ngay.')
        setMode('dang-nhap')
        setMatKhau('')
      } else {
        const res = await authApi.dangNhap({ email, matKhau })
        const { token: accessToken, ...userData } = res.data || {}
        login(userData, accessToken || res.token || null)

        const isUserAdmin =
          userData?.loaiTaiKhoan === 'QUAN_TRI' ||
          userData?.loaiTaiKhoan === 'ADMIN' ||
          userData?.role === 'ADMIN' ||
          (userData?.email || '').toLowerCase().includes('admin')

        if (isUserAdmin) {
          window.history.pushState({}, '', '/admin/san-pham')
          window.dispatchEvent(new PopStateEvent('popstate'))
        } else {
          setSuccessMsg(res.message || 'Đăng nhập thành công')
          window.history.pushState({}, '', '/')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
      }
    } catch (err) {
      setError(err.message || 'Không thể kết nối tới máy chủ Backend')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="owen-auth-page">
      <div className="owen-breadcrumb-bar">
        <div className="owen-breadcrumb-inner">
          <button
            type="button"
            className="owen-bc-link"
            onClick={() => onNavigate && onNavigate('storefront')}
          >
            TRANG CHỦ
          </button>
          <span className="owen-bc-sep">/</span>
          <span className="owen-bc-active">
            {mode === 'dang-nhap' ? 'ĐĂNG NHẬP TÀI KHOẢN' : 'ĐĂNG KÝ TÀI KHOẢN'}
          </span>
        </div>
      </div>

      <div className="owen-auth-container">
        <div className="owen-auth-box">
          <div className="owen-auth-header">
            <h1 className="owen-auth-title">
              {mode === 'dang-nhap' ? 'ĐĂNG NHẬP' : 'ĐĂNG KÝ TÀI KHOẢN MỚI'}
            </h1>
            <p className="owen-auth-subtitle">
              Đăng nhập để theo dõi đơn hàng, lưu danh sách sản phẩm yêu thích và nhận nhiều ưu đãi đặc quyền.
            </p>
          </div>

          <div className="owen-auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'dang-nhap'}
              className={`owen-auth-tab ${mode === 'dang-nhap' ? 'active' : ''}`}
              onClick={() => switchMode('dang-nhap')}
            >
              ĐĂNG NHẬP
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'dang-ky'}
              className={`owen-auth-tab ${mode === 'dang-ky' ? 'active' : ''}`}
              onClick={() => switchMode('dang-ky')}
            >
              ĐĂNG KÝ
            </button>
          </div>

          {error && <div className="owen-alert owen-alert-error">{error}</div>}
          {successMsg && (
            <div className="owen-alert owen-alert-success">{successMsg}</div>
          )}

          <form className="owen-auth-form" onSubmit={handleSubmit}>
            <div className="owen-field-group">
              <label htmlFor="email">EMAIL *</label>
              <input
                id="email"
                type="email"
                placeholder="Nhập địa chỉ email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="owen-field-group">
              <label htmlFor="matKhau">MẬT KHẨU *</label>
              <input
                id="matKhau"
                type="password"
                placeholder="Nhập mật khẩu"
                value={matKhau}
                onChange={(e) => setMatKhau(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="owen-auth-submit"
              disabled={loading}
            >
              {loading
                ? 'ĐANG XỬ LÝ...'
                : mode === 'dang-nhap'
                  ? 'ĐĂNG NHẬP'
                  : 'TẠO TÀI KHOẢN'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
