# Torano-Shop — Bộ Kiểm Thử Chức Năng Mua Hàng (Purchase Flow Testing)

Repository này lưu trữ mã nguồn thực thi hệ thống **Torano-Shop** (Spring Boot + React + MySQL) cùng trọn bộ **tài nguyên kiểm thử tự động & bán tự động** được thiết kế chuyên biệt cho **Use Case Mua hàng (`TC01` – `TC23`)**.

---

## 1. Cấu Trúc Dự Án & Phân Hệ Tài Nguyên Kiểm Thử

Toàn bộ tài nguyên kiểm thử được tổ chức theo từng nhóm chức năng nghiệp vụ của luồng Mua hàng để dễ dàng tra cứu, chạy độc lập từng phần hoặc chạy tự động hàng loạt:

```text
Torano_testing_purchase/
├── backend/                                        # Mã nguồn Backend Spring Boot (REST API cổng 8080 & cấu hình Docker MySQL)
├── frontend/                                       # Mã nguồn Frontend React + Vite (Giao diện người dùng cổng 5173)
├── purchase-testing/                               # TRỌN BỘ TÀI NGUYÊN KIỂM THỬ USE CASE MUA HÀNG
│   ├── 01-database-fixtures/                       # Khởi tạo & Khôi phục dữ liệu tiền điều kiện (Pre-conditions)
│   │   ├── purchase_preconditions.sql              # Script SQL độc lập tạo bảng & nạp chuẩn dữ liệu cho TC01 - TC23
│   │   └── reset-purchase-fixtures.ps1             # Script tự động nạp / reset lại tồn kho & lượt voucher trước khi test
│   ├── 02-postman-environments/                    # Cấu hình biến môi trường kiểm thử
│   │   └── Ecommerce_Staging.postman_environment.json
│   ├── 03-functional-test-suites/                  # Các bộ Test Suite phân tách theo 5 nhóm chức năng Mua hàng
│   │   ├── Full_Purchase_Flow_TC01_TC23.postman_collection.json          # Bộ tổng hợp đầy đủ (TC01 - TC23)
│   │   ├── 01_Cart_And_Direct_Checkout_TC01_TC04.postman_collection.json # Nhóm 1: Mua qua Giỏ hàng, Mua ngay & Xác thực
│   │   ├── 02_Inventory_And_Quantity_Boundary_TC05_TC08.postman_collection.json # Nhóm 2: Tồn kho & Biên số lượng
│   │   ├── 03_Address_Suggestion_Validation_Invoice_TC09_TC15.postman_collection.json # Nhóm 3: Gợi ý địa chỉ, Validate & Hóa đơn
│   │   ├── 04_Shipping_Fee_And_Online_Payment_TC16_TC18.postman_collection.json # Nhóm 4: Phí vận chuyển & VNPAY/VietQR
│   │   └── 05_Voucher_Discount_Validation_TC19_TC23.postman_collection.json # Nhóm 5: Áp dụng & Ràng buộc Mã giảm giá
│   ├── 04-data-driven-runner/                      # Kiểm thử tự động hướng dữ liệu (Data-Driven Testing)
│   │   ├── 06_Automated_CSV_Runner.postman_collection.json
│   │   └── purchase_checkout_scenarios.csv         # 21 dòng dữ liệu kịch bản kiểm thử tự động (Input + Expected Output)
│   └── 05-test-specification/                      # Đặc tả thiết kế Test Case & Ma trận truy vết
│       └── PURCHASE_TEST_DESIGN_TC01_TC23.md       # Đối chiếu chi tiết từng Test Case từ TC01 đến TC23
└── postman/                                        # Hỗ trợ mở trực tiếp bằng Postman Desktop (Local View / Native Git)
    ├── collections/
    └── environments/
```

---

## 2. Yêu Cầu Môi Trường

- **Docker Desktop** (dùng để khởi chạy container `torano-mysql` MySQL 8.0 ở cổng `3307` và phpMyAdmin ở cổng `8082`)
- **JDK 17+** (khởi chạy Backend Spring Boot qua Maven Wrapper `mvnw.cmd` có sẵn)
- **Node.js 18+** *(tùy chọn, dùng khi kiểm thử kết hợp giao diện Web UI React)*
- **Postman Desktop** (phiên bản v11/v12+) hoặc **Newman CLI**

---

## 3. Hướng Dẫn Khởi Chạy Hệ Thống & Nạp Dữ Liệu Tiền Điều Kiện

### Bước 1: Khởi động Database MySQL & Backend Spring Boot
Mở **PowerShell** tại thư mục gốc của dự án và chạy:

```powershell
.\backend\start-backend.ps1
```

Script trên sẽ tự động:
1. Khởi tạo container `torano-mysql` và chờ trạng thái `healthy`.
2. Giải phóng cổng `8080` (nếu đang bận) và khởi chạy Spring Boot tại `http://localhost:8080`.

### Bước 2: Nạp (hoặc Reset) dữ liệu kiểm thử chuẩn `TC01` – `TC23`
Mở một cửa sổ **PowerShell thứ hai** tại thư mục gốc và chạy:

```powershell
.\purchase-testing\01-database-fixtures\reset-purchase-fixtures.ps1
```

> **Mẹo**: Bất cứ khi nào bạn chạy xong các kịch bản làm thay đổi số lượng tồn kho hoặc lượt dùng mã giảm giá, chỉ cần chạy lại lệnh `reset-purchase-fixtures.ps1` để khôi phục toàn bộ CSDL về đúng trạng thái tiền điều kiện ban đầu trong 1 giây.
> *(Ngoài ra có thể nạp thủ công file `purchase-testing/01-database-fixtures/purchase_preconditions.sql` qua phpMyAdmin tại `http://localhost:8082`).*

### Bước 3 *(Tùy chọn)*: Khởi chạy giao diện Frontend React để kiểm thử UI
Nếu cần kiểm thử kết hợp trên trình duyệt cho các kịch bản giao diện (`TC08`, `TC15`, `TC18`):

```powershell
cd frontend
npm install
npm run dev
```

Truy cập giao diện cửa hàng tại `http://localhost:5173`.

---

## 4. Hướng Dẫn Thực Thi Kiểm Thử Trên Postman

### Phương thức A: Mở trực tiếp bằng Postman v12 (Local View / Native Git)
1. Mở **Postman Desktop** -> kết nối tới thư mục dự án `Torano_testing_purchase`.
2. Postman tự động nhận diện bộ Collection trong `postman/collections/` và môi trường trong `postman/environments/`.
3. Ở góc trên bên phải Postman, chọn kích hoạt Environment **`Ecommerce_Staging`**.

### Phương thức B: Import trực tiếp các bộ Test Suite JSON theo chức năng
1. Mở **Postman** -> nhấn **`Ctrl + O`** (**Import**).
2. Chọn file môi trường:
   - `purchase-testing/02-postman-environments/Ecommerce_Staging.postman_environment.json`
3. Chọn import bộ tổng hợp hoặc từng bộ chức năng riêng lẻ trong `purchase-testing/03-functional-test-suites/`:
   - Chạy toàn diện: `Full_Purchase_Flow_TC01_TC23.postman_collection.json`
   - Hoặc kiểm thử theo từng phân hệ chức năng từ `01_Cart_And_Direct_Checkout...` đến `05_Voucher_Discount_Validation...`
4. Chọn Environment **`Ecommerce_Staging`** -> bấm **Send** lần lượt từng request và mở tab **`Test Results`** ở khung phản hồi bên dưới để xem kết quả kiểm chứng tự động (`PASS` / `FAIL`).

### Phương thức C: Chạy tự động hàng loạt 21 kịch bản bằng CSV (Collection Runner)
1. Chạy lại `.\purchase-testing\01-database-fixtures\reset-purchase-fixtures.ps1` để đảm bảo tồn kho ở trạng thái gốc.
2. Trên Postman, nhấp chuột phải vào thư mục **`06. Collection Runner Tự Động (checkout_data.csv)`** *(hoặc import suite `purchase-testing/04-data-driven-runner/06_Automated_CSV_Runner.postman_collection.json`)* -> chọn **Run**.
3. Tại mục **Data File**, nhấn **Select File** và chọn:
   - `purchase-testing/04-data-driven-runner/purchase_checkout_scenarios.csv`
4. Nhấn **Run** để hệ thống tự động thực thi liên tiếp **21 kịch bản** và đối chiếu mã trạng thái HTTP (`expectedStatus`) cùng tổng tiền thanh toán (`expectedThanhTien`).

*(Nếu cài đặt sẵn `newman`, bạn cũng có thể chạy tự động bằng dòng lệnh)*:
```powershell
npx newman run ".\purchase-testing\04-data-driven-runner\06_Automated_CSV_Runner.postman_collection.json" `
  -e ".\purchase-testing\02-postman-environments\Ecommerce_Staging.postman_environment.json" `
  -d ".\purchase-testing\04-data-driven-runner\purchase_checkout_scenarios.csv"
```

---

## 5. Tài Khoản & Dữ Liệu Nền Phục Vụ Kiểm Thử

| Nhóm dữ liệu | Định danh / Mã | Thông tin cấu hình chuẩn | Kịch bản sử dụng |
| :--- | :--- | :--- | :--- |
| **Tài khoản mua hàng chính** | `hocq@gmail.com` / `123456` | Có sẵn **2 áo `HSTP904`** (`718.400đ`) trong giỏ hàng | `TC01`, `TC02`, `TC05`–`TC08`, `TC10`–`TC23` |
| **Tài khoản giỏ hàng trống** | `thanhhang.pham@gmail.com` / `123456` | Giỏ hàng rỗng (`0` sản phẩm) | `TC04` |
| **Tài khoản gợi ý địa chỉ** | `hoangnam.hn@gmail.com` / `123456` | Có sẵn 2 địa chỉ: *Phố Tràng Tiền* & *Charmvit Tower* | `TC09` |
| **Áo polo trơn bo kẻ HSTP904** | `CTSP id = 1` (Xám nhạt, Size S) | Giá gốc `449.000đ`, KM `-20%` còn **`359.200đ`**, tồn `80` | `TC01`, `TC03`, `TC19`–`TC23` |
| **Short khaki HSBK801** | `CTSP id = 409` (Đen, Size 29) | Giá **`449.000đ`**, không KM, **`tồn kho = 11`** | `TC02`, `TC16`, `TC17` |
| **Áo polo HSTP391 (Hết hàng)** | `CTSP id = 25` | **`tồn kho = 0`** | `TC05` |
| **Áo polo HSTP305 (Size S)** | `CTSP id = 51` (Hồng đất, Size S) | Giá `650.000đ`, **`tồn kho = 2`** | `TC06` (nhập SL `10` vượt kho) |
| **Áo polo HSTP305 (Size L)** | `CTSP id = 53` (Hồng đất, Size L) | Giá `650.000đ`, **`tồn kho = 1`** | `TC07` (mua vét cạn biên `1 = 1`) |
| **Phương thức vận chuyển** | `id = 1, 2, 3` | Tiêu chuẩn (`+30k`), Hỏa tốc (`+50k`), Tiết kiệm (`+25k`) | `TC16` |
| **Phương thức thanh toán** | `id = 1, 2, 3` | COD (`1`), VietQR (`2`), Ví điện tử VNPAY (`3`) | `TC17`, `TC18` |
| **Hệ thống Voucher** | `TORANO50K`, `TORANOHETHAN`, `TORANO2027`, `TORANOGIAMGIA50` | Hợp lệ (`-50k` đơn từ `400k`) / Hết hạn / Chưa đến ngày / Hết lượt | `TC01`, `TC02`, `TC19`–`TC23` |

---

## 6. Danh Mục 23 Kịch Bản Kiểm Thử (`TC01` – `TC23`)

| Phân hệ chức năng | Mã TC | Nội dung kiểm thử | Phương thức kiểm thử |
| :--- | :--- | :--- | :--- |
| **1. Giỏ hàng, Mua ngay & Xác thực** | `TC01` | Mua hàng thành công qua Giỏ hàng (`HSTP904` x 2 + `TORANO50K` -> `698.400đ`) | Postman Suite 01 + Web UI |
| | `TC02` | Mua hàng trực tiếp ("Mua ngay") từ Chi tiết sản phẩm (`HSBK801` x 2 -> `878.000đ`) | Postman Suite 01 + CSV |
| | `TC03` | Chặn thao tác Mua ngay / Thêm giỏ hàng khi chưa đăng nhập (`HTTP 401`) | Postman Suite 01 + Web UI |
| | `TC04` | Kiểm tra hiển thị và dữ liệu khi Giỏ hàng trống (`tongSoLuong = 0`) | Postman Suite 01 + Web UI |
| **2. Tồn kho & Biên số lượng** | `TC05` | Chặn mua khi biến thể sản phẩm có tồn kho bằng `0` (`CTSP id = 25`) | Postman Suite 02 + CSV |
| | `TC06` | Cảnh báo khi nhập số lượng vượt quá tồn kho (`tồn = 2`, `mua = 10` -> `HTTP 400`) | Postman Suite 02 + CSV |
| | `TC07` | Đặt hàng thành công tại biên tối đa tồn kho (`tồn = 1`, `mua = 1` -> tồn về `0`) | Postman Suite 02 + Web UI |
| | `TC08` | Kiểm tra nhập số lượng không hợp lệ (số âm `-5`, chuỗi chữ `"abc"`) | Postman Suite 02 + Web UI |
| **3. Địa chỉ, Validate & Hóa đơn** | `TC09` | Đặt hàng thành công bằng tính năng "Gợi ý địa chỉ" đã lưu | Postman Suite 03 + Web UI |
| | `TC10` | Từ chối đặt hàng khi bỏ trống các trường thông tin giao hàng bắt buộc | Postman Suite 03 + CSV |
| | `TC11` | Từ chối đặt hàng khi Số điện thoại không đủ 10 chữ số (`"098765"`) | Postman Suite 03 + CSV |
| | `TC12` | Từ chối đặt hàng khi Email sai định dạng (`"abc@"`, `"khachhang.gmail.com"`) | Postman Suite 03 + CSV |
| | `TC13` | Đặt hàng thành công khi để trống các trường không bắt buộc (Email, Ghi chú, Voucher) | Postman Suite 03 + CSV |
| | `TC14` | Đặt hàng kèm tùy chọn "Xuất hóa đơn công ty" (lưu chuẩn vào cột `ghi_chu`) | Postman Suite 03 + CSV |
| | `TC15` | Làm mới dropdown Quận/Huyện & Phường/Xã khi thay đổi Tỉnh/Thành phố | Web UI (`localhost:5173`) |
| **4. Vận chuyển & Thanh toán Online** | `TC16` | Cập nhật phí ship và tổng thanh toán theo 3 phương thức (`+30k`, `+50k`, `+25k`) | Postman Suite 04 + CSV |
| | `TC17` | Đặt hàng thành công với Ví điện tử VNPAY (`479.000đ`, mã `OW1-xxxxxx`, `DA_THANH_TOAN`) | Postman Suite 04 + CSV |
| | `TC18` | Đóng hộp thoại mã QR (VietQR / VNPAY) trước khi xác nhận không sinh đơn mới | Web UI + Postman Suite 04 |
| **5. Mã giảm giá (Voucher)** | `TC19` | Áp dụng thành công mã `TORANO50K` (chỉ trừ tiền hàng, trừ 1 lượt sử dụng) | Postman Suite 05 + CSV |
| | `TC20` | Gỡ bỏ mã giảm giá, tổng thanh toán khôi phục về `748.400đ` | Postman Suite 05 + CSV |
| | `TC21` | Từ chối mã giảm giá để trống hoặc không tồn tại (`"TORANO99999"`) | Postman Suite 05 + CSV |
| | `TC22` | Từ chối mã `TORANO50K` khi đơn hàng chưa đạt tối thiểu `400.000đ` (`359.200đ`) | Postman Suite 05 + CSV |
| | `TC23` | Từ chối mã hết hạn (`TORANOHETHAN`), chưa đến ngày (`TORANO2027`), hết lượt (`TORANOGIAMGIA50`) | Postman Suite 05 + CSV |

Chi tiết đặc tả từng bước và mã phản hồi xem thêm tại [`purchase-testing/05-test-specification/PURCHASE_TEST_DESIGN_TC01_TC23.md`](./purchase-testing/05-test-specification/PURCHASE_TEST_DESIGN_TC01_TC23.md).
