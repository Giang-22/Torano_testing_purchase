import { useEffect, useState } from 'react'
import ClientLayout from '../layouts/ClientLayout'
import AdminLayout from '../layouts/AdminLayout'
import HomePage from '../features/home/HomePage'
import AuthPage from '../features/auth/AuthPage'
import SanPhamPage from '../features/sanpham/SanPhamPage'
import AdminDanhMucPage from '../features/danhmuc/AdminDanhMucPage'
import MauPage from '../features/mau/MauPage'
import KichThuocPage from '../features/kichthuoc/KichThuocPage'
import GioHangPage from '../features/giohang/GioHangPage'
import SanPhamKhachHangPage from '../features/sanpham/SanPhamKhachHangPage'
import DanhMucPage from '../features/danhmuc/DanhMucPage'
import ChiTietSanPhamPage from '../features/sanpham/ChiTietSanPhamPage'
import ThongTinGiaoHangPage from '../features/donhang/ThongTinGiaoHangPage'
import DatHangThanhCongPage from '../features/donhang/DatHangThanhCongPage'
import AdminDonHangPage from '../features/donhang/admin/AdminDonHangPage'

function resolveRoute() {
  const pathname = window.location.pathname
  const hash = window.location.hash.replace(/^#/, '')
  if (pathname === '/admin/san-pham' || hash === '/admin/san-pham' || hash === 'admin-san-pham') {
    return 'admin-san-pham'
  }
  if (pathname === '/admin/danh-muc' || hash === '/admin/danh-muc' || hash === 'admin-danh-muc') {
    return 'admin-danh-muc'
  }
  if (
    pathname === '/admin/mau-sac' ||
    pathname === '/admin/mau' ||
    hash === '/admin/mau-sac' ||
    hash === 'admin-mau-sac'
  ) {
    return 'admin-mau-sac'
  }
  if (
    pathname === '/admin/kich-thuoc' ||
    pathname === '/admin/size' ||
    hash === '/admin/kich-thuoc' ||
    hash === 'admin-kich-thuoc'
  ) {
    return 'admin-kich-thuoc'
  }
  if (pathname === '/admin/don-hang' || hash === '/admin/don-hang' || hash === 'admin-don-hang') {
    return 'admin-don-hang'
  }
  if (/^\/san-pham\/[^/]+\/?$/.test(pathname)) return `product:${pathname.split('/')[2]}`
  if (pathname === '/san-pham' || pathname === '/san-pham/') return `catalog:${window.location.search}`
  if (pathname === '/danh-muc' || pathname.startsWith('/danh-muc')) return `category:${window.location.search}`
  if (pathname === '/dang-ky') return 'dang-ky'
  if (pathname === '/dang-nhap') return 'dang-nhap'
  if (pathname === '/tai-khoan') return 'tai-khoan'
  if (pathname === '/gio-hang' || pathname === '/cart' || hash === '/gio-hang' || hash === 'gio-hang') {
    return 'gio-hang'
  }
  if (pathname === '/thanh-toan' || pathname === '/checkout' || hash === '/thanh-toan' || hash === 'thanh-toan') {
    return 'thanh-toan'
  }
  if (pathname === '/dat-hang-thanh-cong' || pathname.startsWith('/dat-hang-thanh-cong') || hash.startsWith('/dat-hang-thanh-cong')) {
    return 'dat-hang-thanh-cong'
  }
  return 'storefront'
}

const ROUTE_PATHS = {
  'admin-san-pham': '/admin/san-pham',
  'admin-danh-muc': '/admin/danh-muc',
  'admin-mau-sac': '/admin/mau-sac',
  'admin-kich-thuoc': '/admin/kich-thuoc',
  'admin-don-hang': '/admin/don-hang',
  auth: '/tai-khoan',
  'gio-hang': '/gio-hang',
  'thanh-toan': '/thanh-toan',
  'dat-hang-thanh-cong': '/dat-hang-thanh-cong',
}

function AppRoutes() {
  const [route, setRoute] = useState(resolveRoute)

  useEffect(() => {
    const syncRoute = () => setRoute(resolveRoute())
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
    }
  }, [])

  const handleNavigate = (target) => {
    const path = ROUTE_PATHS[target] || '/'
    window.history.pushState({}, '', path)
    setRoute(resolveRoute())
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (route === 'admin-san-pham') {
    return (
      <AdminLayout activeMenu="admin-san-pham" onNavigate={handleNavigate}>
        <SanPhamPage />
      </AdminLayout>
    )
  }

  if (route === 'admin-danh-muc') {
    return (
      <AdminLayout activeMenu="admin-danh-muc" onNavigate={handleNavigate}>
        <AdminDanhMucPage />
      </AdminLayout>
    )
  }

  if (route === 'admin-mau-sac') {
    return (
      <AdminLayout activeMenu="admin-mau-sac" onNavigate={handleNavigate}>
        <MauPage />
      </AdminLayout>
    )
  }

  if (route === 'admin-kich-thuoc') {
    return (
      <AdminLayout activeMenu="admin-kich-thuoc" onNavigate={handleNavigate}>
        <KichThuocPage />
      </AdminLayout>
    )
  }

  if (route === 'admin-don-hang') {
    return (
      <AdminLayout activeMenu="admin-don-hang" onNavigate={handleNavigate}>
        <AdminDonHangPage />
      </AdminLayout>
    )
  }

  if (route.startsWith('category:')) {
    return (
      <ClientLayout>
        <DanhMucPage key={route} search={route.slice(9)} />
      </ClientLayout>
    )
  }

  if (route.startsWith('catalog:') || route.startsWith('product:')) {
    return (
      <ClientLayout>
        {route.startsWith('catalog:')
          ? <SanPhamKhachHangPage key={route} search={route.slice(8)} />
          : <ChiTietSanPhamPage key={route} id={route.slice(8)} />}
      </ClientLayout>
    )
  }

  if (route === 'gio-hang') {
    return (
      <ClientLayout>
        <GioHangPage onNavigate={handleNavigate} />
      </ClientLayout>
    )
  }

  if (route === 'thanh-toan') {
    return (
      <ClientLayout>
        <ThongTinGiaoHangPage />
      </ClientLayout>
    )
  }

  if (route === 'dat-hang-thanh-cong') {
    return (
      <ClientLayout>
        <DatHangThanhCongPage />
      </ClientLayout>
    )
  }

  return (
    <ClientLayout>
      {route === 'dang-nhap' || route === 'dang-ky' || route === 'tai-khoan'
        ? <AuthPage initialMode={route === 'dang-ky' ? 'dang-ky' : 'dang-nhap'} onNavigate={handleNavigate} />
        : <HomePage />}
    </ClientLayout>
  )
}

export default AppRoutes
