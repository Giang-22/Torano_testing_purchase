-- ============================================================================
-- TORANO-SHOP: DỮ LIỆU TIỀN ĐIỀU KIỆN KIỂM THỬ CHỨC NĂNG MUA HÀNG (TC01 - TC23)
-- Độc lập 100%: Tự tạo bảng (nếu chưa chạy Spring Boot) và nạp/reset trạng thái
-- chuẩn cho tài khoản, sản phẩm, biến thể tồn kho, địa chỉ gợi ý & mã giảm giá.
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `danhmuc` (
  `ma_danh_muc` bigint NOT NULL AUTO_INCREMENT,
  `ten_danh_muc` varchar(255) NOT NULL,
  PRIMARY KEY (`ma_danh_muc`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mau` (
  `ma_mau` bigint NOT NULL AUTO_INCREMENT,
  `ten_mau` varchar(255) NOT NULL,
  PRIMARY KEY (`ma_mau`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `kichthuoc` (
  `ma_kich_thuoc` bigint NOT NULL AUTO_INCREMENT,
  `ten_kich_thuoc` varchar(255) NOT NULL,
  PRIMARY KEY (`ma_kich_thuoc`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sanpham` (
  `ma_san_pham` bigint NOT NULL AUTO_INCREMENT,
  `mo_ta` longtext,
  `ten_san_pham` varchar(255) NOT NULL,
  `thuong_hieu` varchar(255) DEFAULT NULL,
  `tinh_trang` enum('DANG_BAN','NGUNG_KINH_DOANH') DEFAULT NULL,
  `ma_danh_muc` bigint NOT NULL,
  PRIMARY KEY (`ma_san_pham`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hinhanh` (
  `ma_anh` bigint NOT NULL AUTO_INCREMENT,
  `duong_dan` varchar(500) NOT NULL,
  `ten_anh` varchar(255) DEFAULT NULL,
  `ma_san_pham` bigint NOT NULL,
  PRIMARY KEY (`ma_anh`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `chitietsanpham` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `don_gia` decimal(38,2) DEFAULT NULL,
  `so_luong_ton` int DEFAULT NULL,
  `tinh_trang` enum('DANG_BAN','NGUNG_KINH_DOANH') DEFAULT NULL,
  `ma_kich_thuoc` bigint NOT NULL,
  `ma_mau` bigint NOT NULL,
  `ma_san_pham` bigint NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `taikhoan` (
  `ma_tai_khoan` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) DEFAULT NULL,
  `loai_tai_khoan` enum('NGUOI_DUNG','NHAN_VIEN','QUAN_TRI') DEFAULT NULL,
  `mat_khau` varchar(255) NOT NULL,
  PRIMARY KEY (`ma_tai_khoan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `khachhang` (
  `ma_khach_hang` bigint NOT NULL AUTO_INCREMENT,
  `email` varchar(255) DEFAULT NULL,
  `ngay_sinh` date DEFAULT NULL,
  `so_dien_thoai` varchar(255) DEFAULT NULL,
  `ten_khach_hang` varchar(255) DEFAULT NULL,
  `ma_tai_khoan` bigint DEFAULT NULL,
  PRIMARY KEY (`ma_khach_hang`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `diachi` (
  `ma_dia_chi` bigint NOT NULL AUTO_INCREMENT,
  `dia_chi_cu_the` varchar(500) NOT NULL,
  `ma_khach_hang` bigint NOT NULL,
  PRIMARY KEY (`ma_dia_chi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `phuongthucthanhtoan` (
  `ma_phuong_thuc_thanh_toan` bigint NOT NULL AUTO_INCREMENT,
  `ten_phuong_thuc_thanh_toan` varchar(255) NOT NULL,
  PRIMARY KEY (`ma_phuong_thuc_thanh_toan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `phuongthucvanchuyen` (
  `ma_phuong_thuc_van_chuyen` bigint NOT NULL AUTO_INCREMENT,
  `phi_van_chuyen` decimal(38,2) NOT NULL,
  `ten_phuong_thuc_van_chuyen` varchar(255) NOT NULL,
  PRIMARY KEY (`ma_phuong_thuc_van_chuyen`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `giamgia` (
  `ma_giam_gia` bigint NOT NULL AUTO_INCREMENT,
  `ma_code` varchar(50) DEFAULT NULL,
  `gia_tri_giam` decimal(38,2) DEFAULT NULL,
  `loai_hinh_giam_gia` enum('GIA_TRI','PHAN_TRAM') DEFAULT NULL,
  `so_luong` int DEFAULT 100,
  `don_hang_toi_thieu` decimal(38,2) DEFAULT 0.00,
  `ngay_bat_dau` datetime(6) DEFAULT NULL,
  `ngay_ket_thuc` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`ma_giam_gia`),
  UNIQUE KEY `UK_giamgia_macode` (`ma_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `khuyenmai` (
  `ma_khuyen_mai` bigint NOT NULL AUTO_INCREMENT,
  `ngay_bat_dau` datetime(6) DEFAULT NULL,
  `ngay_ket_thuc` datetime(6) DEFAULT NULL,
  `ten_khuyen_mai` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`ma_khuyen_mai`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `chitietkhuyenmai` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `sale` decimal(38,2) DEFAULT NULL,
  `ma_khuyen_mai` bigint NOT NULL,
  `ma_san_pham` bigint NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `giohang` (
  `ma_gio_hang` bigint NOT NULL AUTO_INCREMENT,
  `tong_tien` decimal(38,2) NOT NULL,
  `ma_khach_hang` bigint NOT NULL,
  PRIMARY KEY (`ma_gio_hang`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `chitietgiohang` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `so_luong_mua` int NOT NULL,
  `chi_tiet_san_pham_id` bigint NOT NULL,
  `ma_gio_hang` bigint NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 1. Danh mục, Màu sắc, Kích thước nền
INSERT INTO `danhmuc` (`ma_danh_muc`, `ten_danh_muc`) VALUES
  (1, 'Áo Polo'),
  (2, 'Áo Sơ Mi'),
  (7, 'Quần Shorts')
ON DUPLICATE KEY UPDATE `ten_danh_muc` = VALUES(`ten_danh_muc`);

INSERT INTO `mau` (`ma_mau`, `ten_mau`) VALUES
  (1, 'Xám nhạt'),
  (2, 'Đen'),
  (5, 'Trắng kem'),
  (8, 'Hồng đất')
ON DUPLICATE KEY UPDATE `ten_mau` = VALUES(`ten_mau`);

INSERT INTO `kichthuoc` (`ma_kich_thuoc`, `ten_kich_thuoc`) VALUES
  (1, 'S'),
  (2, 'M'),
  (3, 'L'),
  (5, 'XXL'),
  (6, '29')
ON DUPLICATE KEY UPDATE `ten_kich_thuoc` = VALUES(`ten_kich_thuoc`);

-- 2. Sản phẩm & Hình ảnh minh họa phục vụ kiểm thử Mua hàng
INSERT INTO `sanpham` (`ma_san_pham`, `ten_san_pham`, `mo_ta`, `thuong_hieu`, `tinh_trang`, `ma_danh_muc`) VALUES
  (1, 'Áo polo trơn bo kẻ HSTP904', 'SMART SIGNATURE POLO - Áo polo nam phom dáng hiện đại phục vụ kiểm thử TC01, TC03, TC19-TC23.', 'TORANO', 'DANG_BAN', 1),
  (2, 'Áo polo dán seamless HSTP391', 'SMART EASE POLO - Sản phẩm phục vụ kiểm thử biến thể hết hàng TC05.', 'TORANO', 'DANG_BAN', 1),
  (3, 'Áo polo dán seamless HSTP305', 'SMART AIRY POLO - Sản phẩm phục vụ kiểm thử biên tồn kho TC06, TC07.', 'TORANO', 'DANG_BAN', 1),
  (30, 'Short khaki HSBK801', 'SMART COMFORT SHORTS - Sản phẩm phục vụ kiểm thử Mua ngay, Phí ship và VNPAY TC02, TC16, TC17.', 'TORANO', 'DANG_BAN', 7)
ON DUPLICATE KEY UPDATE
  `ten_san_pham` = VALUES(`ten_san_pham`),
  `tinh_trang` = VALUES(`tinh_trang`),
  `ma_danh_muc` = VALUES(`ma_danh_muc`);

INSERT INTO `hinhanh` (`ma_anh`, `duong_dan`, `ten_anh`, `ma_san_pham`) VALUES
  (1, 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052318/torano_products/f1f9ptpvb4bgrzvfnd2r.png', 'Áo polo trơn bo kẻ HSTP904', 1),
  (6, 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052318/torano_products/nkrb8v6wtyoivuc4agdd.png', 'Áo polo dán seamless HSTP391', 2),
  (11, 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052322/torano_products/gflscibbo0jw8lkkycv4.png', 'Áo polo dán seamless HSTP305', 3),
  (146, 'https://res.cloudinary.com/pbhco4hv/image/upload/v1794052386/torano_products/p5ydwoqaltnia6sfodu0.png', 'Short khaki HSBK801', 30)
ON DUPLICATE KEY UPDATE
  `duong_dan` = VALUES(`duong_dan`),
  `ma_san_pham` = VALUES(`ma_san_pham`);

-- 3. Các biến thể sản phẩm với số lượng tồn kho chuẩn hóa theo Testcase.docx
INSERT INTO `chitietsanpham` (`id`, `don_gia`, `so_luong_ton`, `tinh_trang`, `ma_kich_thuoc`, `ma_mau`, `ma_san_pham`) VALUES
  (1, 449000.00, 80, 'DANG_BAN', 1, 1, 1),
  (25, 449000.00, 0, 'DANG_BAN', 5, 5, 2),
  (51, 650000.00, 2, 'DANG_BAN', 1, 8, 3),
  (53, 650000.00, 1, 'DANG_BAN', 3, 8, 3),
  (409, 449000.00, 11, 'DANG_BAN', 6, 2, 30)
ON DUPLICATE KEY UPDATE
  `don_gia` = VALUES(`don_gia`),
  `so_luong_ton` = VALUES(`so_luong_ton`),
  `tinh_trang` = VALUES(`tinh_trang`),
  `ma_kich_thuoc` = VALUES(`ma_kich_thuoc`),
  `ma_mau` = VALUES(`ma_mau`),
  `ma_san_pham` = VALUES(`ma_san_pham`);

-- 4. Chương trình khuyến mãi 20% cho HSTP904 (449.000đ -> 359.200đ)
INSERT INTO `khuyenmai` (`ma_khuyen_mai`, `ten_khuyen_mai`, `ngay_bat_dau`, `ngay_ket_thuc`) VALUES
  (1, 'SIÊU SALE MÙA HÈ - GIẢM 20% TOÀN BỘ POLO & SƠ MI', '2026-05-01 00:00:00', '2027-12-31 23:59:59')
ON DUPLICATE KEY UPDATE
  `ngay_bat_dau` = VALUES(`ngay_bat_dau`),
  `ngay_ket_thuc` = VALUES(`ngay_ket_thuc`);

INSERT INTO `chitietkhuyenmai` (`id`, `sale`, `ma_khuyen_mai`, `ma_san_pham`) VALUES
  (1, 20.00, 1, 1),
  (2, 20.00, 1, 2),
  (3, 20.00, 1, 3)
ON DUPLICATE KEY UPDATE
  `sale` = VALUES(`sale`),
  `ma_khuyen_mai` = VALUES(`ma_khuyen_mai`),
  `ma_san_pham` = VALUES(`ma_san_pham`);

-- 5. Tài khoản khách hàng kiểm thử (mật khẩu chung: 123456)
INSERT INTO `taikhoan` (`ma_tai_khoan`, `email`, `mat_khau`, `loai_tai_khoan`) VALUES
  (1, 'admin@torano.vn', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'QUAN_TRI'),
  (5, 'hoangnam.hn@gmail.com', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'NGUOI_DUNG'),
  (8, 'thanhhang.pham@gmail.com', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'NGUOI_DUNG'),
  (9010, 'hocq@gmail.com', '$2a$10$EblZqNptyYvcLm/VwDCVAuBjzZOI7khzdyGPBr08PpIi0na624b8.', 'NGUOI_DUNG')
ON DUPLICATE KEY UPDATE
  `email` = VALUES(`email`),
  `mat_khau` = VALUES(`mat_khau`),
  `loai_tai_khoan` = VALUES(`loai_tai_khoan`);

INSERT INTO `khachhang` (`ma_khach_hang`, `ten_khach_hang`, `email`, `so_dien_thoai`, `ngay_sinh`, `ma_tai_khoan`) VALUES
  (1, 'Nguyễn Hoàng Nam', 'hoangnam.hn@gmail.com', '0987654321', '1999-06-15', 5),
  (4, 'Phạm Thanh Hằng', 'thanhhang.pham@gmail.com', '0934567890', '2001-09-20', 8),
  (9010, 'Hồ Cảnh Quý', 'hocq@gmail.com', '0987111222', '2004-01-01', 9010)
ON DUPLICATE KEY UPDATE
  `ten_khach_hang` = VALUES(`ten_khach_hang`),
  `email` = VALUES(`email`),
  `so_dien_thoai` = VALUES(`so_dien_thoai`),
  `ma_tai_khoan` = VALUES(`ma_tai_khoan`);

-- 6. Địa chỉ lưu sẵn cho TC09 (Gợi ý địa chỉ của hoangnam.hn@gmail.com)
INSERT INTO `diachi` (`ma_dia_chi`, `dia_chi_cu_the`, `ma_khach_hang`) VALUES
  (1, 'Số 18 Phố Tràng Tiền, Phường Tràng Tiền, Quận Hoàn Kiếm, Hà Nội', 1),
  (2, 'Tòa Charmvit Tower, 117 Trần Duy Hưng, Phường Trung Hòa, Quận Cầu Giấy, Hà Nội', 1)
ON DUPLICATE KEY UPDATE
  `dia_chi_cu_the` = VALUES(`dia_chi_cu_the`),
  `ma_khach_hang` = VALUES(`ma_khach_hang`);

-- 7. Giỏ hàng chuẩn bị sẵn cho TC01 (hocq@gmail.com) & Giỏ trống cho TC04 (thanhhang.pham@gmail.com)
INSERT INTO `giohang` (`ma_gio_hang`, `ma_khach_hang`, `tong_tien`) VALUES
  (4, 4, 0.00),
  (9010, 9010, 718400.00)
ON DUPLICATE KEY UPDATE
  `ma_khach_hang` = VALUES(`ma_khach_hang`),
  `tong_tien` = VALUES(`tong_tien`);

DELETE FROM `chitietgiohang` WHERE `ma_gio_hang` IN (4, 9010);
DELETE ctg FROM `chitietgiohang` ctg
JOIN `giohang` gh ON gh.`ma_gio_hang` = ctg.`ma_gio_hang`
JOIN `khachhang` kh ON kh.`ma_khach_hang` = gh.`ma_khach_hang`
WHERE kh.`ma_tai_khoan` = 8;

INSERT INTO `chitietgiohang` (`id`, `ma_gio_hang`, `chi_tiet_san_pham_id`, `so_luong_mua`) VALUES
  (9010, 9010, 1, 2);

-- 8. Phương thức vận chuyển & Phương thức thanh toán (TC16, TC17)
INSERT INTO `phuongthucvanchuyen` (`ma_phuong_thuc_van_chuyen`, `ten_phuong_thuc_van_chuyen`, `phi_van_chuyen`) VALUES
  (1, 'Giao hàng tiêu chuẩn (2-4 ngày)', 30000.00),
  (2, 'Giao hàng hỏa tốc nội thành (2-4 giờ)', 50000.00),
  (3, 'Giao hàng tiết kiệm ViettelPost (3-5 ngày)', 25000.00)
ON DUPLICATE KEY UPDATE
  `ten_phuong_thuc_van_chuyen` = VALUES(`ten_phuong_thuc_van_chuyen`),
  `phi_van_chuyen` = VALUES(`phi_van_chuyen`);

INSERT INTO `phuongthucthanhtoan` (`ma_phuong_thuc_thanh_toan`, `ten_phuong_thuc_thanh_toan`) VALUES
  (1, 'Thanh toán khi nhận hàng (COD)'),
  (2, 'Chuyển khoản Ngân hàng (VietQR)'),
  (3, 'Ví điện tử VNPAY'),
  (4, 'Thẻ Quốc Tế (Visa / Mastercard)')
ON DUPLICATE KEY UPDATE
  `ten_phuong_thuc_thanh_toan` = VALUES(`ten_phuong_thuc_thanh_toan`);

-- 9. Hệ thống Mã giảm giá Voucher (TC01, TC02, TC19 - TC23)
INSERT INTO `giamgia` (`ma_giam_gia`, `ma_code`, `gia_tri_giam`, `loai_hinh_giam_gia`, `so_luong`, `don_hang_toi_thieu`, `ngay_bat_dau`, `ngay_ket_thuc`) VALUES
  (2, 'TORANO50K', 50000.00, 'GIA_TRI', 100, 400000.00, '2026-01-01 00:00:00', '2027-12-31 23:59:59'),
  (7, 'TORANOGIAMGIA50', 50.00, 'PHAN_TRAM', 0, 600000.00, '2026-01-01 00:00:00', '2027-12-31 23:59:59'),
  (8, 'TORANO2027', 20000.00, 'GIA_TRI', 100, 200000.00, '2027-01-01 00:00:00', '2027-12-31 23:59:59'),
  (9, 'TORANOHETHAN', 20000.00, 'GIA_TRI', 100, 200000.00, '2026-01-01 00:00:00', '2026-10-31 23:59:59')
ON DUPLICATE KEY UPDATE
  `ma_code` = VALUES(`ma_code`),
  `gia_tri_giam` = VALUES(`gia_tri_giam`),
  `loai_hinh_giam_gia` = VALUES(`loai_hinh_giam_gia`),
  `so_luong` = VALUES(`so_luong`),
  `don_hang_toi_thieu` = VALUES(`don_hang_toi_thieu`),
  `ngay_bat_dau` = VALUES(`ngay_bat_dau`),
  `ngay_ket_thuc` = VALUES(`ngay_ket_thuc`);

SET FOREIGN_KEY_CHECKS = 1;
