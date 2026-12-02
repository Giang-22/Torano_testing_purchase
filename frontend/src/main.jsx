import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './home-source.css'
import './home-react-overrides.css'
import './features/sanpham/ChiTietSanPhamPage.css'
import './features/donhang/ThongTinGiaoHangPage.css'
import './features/donhang/DatHangThanhCongPage.css'
import './features/donhang/DonHangPage.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
