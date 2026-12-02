# Tài Liệu Đối Chiếu & Hướng Dẫn Kiểm Thử Postman Theo `Testcase.docx` (`TC01` – `TC23`)

Toàn bộ các file trong thư mục `postman/` đã được thiết kế lại chuẩn hóa **1-1 theo đúng 23 Test Case (`TC01` – `TC23`)** trong tài liệu `Testcase.docx` (sử dụng đúng tài khoản, mã biến thể `CTSP`, địa chỉ, phí vận chuyển và mã giảm giá thật của Torano-Shop).

---

## 1. Dữ Liệu Nền Chuẩn Hóa Theo `Testcase.docx` (`01_seed_purchase_test_data.sql`)

Khi chạy lệnh `.\postman\seed-test-data.ps1`, hệ thống tự động nạp & đặt lại trạng thái chuẩn:

| Đối tượng | Dữ liệu trong `Testcase.docx` | Cấu hình trong CSDL | Dùng cho Test Case |
| :--- | :--- | :--- | :--- |
| **Tài khoản chính** | `hocq@gmail.com` / `123456` | `ma_tai_khoan = 9010`, giỏ hàng có sẵn **2 áo `HSTP904`** (`CTSP id = 1`, `718.400đ`) | `TC01`, `TC02`, `TC05`–`TC08`, `TC10`–`TC23` |
| **TK giỏ hàng trống** | `thanhhang.pham@gmail.com` / `123456` | `ma_tai_khoan = 8`, giỏ hàng rỗng (`tongSoLuong = 0`) | `TC04` |
| **TK gợi ý địa chỉ** | `hoangnam.hn@gmail.com` / `123456` | `ma_tai_khoan = 5`, có sẵn 2 địa chỉ (`Tràng Tiền` & `Charmvit Tower`) | `TC09` |
| **Áo polo HSTP904** | Màu Xám nhạt, Size S, gốc `449.000đ` | `CTSP id = 1`, giảm KM 20% = **`359.200đ`**, `so_luong_ton = 80` | `TC01`, `TC03`, `TC19`–`TC23` |
| **Short khaki HSBK801** | Màu Đen, Size 29, giá `449.000đ` | `CTSP id = 409`, không KM, **`so_luong_ton = 11`** | `TC02`, `TC16`, `TC17` |
| **Biến thể hết hàng** | Số lượng tồn kho = `0` | `CTSP id = 25` (`HSTP391`), **`so_luong_ton = 0`** | `TC05` |
| **Áo polo HSTP305 (S)** | Màu Hồng đất, Size S, tồn kho `2` | `CTSP id = 51`, giá `650.000đ`, **`so_luong_ton = 2`** | `TC06` (nhập SL `10` vượt kho) |
| **Áo polo HSTP305 (L)** | Màu Hồng đất, Size L, tồn kho `1` | `CTSP id = 53`, giá `650.000đ`, **`so_luong_ton = 1`** | `TC07` (mua biên tối đa `1 = 1`) |
| **Phí vận chuyển** | Tiêu chuẩn `+30k`, Hỏa tốc `+50k`, Tiết kiệm `+25k` | `id = 1` (`30.000đ`), `id = 2` (`50.000đ`), `id = 3` (`25.000đ`) | `TC16` |
| **Thanh toán** | COD, VietQR, Ví VNPAY | `id = 1` (COD), `id = 2` (VietQR), `id = 3` (VNPAY) | `TC17` |
| **Mã giảm giá** | `TORANO50K`, `TORANOHETHAN`, `TORANO2027`, `TORANOGIAMGIA50` | Đúng hạn / Hết hạn `31/10/2026` / Chưa đến `2027` / Hết lượt (`so_luong = 0`) | `TC01`, `TC02`, `TC19`–`TC23` |

---

## 2. Ma Trận Ánh Xạ 1-1 Từ `Testcase.docx` Sang Postman Collection

| Mã TC | Mô tả trong `Testcase.docx` | Request tương ứng trong Postman | Kết quả kỳ vọng trên API |
| :--- | :--- | :--- | :--- |
| **`TC01`** | Mua hàng thành công qua Giỏ hàng (`HSTP904` x 2 + `TORANO50K`) | Thư mục `01` -> `TC01.1` đến `TC01.4` | `HTTP 200`, `thanhTien = 698,400đ` (`718.4k - 50k + 30k`), tồn kho giảm 2, lượt mã giảm 1 |
| **`TC02`** | Mua ngay từ Chi tiết SP (`HSBK801 id=409` x 2 + `TORANO50K`) | Thư mục `01` -> `TC02.1`, `TC02.2` | `HTTP 200`, `thanhTien = 878,000đ` (`898k - 50k + 30k`), tồn kho từ `11` còn `9` |
| **`TC03`** | Chặn mua hàng khi khách hàng chưa đăng nhập | Thư mục `01` -> `TC03.1`, `TC03.2` | `HTTP 401 Unauthorized` (`code: 1021`) |
| **`TC04`** | Kiểm tra Giỏ hàng trống (`thanhhang.pham@gmail.com`) | Thư mục `01` -> `TC04.1`, `TC04.2` | `HTTP 200`, `tongSoLuong = 0`, `items = []` |
| **`TC05`** | Chặn mua khi biến thể hết hàng (`soLuongTon = 0`) | Thư mục `02` -> `TC05.1`, `TC05.2` | `soLuongTon = 0`; cố đặt mua trả `HTTP 400` (`code: 1018`) |
| **`TC06`** | Cảnh báo khi nhập SL Mua ngay vượt tồn kho (`id=51`, tồn `2`, mua `10`) | Thư mục `02` -> `TC06` | `HTTP 400 Bad Request` (`"Không đủ số lượng tồn kho"`) |
| **`TC07`** | Mua thành công tại biên tối đa tồn kho (`id=53`, tồn `1`, mua `1`) | Thư mục `02` -> `TC07.1`, `TC07.2` | `HTTP 200`, sau khi mua `soLuongTon` của `id=53` về `0` |
| **`TC08`** | Nhập số lượng không hợp lệ (`-5`, `"abc"`) | Thư mục `02` -> `TC08.1`, `TC08.2` | `-5` trả `HTTP 400`; `"abc"` phát hiện Bug API trả `500` thay vì `400` *(trên UI đã chặn ở ô input)* |
| **`TC09`** | Đặt hàng bằng tính năng "Gợi ý địa chỉ" (`hoangnam.hn@gmail.com`) | Thư mục `03` -> `TC09.1` đến `TC09.3` | Trả đúng 2 địa chỉ (`Tràng Tiền`, `Charmvit Tower`) và đặt đơn `HTTP 200` |
| **`TC10`** | Bỏ trống các trường bắt buộc | Thư mục `03` -> `TC10` | `HTTP 400 Bad Request` (`code: 1015`) |
| **`TC11`** | Số điện thoại không đúng 10 chữ số (`"098765"`) | Thư mục `03` -> `TC11` | `HTTP 400` (`"Số điện thoại phải gồm đúng 10 chữ số"`) |
| **`TC12`** | Email sai định dạng (`"abc@"`, `"khachhang.gmail.com"`) | Thư mục `03` -> `TC12.1`, `TC12.2` | `HTTP 400` (`"Email phải đúng định dạng @domain.tail"`) |
| **`TC13`** | Để trống các trường không bắt buộc (Email, Ghi chú, Voucher) | Thư mục `03` -> `TC13` | `HTTP 200`, đặt hàng thành công |
| **`TC14`** | Kèm tùy chọn "Xuất hóa đơn công ty" (kiểm tra cột `ghi_chu`) | Thư mục `03` -> `TC14` | `HTTP 200`, `ghiChu` lưu đúng `"Xuất HĐ: Công ty TNHH Torano (MST: 0109998888) - Đ/C: 311 Trường Chinh, Hà Nội"` |
| **`TC15`** | Làm mới Quận/Huyện & Phường/Xã khi đổi Tỉnh/TP | *(Kiểm thử trực tiếp trên Web UI)* | Kịch bản thuần xử lý state dropdown ở Frontend React |
| **`TC16`** | Thay đổi Phương thức vận chuyển (`+30k`, `+50k`, `+25k`) | Thư mục `04` -> `TC16.0` đến `TC16.3` | Tiền hàng `449k` -> Tổng thanh toán lần lượt `479,000đ`, `499,000đ`, `474,000đ` |
| **`TC17`** | Thanh toán trực tuyến Ví VNPAY (`479,000đ`, `OW1-xxxxxx`) | Thư mục `04` -> `TC17` | `HTTP 200`, `thanhTien = 479000`, `maDonHangCode` dạng `OW1-xxxxxx`, `DA_THANH_TOAN` |
| **`TC18`** | Đóng hộp thoại QR trước khi xác nhận chuyển khoản | Thư mục `04` -> `TC18` *(kết hợp Web UI)* | UI không gọi `POST /api/don-hang`, lịch sử đơn trong CSDL không tăng |
| **`TC19`** | Áp dụng thành công mã `TORANO50K` | Thư mục `05` -> `TC19` | `HTTP 200`, `718,400 - 50,000 + 30,000 = 698,400đ` |
| **`TC20`** | Gỡ bỏ mã giảm giá (`maGiamGiaCode = ""`) | Thư mục `05` -> `TC20` | `HTTP 200`, `tienGiamGia = 0`, `thanhTien = 748,400đ` |
| **`TC21`** | Mã giảm giá không tồn tại (`"TORANO99999"`) | Thư mục `05` -> `TC21` | `HTTP 404` (`code: 1025`, `"Mã giảm giá không hợp lệ"`) |
| **`TC22`** | Đơn hàng chưa đạt tối thiểu `400.000đ` (`359.200đ` + `TORANO50K`) | Thư mục `05` -> `TC22` | `HTTP 400` (`code: 1027`) |
| **`TC23`** | Mã hết hạn (`TORANOHETHAN`), chưa đến ngày (`TORANO2027`), hết lượt (`TORANOGIAMGIA50`) | Thư mục `05` -> `TC23.1`, `TC23.2`, `TC23.3` | `HTTP 400` (`code: 1029, 1028, 1026`) |

---

## 3. Cách Chạy Tự Động 21 Kịch Bản Với `checkout_data.csv`

1. Trước mỗi lần chạy hàng loạt, mở PowerShell reset dữ liệu chuẩn:
   ```powershell
   .\postman\seed-test-data.ps1
   ```
2. Trong Postman (chắc chắn đã bật Environment **`Ecommerce_Staging`**), nhấp chuột phải vào thư mục **`06. Collection Runner Tự Động (checkout_data.csv)`** -> chọn **Run**.
3. Tại mục **Data**, chọn file `postman/checkout_data.csv` (21 dòng dữ liệu phủ từ `TC02` đến `TC23.3`).
4. Nhấn **Run** để Postman tự động kiểm chứng `expectedStatus` và `expectedThanhTien` cho toàn bộ 21 kịch bản!
