import { useState } from 'react'
import { useToast } from '../context/ToastContext'

const policies = ['Giới thiệu', 'Điều khoản dịch vụ', 'Chính sách giá', 'Chính sách thanh toán', 'Chính sách vận chuyển và giao nhận', 'Chính sách đổi hàng 7 ngày', 'Chính sách bảo hành và bảo trì', 'Chính sách bảo mật', 'Chính sách khiếu nại']
const guides = ['Bảng size áo nam', 'Bảng size quần nam', 'Cách đo số đo cơ thể', 'Hướng dẫn bảo quản sản phẩm', 'Hỏi đáp về size', 'Liên hệ', 'FAQ']

function Footer() {
  const { showToast } = useToast()
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const unavailable = (label) => showToast(`${label}: Chức năng chưa sẵn sàng`)

  return (
    <footer><div className="container">
      <div className="f-grid">
        <div><h4>Chính sách</h4><ul>{policies.map((item) => <li key={item}><a href="#policy" onClick={(event) => { event.preventDefault(); unavailable(item) }}>{item}</a></li>)}</ul></div>
        <div><h4>Hướng dẫn chọn size</h4><ul>{guides.map((item) => <li key={item}><a href="#guide" onClick={(event) => { event.preventDefault(); unavailable(item) }}>{item}</a></li>)}</ul></div>
        <div className="f-store"><h4>Hệ thống cửa hàng</h4><p>Tầng 8, Tòa nhà 311–313 Trường Chinh, Phường Phương Liệt, Thành phố Hà Nội</p><p>Hotline: <b>0964.942.121</b> (8:30 – 21:30, tất cả các ngày)</p><p>Email: cskh@torano.vn</p><p><a href="#stores" onClick={(event) => { event.preventDefault(); unavailable('Xem toàn bộ cửa hàng') }}>Xem toàn bộ cửa hàng »</a></p></div>
        <div className="f-news"><h4>Đăng ký nhận tin</h4><p>Nhập <b>số điện thoại</b> để nhận voucher chào mừng và thông báo hàng mới trước 24 giờ. Số điện thoại là khóa định danh của TORANO CLUB.</p><form className="nf" onSubmit={(event) => { event.preventDefault(); unavailable('Đăng ký nhận tin') }}><input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Số điện thoại của bạn" aria-label="Số điện thoại"/><button type="submit">Đăng ký</button></form><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email (không bắt buộc)" aria-label="Email (không bắt buộc)"/><div className="pay"><span>COD</span><span>VNPay</span><span>MoMo</span><span>ATM / Visa</span></div></div>
      </div>
      <div className="legal"><strong>CÔNG TY TNHH THƯƠNG MẠI DƯƠNG ANH VIỆT NAM</strong>Mã số thuế / Số ĐKKD: 0111263727 — cấp ngày 27/10/2025, Phòng Đăng ký kinh doanh và Tài chính doanh nghiệp, Sở Tài chính Thành phố Hà Nội.<br/>Hệ thống thời trang cho phái mạnh hàng đầu Việt Nam, hướng tới phong cách nam tính, lịch lãm và trẻ trung.<div><a className="badge" href="#thong-bao" onClick={(event) => { event.preventDefault(); unavailable('Đã thông báo Bộ Công Thương') }}><i>✓</i><span>Đã thông báo<small>Bộ Công Thương</small></span></a></div></div>
    </div></footer>
  )
}

export default Footer
