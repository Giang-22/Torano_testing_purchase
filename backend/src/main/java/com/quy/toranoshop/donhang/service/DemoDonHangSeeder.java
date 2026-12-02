package com.quy.toranoshop.donhang.service;

import com.quy.toranoshop.chitietdonhang.entity.ChiTietDonHang;
import com.quy.toranoshop.chitietdonhang.repository.ChiTietDonHangRepository;
import com.quy.toranoshop.chitietsanpham.entity.ChiTietSanPham;
import com.quy.toranoshop.chitietsanpham.repository.ChiTietSanPhamRepository;
import com.quy.toranoshop.danhmuc.entity.DanhMuc;
import com.quy.toranoshop.danhmuc.repository.DanhMucRepository;
import com.quy.toranoshop.diachi.entity.DiaChi;
import com.quy.toranoshop.diachi.repository.DiaChiRepository;
import com.quy.toranoshop.donhang.entity.DonHang;
import com.quy.toranoshop.donhang.repository.DonHangRepository;
import com.quy.toranoshop.enums.TrangThaiDonHang;
import com.quy.toranoshop.enums.TrangThaiThanhToan;
import com.quy.toranoshop.khachhang.entity.KhachHang;
import com.quy.toranoshop.khachhang.repository.KhachHangRepository;
import com.quy.toranoshop.kichthuoc.entity.KichThuoc;
import com.quy.toranoshop.kichthuoc.repository.KichThuocRepository;
import com.quy.toranoshop.mau.entity.Mau;
import com.quy.toranoshop.mau.repository.MauRepository;
import com.quy.toranoshop.phuongthucthanhtoan.entity.PhuongThucThanhToan;
import com.quy.toranoshop.phuongthucthanhtoan.repository.PhuongThucThanhToanRepository;
import com.quy.toranoshop.phuongthucvanchuyen.entity.PhuongThucVanChuyen;
import com.quy.toranoshop.phuongthucvanchuyen.repository.PhuongThucVanChuyenRepository;
import com.quy.toranoshop.sanpham.entity.SanPham;
import com.quy.toranoshop.sanpham.repository.SanPhamRepository;
import com.quy.toranoshop.enums.TinhTrang;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DemoDonHangSeeder {

    private final DonHangRepository donHangRepository;
    private final ChiTietDonHangRepository chiTietDonHangRepository;
    private final ChiTietSanPhamRepository chiTietSanPhamRepository;
    private final SanPhamRepository sanPhamRepository;
    private final DanhMucRepository danhMucRepository;
    private final MauRepository mauRepository;
    private final KichThuocRepository kichThuocRepository;
    private final KhachHangRepository khachHangRepository;
    private final DiaChiRepository diaChiRepository;
    private final PhuongThucThanhToanRepository phuongThucThanhToanRepository;
    private final PhuongThucVanChuyenRepository phuongThucVanChuyenRepository;

    @Transactional
    public void seedIfEmpty() {
        if (donHangRepository.count() > 0) {
            return;
        }

        List<PhuongThucThanhToan> paymentMethods = phuongThucThanhToanRepository.findAll();
        if (paymentMethods.isEmpty()) {
            paymentMethods = List.of(
                    phuongThucThanhToanRepository.save(PhuongThucThanhToan.builder()
                            .tenPhuongThucThanhToan("Thanh toán khi nhận hàng (demo)").build()),
                    phuongThucThanhToanRepository.save(PhuongThucThanhToan.builder()
                            .tenPhuongThucThanhToan("Chuyển khoản (demo)").build()));
        }

        List<PhuongThucVanChuyen> shippingMethods = phuongThucVanChuyenRepository.findAll();
        if (shippingMethods.isEmpty()) {
            shippingMethods = List.of(
                    phuongThucVanChuyenRepository.save(PhuongThucVanChuyen.builder()
                            .tenPhuongThucVanChuyen("Giao hàng tiêu chuẩn (demo)")
                            .phiVanChuyen(new BigDecimal("30000")).build()),
                    phuongThucVanChuyenRepository.save(PhuongThucVanChuyen.builder()
                            .tenPhuongThucVanChuyen("Giao hàng nhanh (demo)")
                            .phiVanChuyen(new BigDecimal("45000")).build()));
        }

        List<ChiTietSanPham> variants = chiTietSanPhamRepository.findAll().stream()
                .filter(variant -> variant.getSoLuongTon() != null && variant.getSoLuongTon() > 0)
                .filter(variant -> variant.getDonGia() != null)
                .toList();

        if (variants.isEmpty()) {
            DanhMuc category = danhMucRepository.findAll().stream().findFirst()
                    .orElseGet(() -> danhMucRepository.save(DanhMuc.builder()
                            .tenDanhMuc("Demo đơn hàng").build()));
            Mau color = mauRepository.findAll().stream().findFirst()
                    .orElseGet(() -> mauRepository.save(Mau.builder().tenMau("Trắng demo").build()));
            KichThuoc size = kichThuocRepository.findAll().stream().findFirst()
                    .orElseGet(() -> kichThuocRepository.save(KichThuoc.builder().tenKichThuoc("M").build()));
            SanPham product = sanPhamRepository.save(SanPham.builder()
                    .tenSanPham("Áo thun Torano - sản phẩm demo")
                    .thuongHieu("TORANO")
                    .moTa("Sản phẩm mẫu được tạo để kiểm thử thao tác quản lý đơn hàng.")
                    .tinhTrang(TinhTrang.DANG_BAN)
                    .danhMuc(category)
                    .build());
            variants = List.of(chiTietSanPhamRepository.save(ChiTietSanPham.builder()
                    .sanPham(product)
                    .mau(color)
                    .kichThuoc(size)
                    .soLuongTon(20)
                    .donGia(new BigDecimal("345000"))
                    .tinhTrang(TinhTrang.DANG_BAN)
                    .build()));
        }

        String[][] customers = {
                {"Nguyễn Văn An", "0901000001", "an.demo@example.com", "14 Minh Khai, Hà Nội"},
                {"Trần Thị Bình", "0901000002", "binh.demo@example.com", "06 Xuân Giang, Hà Nội"},
                {"Lê Văn Cường", "0901000003", "cuong.demo@example.com", "23 Từ Hoàng, Hà Nội"},
                {"Phạm Minh Dũng", "0901000004", "dung.demo@example.com", "88 Cầu Giấy, Hà Nội"}
        };
        TrangThaiDonHang[] statuses = {
                TrangThaiDonHang.CHO_XAC_NHAN,
                TrangThaiDonHang.CHO_XAC_NHAN,
                TrangThaiDonHang.DANG_GIAO,
                TrangThaiDonHang.HOAN_THANH
        };
        TrangThaiThanhToan[] paymentStatuses = {
                TrangThaiThanhToan.CHUA_THANH_TOAN,
                TrangThaiThanhToan.DA_THANH_TOAN,
                TrangThaiThanhToan.DA_THANH_TOAN,
                TrangThaiThanhToan.DA_THANH_TOAN
        };

        for (int index = 0; index < customers.length; index++) {
            ChiTietSanPham variant = variants.stream()
                    .filter(item -> item.getSoLuongTon() > 0)
                    .findFirst()
                    .orElse(null);
            if (variant == null) {
                break;
            }

            String[] customerData = customers[index];
            KhachHang customer = khachHangRepository.save(KhachHang.builder()
                    .tenKhachHang(customerData[0])
                    .soDienThoai(customerData[1])
                    .email(customerData[2])
                    .build());
            DiaChi address = diaChiRepository.save(DiaChi.builder()
                    .khachHang(customer)
                    .diaChiCuThe(customerData[3])
                    .build());

            PhuongThucVanChuyen shipping = shippingMethods.get(index % shippingMethods.size());
            BigDecimal shippingFee = shipping.getPhiVanChuyen() != null ? shipping.getPhiVanChuyen() : BigDecimal.ZERO;
            BigDecimal itemPrice = variant.getDonGia();
            DonHang order = donHangRepository.save(DonHang.builder()
                    .ngayLap(LocalDateTime.now().minusDays(index))
                    .ghiChu("DEMO_ADMIN_ORDER - dữ liệu mẫu")
                    .thanhTien(itemPrice.add(shippingFee))
                    .trangThai(statuses[index])
                    .trangThaiThanhToan(paymentStatuses[index])
                    .khachHang(customer)
                    .diaChi(address)
                    .phuongThucThanhToan(paymentMethods.get(index % paymentMethods.size()))
                    .phuongThucVanChuyen(shipping)
                    .build());

            chiTietDonHangRepository.save(ChiTietDonHang.builder()
                    .donHang(order)
                    .chiTietSanPham(variant)
                    .soLuong(1)
                    .giaBan(itemPrice)
                    .build());
            variant.setSoLuongTon(variant.getSoLuongTon() - 1);
            chiTietSanPhamRepository.save(variant);
        }
    }
}
