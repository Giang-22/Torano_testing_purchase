package com.quy.toranoshop.donhang.service;

import com.quy.toranoshop.chitietkhuyenmai.entity.ChiTietKhuyenMai;
import com.quy.toranoshop.chitietkhuyenmai.repository.ChiTietKhuyenMaiRepository;
import com.quy.toranoshop.chitietdonhang.dto.ChiTietDonHangResponse;
import com.quy.toranoshop.chitietdonhang.entity.ChiTietDonHang;
import com.quy.toranoshop.chitietdonhang.repository.ChiTietDonHangRepository;
import com.quy.toranoshop.chitietgiohang.entity.ChiTietGioHang;
import com.quy.toranoshop.chitietgiohang.repository.ChiTietGioHangRepository;
import com.quy.toranoshop.chitietsanpham.entity.ChiTietSanPham;
import com.quy.toranoshop.chitietsanpham.repository.ChiTietSanPhamRepository;
import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.diachi.entity.DiaChi;
import com.quy.toranoshop.diachi.repository.DiaChiRepository;
import com.quy.toranoshop.donhang.dto.DonHangItemRequest;
import com.quy.toranoshop.donhang.dto.DonHangAdminFilterRequest;
import com.quy.toranoshop.donhang.dto.DonHangRequest;
import com.quy.toranoshop.donhang.dto.DonHangResponse;
import com.quy.toranoshop.donhang.entity.DonHang;
import com.quy.toranoshop.donhang.repository.DonHangRepository;
import com.quy.toranoshop.enums.ErrorCode;
import com.quy.toranoshop.enums.LoaiHinhGiamGia;
import com.quy.toranoshop.enums.TrangThaiDonHang;
import com.quy.toranoshop.enums.TrangThaiThanhToan;
import com.quy.toranoshop.giamgia.entity.GiamGia;
import com.quy.toranoshop.giamgia.repository.GiamGiaRepository;
import com.quy.toranoshop.giohang.entity.GioHang;
import com.quy.toranoshop.giohang.repository.GioHangRepository;
import com.quy.toranoshop.hinhanh.entity.HinhAnh;
import com.quy.toranoshop.hinhanh.repository.HinhAnhRepository;
import com.quy.toranoshop.khachhang.entity.KhachHang;
import com.quy.toranoshop.khachhang.repository.KhachHangRepository;
import com.quy.toranoshop.phuongthucthanhtoan.entity.PhuongThucThanhToan;
import com.quy.toranoshop.phuongthucthanhtoan.repository.PhuongThucThanhToanRepository;
import com.quy.toranoshop.phuongthucvanchuyen.entity.PhuongThucVanChuyen;
import com.quy.toranoshop.phuongthucvanchuyen.repository.PhuongThucVanChuyenRepository;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import com.quy.toranoshop.taikhoan.repository.TaiKhoanRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DonHangService {

    private final DonHangRepository donHangRepository;
    private final ChiTietDonHangRepository chiTietDonHangRepository;
    private final ChiTietSanPhamRepository chiTietSanPhamRepository;
    private final KhachHangRepository khachHangRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final DiaChiRepository diaChiRepository;
    private final PhuongThucThanhToanRepository phuongThucThanhToanRepository;
    private final PhuongThucVanChuyenRepository phuongThucVanChuyenRepository;
    private final GiamGiaRepository giamGiaRepository;
    private final GioHangRepository gioHangRepository;
    private final ChiTietGioHangRepository chiTietGioHangRepository;
    private final HinhAnhRepository hinhAnhRepository;
    private final ChiTietKhuyenMaiRepository chiTietKhuyenMaiRepository;

    @Transactional
    public DonHangResponse taoDonHang(DonHangRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new AppException(ErrorCode.INVALID_PRODUCT_DATA);
        }

        KhachHang khachHang = xuLyKhachHang(request);

        String diaChiChiTiet = String.format("%s, %s, %s, %s",
                request.getDiaChiCuThe().trim(),
                request.getPhuongXa().trim(),
                request.getQuanHuyen().trim(),
                request.getTinhThanh().trim());

        DiaChi diaChi = diaChiRepository.save(DiaChi.builder()
                .khachHang(khachHang)
                .diaChiCuThe(diaChiChiTiet)
                .build());

        PhuongThucVanChuyen vanChuyen = phuongThucVanChuyenRepository.findById(request.getMaPhuongThucVanChuyen())
                .orElseThrow(() -> new AppException(ErrorCode.PHUONG_THUC_VAN_CHUYEN_NOT_FOUND));

        PhuongThucThanhToan thanhToan = phuongThucThanhToanRepository.findById(request.getMaPhuongThucThanhToan())
                .orElseThrow(() -> new AppException(ErrorCode.PHUONG_THUC_THANH_TOAN_NOT_FOUND));

        BigDecimal phiVanChuyen = vanChuyen.getPhiVanChuyen() != null ? vanChuyen.getPhiVanChuyen() : BigDecimal.ZERO;
        BigDecimal tongTienHang = BigDecimal.ZERO;

        List<ChiTietDonHang> danhSachChiTietDonHang = new ArrayList<>();
        List<ChiTietDonHangResponse> danhSachChiTietResponse = new ArrayList<>();

        for (DonHangItemRequest itemRq : request.getItems()) {
            ChiTietSanPham ctsp = chiTietSanPhamRepository.findById(itemRq.getChiTietSanPhamId())
                    .orElseThrow(() -> new AppException(ErrorCode.CHI_TIET_SAN_PHAM_NOT_FOUND));

            if (ctsp.getSoLuongTon() < itemRq.getSoLuong()) {
                throw new AppException(ErrorCode.SO_LUONG_TON_KHONG_DU);
            }

            ctsp.setSoLuongTon(ctsp.getSoLuongTon() - itemRq.getSoLuong());
            chiTietSanPhamRepository.save(ctsp);

            BigDecimal giaBan = ctsp.getDonGia();
            Optional<ChiTietKhuyenMai> promoOpt = chiTietKhuyenMaiRepository.findActivePromotionForProduct(
                    ctsp.getSanPham().getMaSanPham(), LocalDateTime.now());
            if (promoOpt.isPresent() && promoOpt.get().getSale() != null && promoOpt.get().getSale().compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal discount = giaBan.multiply(promoOpt.get().getSale()).divide(BigDecimal.valueOf(100));
                giaBan = giaBan.subtract(discount);
            }
            BigDecimal thanhTienDong = giaBan.multiply(BigDecimal.valueOf(itemRq.getSoLuong()));
            tongTienHang = tongTienHang.add(thanhTienDong);

            danhSachChiTietDonHang.add(ChiTietDonHang.builder()
                    .chiTietSanPham(ctsp)
                    .soLuong(itemRq.getSoLuong())
                    .giaBan(giaBan)
                    .build());

            String anhDaiDien = layAnhDaiDien(ctsp.getSanPham().getMaSanPham());

            danhSachChiTietResponse.add(ChiTietDonHangResponse.builder()
                    .chiTietSanPhamId(ctsp.getId())
                    .maSanPham(ctsp.getSanPham().getMaSanPham())
                    .tenSanPham(ctsp.getSanPham().getTenSanPham())
                    .tenMau(ctsp.getMau() != null ? ctsp.getMau().getTenMau() : "")
                    .tenKichThuoc(ctsp.getKichThuoc() != null ? ctsp.getKichThuoc().getTenKichThuoc() : "")
                    .hinhAnh(anhDaiDien)
                    .soLuong(itemRq.getSoLuong())
                    .giaBan(giaBan)
                    .thanhTien(thanhTienDong)
                    .build());
        }

        GiamGia giamGia = null;
        BigDecimal tienGiamGia = BigDecimal.ZERO;
        if (request.getMaGiamGiaCode() != null && !request.getMaGiamGiaCode().isBlank()) {
            String code = request.getMaGiamGiaCode().trim().toUpperCase();
            giamGia = timGiamGiaTheoCode(code);
            if (giamGia == null) {
                throw new AppException(ErrorCode.GIAM_GIA_NOT_FOUND);
            }
            LocalDateTime now = LocalDateTime.now();
            if (giamGia.getNgayBatDau() != null && now.isBefore(giamGia.getNgayBatDau())) {
                throw new AppException(ErrorCode.GIAM_GIA_CHUA_DEN_NGAY);
            }
            if (giamGia.getNgayKetThuc() != null && now.isAfter(giamGia.getNgayKetThuc())) {
                throw new AppException(ErrorCode.GIAM_GIA_DA_HET_HAN);
            }
            if (giamGia.getSoLuong() != null && giamGia.getSoLuong() <= 0) {
                throw new AppException(ErrorCode.GIAM_GIA_HET_LUOT);
            }
            if (giamGia.getDonHangToiThieu() != null && tongTienHang.compareTo(giamGia.getDonHangToiThieu()) < 0) {
                throw new AppException(ErrorCode.GIAM_GIA_CHUA_DU_DIEU_KIEN);
            }
            tienGiamGia = tinhTienGiam(giamGia, tongTienHang);
            if (giamGia.getSoLuong() != null) {
                giamGia.setSoLuong(Math.max(0, giamGia.getSoLuong() - 1));
                giamGiaRepository.save(giamGia);
            }
        }

        BigDecimal tongThanhToan = tongTienHang.subtract(tienGiamGia).add(phiVanChuyen);
        if (tongThanhToan.compareTo(BigDecimal.ZERO) < 0) {
            tongThanhToan = BigDecimal.ZERO;
        }

        TrangThaiThanhToan trangThaiThanhToan = Boolean.TRUE.equals(request.getDaThanhToan())
                ? TrangThaiThanhToan.DA_THANH_TOAN
                : TrangThaiThanhToan.CHUA_THANH_TOAN;

        DonHang donHang = donHangRepository.save(DonHang.builder()
                .ngayLap(LocalDateTime.now())
                .ghiChu(request.getGhiChu())
                .thanhTien(tongThanhToan)
                .trangThai(TrangThaiDonHang.CHO_XAC_NHAN)
                .trangThaiThanhToan(trangThaiThanhToan)
                .khachHang(khachHang)
                .diaChi(diaChi)
                .phuongThucVanChuyen(vanChuyen)
                .phuongThucThanhToan(thanhToan)
                .giamGia(giamGia)
                .build());

        for (ChiTietDonHang ctdh : danhSachChiTietDonHang) {
            ctdh.setDonHang(donHang);
        }
        chiTietDonHangRepository.saveAll(danhSachChiTietDonHang);

        if (Boolean.TRUE.equals(request.getXoaKhoiGioHang()) && request.getMaTaiKhoan() != null) {
            xoaSanPhamKhoiGioHangSauKhiMua(request.getMaTaiKhoan(), request.getItems());
        }

        for (int i = 0; i < danhSachChiTietResponse.size(); i++) {
            danhSachChiTietResponse.get(i).setId(danhSachChiTietDonHang.get(i).getId());
        }

        return buildDonHangResponse(donHang, tongTienHang, phiVanChuyen, tienGiamGia, danhSachChiTietResponse);
    }

    @Transactional(readOnly = true)
    public DonHangResponse layChiTietDonHang(Long maDonHang) {
        DonHang donHang = donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new AppException(ErrorCode.DON_HANG_NOT_FOUND));

        List<ChiTietDonHang> danhSachChiTiet = chiTietDonHangRepository.findByDonHang_MaDonHang(maDonHang);
        BigDecimal tongTienHang = BigDecimal.ZERO;

        List<ChiTietDonHangResponse> danhSachChiTietResponse = new ArrayList<>();
        for (ChiTietDonHang ctdh : danhSachChiTiet) {
            ChiTietSanPham ctsp = ctdh.getChiTietSanPham();
            BigDecimal thanhTienDong = ctdh.getGiaBan().multiply(BigDecimal.valueOf(ctdh.getSoLuong()));
            tongTienHang = tongTienHang.add(thanhTienDong);

            String anh = layAnhDaiDien(ctsp.getSanPham().getMaSanPham());

            danhSachChiTietResponse.add(ChiTietDonHangResponse.builder()
                    .id(ctdh.getId())
                    .chiTietSanPhamId(ctsp.getId())
                    .maSanPham(ctsp.getSanPham().getMaSanPham())
                    .tenSanPham(ctsp.getSanPham().getTenSanPham())
                    .tenMau(ctsp.getMau() != null ? ctsp.getMau().getTenMau() : "")
                    .tenKichThuoc(ctsp.getKichThuoc() != null ? ctsp.getKichThuoc().getTenKichThuoc() : "")
                    .hinhAnh(anh)
                    .soLuong(ctdh.getSoLuong())
                    .giaBan(ctdh.getGiaBan())
                    .thanhTien(thanhTienDong)
                    .build());
        }

        BigDecimal phiVanChuyen = donHang.getPhuongThucVanChuyen() != null ? donHang.getPhuongThucVanChuyen().getPhiVanChuyen() : BigDecimal.ZERO;
        BigDecimal tienGiamGia = BigDecimal.ZERO;
        if (donHang.getGiamGia() != null) {
            tienGiamGia = tinhTienGiam(donHang.getGiamGia(), tongTienHang);
        }

        return buildDonHangResponse(donHang, tongTienHang, phiVanChuyen, tienGiamGia, danhSachChiTietResponse);
    }

    @Transactional(readOnly = true)
    public DonHangResponse layChiTietDonHangCuaTaiKhoan(Long maDonHang, Long maTaiKhoan) {
        findOrderOwnedByAccount(maDonHang, maTaiKhoan);
        return layChiTietDonHang(maDonHang);
    }

    @Transactional(readOnly = true)
    public List<DonHangResponse> layTatCaDonHangAdmin() {
        return layTatCaDonHangAdmin(new DonHangAdminFilterRequest());
    }

    @Transactional(readOnly = true)
    public List<DonHangResponse> layTatCaDonHangAdmin(DonHangAdminFilterRequest filters) {
        Specification<DonHang> specification = (root, query, criteriaBuilder) -> {
            List<jakarta.persistence.criteria.Predicate> predicates = new ArrayList<>();

            if (Boolean.TRUE.equals(filters.getFilterStatuses())) {
                List<TrangThaiDonHang> statuses = filters.getStatuses() == null ? List.of() : filters.getStatuses().stream()
                        .map(TrangThaiDonHang::valueOf)
                        .toList();
                predicates.add(statuses.isEmpty()
                        ? criteriaBuilder.disjunction()
                        : root.get("trangThai").in(statuses));
            }

            if (Boolean.TRUE.equals(filters.getFilterPayments())) {
                List<Boolean> paidValues = filters.getPaid() == null ? List.of() : filters.getPaid();
                if (paidValues.isEmpty()) {
                    predicates.add(criteriaBuilder.disjunction());
                } else {
                    List<jakarta.persistence.criteria.Predicate> paymentPredicates = new ArrayList<>();
                    for (Boolean paid : paidValues) {
                        if (Boolean.TRUE.equals(paid)) {
                            paymentPredicates.add(criteriaBuilder.equal(root.get("trangThaiThanhToan"), TrangThaiThanhToan.DA_THANH_TOAN));
                        } else {
                            paymentPredicates.add(criteriaBuilder.or(
                                    criteriaBuilder.isNull(root.get("trangThaiThanhToan")),
                                    criteriaBuilder.notEqual(root.get("trangThaiThanhToan"), TrangThaiThanhToan.DA_THANH_TOAN)));
                        }
                    }
                    predicates.add(criteriaBuilder.or(paymentPredicates.toArray(new jakarta.persistence.criteria.Predicate[0])));
                }
            }

            if (filters.getDateFrom() != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                        root.get("ngayLap"), filters.getDateFrom().atStartOfDay()));
            }
            if (filters.getDateTo() != null) {
                predicates.add(criteriaBuilder.lessThan(
                        root.get("ngayLap"), filters.getDateTo().plusDays(1).atStartOfDay()));
            }

            String keyword = filters.getKeyword() == null ? "" : filters.getKeyword().trim().toLowerCase(Locale.ROOT);
            if (!keyword.isEmpty()) {
                String pattern = "%" + keyword + "%";
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(root.get("maDonHang").as(String.class), pattern),
                        criteriaBuilder.like(criteriaBuilder.lower(root.join("khachHang").get("tenKhachHang")), pattern)));
            }

            if (Boolean.TRUE.equals(filters.getFilterProvinces())) {
                List<String> aliases = filters.getProvinceAliases() == null ? List.of() : filters.getProvinceAliases().stream()
                        .filter(alias -> alias != null && !alias.isBlank())
                        .map(alias -> "%" + alias.trim().toLowerCase(Locale.ROOT) + "%")
                        .toList();
                if (aliases.isEmpty()) {
                    predicates.add(criteriaBuilder.disjunction());
                } else {
                    var address = criteriaBuilder.lower(root.join("diaChi").get("diaChiCuThe"));
                    predicates.add(criteriaBuilder.or(aliases.stream()
                            .map(alias -> criteriaBuilder.like(address, alias))
                            .toArray(jakarta.persistence.criteria.Predicate[]::new)));
                }
            }

            return criteriaBuilder.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };

        return donHangRepository.findAll(specification, Sort.by(Sort.Direction.DESC, "ngayLap"))
                .stream()
                .map(donHang -> layChiTietDonHang(donHang.getMaDonHang()))
                .toList();
    }

    @Transactional
    public DonHangResponse duyetDonHangAdmin(Long maDonHang) {
        DonHang donHang = donHangRepository.findByIdForUpdate(maDonHang)
                .orElseThrow(() -> new AppException(ErrorCode.DON_HANG_NOT_FOUND));
        if (donHang.getTrangThai() != TrangThaiDonHang.CHO_XAC_NHAN) {
            throw new AppException(ErrorCode.DON_HANG_STATE_CONFLICT,
                    "Chỉ đơn hàng chưa duyệt mới được duyệt.");
        }
        donHang.setTrangThai(TrangThaiDonHang.DANG_XU_LY);
        donHangRepository.save(donHang);
        return layChiTietDonHang(maDonHang);
    }

    @Transactional
    public DonHangResponse huyDonHang(Long maDonHang) {
        DonHang donHang = donHangRepository.findByIdForUpdate(maDonHang)
                .orElseThrow(() -> new AppException(ErrorCode.DON_HANG_NOT_FOUND));

        if (donHang.getTrangThai() != TrangThaiDonHang.CHO_XAC_NHAN && donHang.getTrangThai() != TrangThaiDonHang.DANG_XU_LY) {
            throw new AppException(ErrorCode.DON_HANG_STATE_CONFLICT,
                    "Đơn hàng đang giao, đã hoàn thành hoặc đã hủy nên không thể hủy.");
        }

        donHang.setTrangThai(TrangThaiDonHang.DA_HUY);

        List<ChiTietDonHang> chiTietDonHang = chiTietDonHangRepository.findByDonHang_MaDonHang(maDonHang);
        for (ChiTietDonHang chiTiet : chiTietDonHang) {
            ChiTietSanPham bienThe = chiTiet.getChiTietSanPham();
            if (bienThe != null) {
                bienThe.setSoLuongTon(bienThe.getSoLuongTon() + chiTiet.getSoLuong());
                chiTietSanPhamRepository.save(bienThe);
            }
        }

        if (donHang.getGiamGia() != null && donHang.getGiamGia().getSoLuong() != null) {
            GiamGia voucher = donHang.getGiamGia();
            voucher.setSoLuong(voucher.getSoLuong() + 1);
            giamGiaRepository.save(voucher);
        }

        donHangRepository.save(donHang);
        return layChiTietDonHang(maDonHang);
    }

    @Transactional
    public DonHangResponse huyDonHangCuaTaiKhoan(Long maDonHang, Long maTaiKhoan) {
        findOrderOwnedByAccount(maDonHang, maTaiKhoan);
        return huyDonHang(maDonHang);
    }

    private DonHang findOrderOwnedByAccount(Long maDonHang, Long maTaiKhoan) {
        DonHang donHang = donHangRepository.findById(maDonHang)
                .orElseThrow(() -> new AppException(ErrorCode.DON_HANG_NOT_FOUND));
        TaiKhoan owner = donHang.getKhachHang() != null ? donHang.getKhachHang().getTaiKhoan() : null;
        if (owner == null || !maTaiKhoan.equals(owner.getMaTaiKhoan())) {
            // Return the same response for missing and non-owned orders to avoid ID enumeration.
            throw new AppException(ErrorCode.DON_HANG_NOT_FOUND);
        }
        return donHang;
    }

    @Transactional
    public void xoaDonHangAdmin(Long maDonHang) {
        DonHang donHang = donHangRepository.findByIdForUpdate(maDonHang)
                .orElseThrow(() -> new AppException(ErrorCode.DON_HANG_NOT_FOUND));
        boolean duocPhepXoa = donHang.getTrangThai() == TrangThaiDonHang.CHO_XAC_NHAN;
        if (!duocPhepXoa) {
            throw new AppException(ErrorCode.DON_HANG_STATE_CONFLICT,
                    "Chỉ được xóa đơn hàng ở trạng thái Chưa duyệt.");
        }

        List<ChiTietDonHang> chiTietDonHang = chiTietDonHangRepository.findByDonHang_MaDonHang(maDonHang);

        for (ChiTietDonHang chiTiet : chiTietDonHang) {
            ChiTietSanPham bienThe = chiTiet.getChiTietSanPham();
            if (bienThe != null) {
                bienThe.setSoLuongTon(bienThe.getSoLuongTon() + chiTiet.getSoLuong());
                chiTietSanPhamRepository.save(bienThe);
            }
        }

        chiTietDonHangRepository.deleteAll(chiTietDonHang);
        donHangRepository.delete(donHang);
    }

    @Transactional(readOnly = true)
    public List<DonHangResponse> layLichSuDonHang(Long maTaiKhoan) {
        return layLichSuDonHang(maTaiKhoan, null, null);
    }

    @Transactional(readOnly = true)
    public List<DonHangResponse> layLichSuDonHangCuaTaiKhoan(Long maTaiKhoan) {
        if (maTaiKhoan == null) return List.of();
        return donHangRepository.findByKhachHang_TaiKhoan_MaTaiKhoanOrderByNgayLapDesc(maTaiKhoan)
                .stream()
                .map(donHang -> layChiTietDonHang(donHang.getMaDonHang()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DonHangResponse> layLichSuDonHang(Long maTaiKhoan, String email, String soDienThoai) {
        String lookupEmail = email != null && !email.isBlank() ? email.trim() : null;
        String lookupPhone = soDienThoai != null && !soDienThoai.isBlank() ? soDienThoai.trim() : null;

        if (maTaiKhoan != null) {
            TaiKhoan tk = taiKhoanRepository.findById(maTaiKhoan).orElse(null);
            if (tk != null && lookupEmail == null) {
                lookupEmail = tk.getEmail();
            }
        }

        if (maTaiKhoan == null && lookupEmail == null && lookupPhone == null) {
            return List.of();
        }

        List<DonHang> danhSachDon = donHangRepository.findUserOrders(maTaiKhoan, lookupEmail, lookupPhone);
        return danhSachDon.stream()
                .map(donHang -> layChiTietDonHang(donHang.getMaDonHang()))
                .toList();
    }

    private KhachHang xuLyKhachHang(DonHangRequest request) {
        String reqTen = request.getTenKhachHang() != null ? request.getTenKhachHang().trim() : "";
        String reqPhone = request.getSoDienThoai() != null ? request.getSoDienThoai().trim() : "";
        String reqEmail = request.getEmail() != null && !request.getEmail().isBlank() ? request.getEmail().trim() : null;

        TaiKhoan taiKhoan = null;
        if (request.getMaTaiKhoan() != null) {
            taiKhoan = taiKhoanRepository.findById(request.getMaTaiKhoan()).orElse(null);
        }
        if (taiKhoan == null && reqEmail != null) {
            taiKhoan = taiKhoanRepository.findByEmail(reqEmail).orElse(null);
        }

        if (taiKhoan != null) {
            List<KhachHang> khList = khachHangRepository.findByTaiKhoan_MaTaiKhoan(taiKhoan.getMaTaiKhoan());
            for (KhachHang existingKh : khList) {
                boolean matchName = existingKh.getTenKhachHang() != null &&
                        existingKh.getTenKhachHang().trim().equalsIgnoreCase(reqTen);
                boolean matchPhone = existingKh.getSoDienThoai() != null &&
                        existingKh.getSoDienThoai().trim().equals(reqPhone);
                if (matchName && matchPhone) {
                    if (reqEmail != null && (existingKh.getEmail() == null || existingKh.getEmail().isBlank())) {
                        existingKh.setEmail(reqEmail);
                        return khachHangRepository.save(existingKh);
                    }
                    return existingKh;
                }
            }

            for (KhachHang existingKh : khList) {
                boolean matchPhone = existingKh.getSoDienThoai() != null &&
                        existingKh.getSoDienThoai().trim().equals(reqPhone);
                if (matchPhone) {
                    existingKh.setTenKhachHang(reqTen);
                    if (reqEmail != null) {
                        existingKh.setEmail(reqEmail);
                    }
                    return khachHangRepository.save(existingKh);
                }
            }

            return khachHangRepository.save(KhachHang.builder()
                    .taiKhoan(taiKhoan)
                    .tenKhachHang(reqTen)
                    .soDienThoai(reqPhone)
                    .email(reqEmail != null ? reqEmail : taiKhoan.getEmail())
                    .build());
        }

        if (reqEmail != null) {
            List<KhachHang> khByEmail = khachHangRepository.findByEmail(reqEmail);
            for (KhachHang existingKh : khByEmail) {
                boolean matchPhone = existingKh.getSoDienThoai() != null &&
                        existingKh.getSoDienThoai().trim().equals(reqPhone);
                boolean matchName = existingKh.getTenKhachHang() != null &&
                        existingKh.getTenKhachHang().trim().equalsIgnoreCase(reqTen);
                if (matchPhone || matchName) {
                    existingKh.setTenKhachHang(reqTen);
                    existingKh.setSoDienThoai(reqPhone);
                    return khachHangRepository.save(existingKh);
                }
            }
        }

        return khachHangRepository.save(KhachHang.builder()
                .tenKhachHang(reqTen)
                .soDienThoai(reqPhone)
                .email(reqEmail)
                .build());
    }

    private String layAnhDaiDien(Long maSanPham) {
        List<HinhAnh> dsAnh = hinhAnhRepository.findBySanPham_MaSanPham(maSanPham);
        if (dsAnh != null && !dsAnh.isEmpty()) {
            return dsAnh.get(0).getDuongDan();
        }
        return "https://cdn.hstatic.net/products/200000690725/tp309_83008ab363ba42ef9ec94ff742c9ef6b.png";
    }

    private GiamGia timGiamGiaTheoCode(String code) {
        if (code == null || code.isBlank()) {
            return null;
        }
        String upper = code.trim().toUpperCase();
        Optional<GiamGia> byCode = giamGiaRepository.findByMaCodeIgnoreCase(upper);
        if (byCode.isPresent()) {
            return byCode.get();
        }
        return giamGiaRepository.findAll().stream()
                .filter(g -> ("VOUCHER" + g.getMaGiamGia()).equalsIgnoreCase(upper))
                .findFirst()
                .orElse(null);
    }

    private BigDecimal tinhTienGiam(GiamGia giamGia, BigDecimal tongTienHang) {
        if (giamGia == null || tongTienHang == null || tongTienHang.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        BigDecimal tienGiam;
        if (giamGia.getLoaiHinhGiamGia() == LoaiHinhGiamGia.PHAN_TRAM) {
            tienGiam = tongTienHang.multiply(giamGia.getGiaTriGiam()).divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
        } else {
            tienGiam = giamGia.getGiaTriGiam();
        }
        return tienGiam != null ? tienGiam.min(tongTienHang) : BigDecimal.ZERO;
    }

    private void xoaSanPhamKhoiGioHangSauKhiMua(Long maTaiKhoan, List<DonHangItemRequest> items) {
        Optional<GioHang> gioHangOpt = gioHangRepository.findByKhachHang_TaiKhoan_MaTaiKhoan(maTaiKhoan);
        if (gioHangOpt.isEmpty()) {
            return;
        }
        GioHang gioHang = gioHangOpt.get();
        for (DonHangItemRequest item : items) {
            Optional<ChiTietGioHang> ctgOpt = chiTietGioHangRepository.findByGioHang_MaGioHangAndChiTietSanPham_Id(
                    gioHang.getMaGioHang(), item.getChiTietSanPhamId());
            ctgOpt.ifPresent(chiTietGioHangRepository::delete);
        }

        List<ChiTietGioHang> remaining = chiTietGioHangRepository.findByGioHang_MaGioHang(gioHang.getMaGioHang());
        BigDecimal newTotal = BigDecimal.ZERO;
        for (ChiTietGioHang item : remaining) {
            BigDecimal line = item.getChiTietSanPham().getDonGia().multiply(BigDecimal.valueOf(item.getSoLuongMua()));
            newTotal = newTotal.add(line);
        }
        gioHang.setTongTien(newTotal);
        gioHangRepository.save(gioHang);
    }

    private DonHangResponse buildDonHangResponse(DonHang donHang,
                                                 BigDecimal tongTienHang,
                                                 BigDecimal phiVanChuyen,
                                                 BigDecimal tienGiamGia,
                                                 List<ChiTietDonHangResponse> items) {
        String code = String.format("OW1-%06d", donHang.getMaDonHang());
        return DonHangResponse.builder()
                .maDonHang(donHang.getMaDonHang())
                .maDonHangCode(code)
                .ngayLap(donHang.getNgayLap())
                .ghiChu(donHang.getGhiChu())
                .tongTienHang(tongTienHang)
                .phiVanChuyen(phiVanChuyen)
                .tienGiamGia(tienGiamGia)
                .thanhTien(donHang.getThanhTien())
                .trangThai(donHang.getTrangThai())
                .trangThaiThanhToan(donHang.getTrangThaiThanhToan())
                .tenKhachHang(donHang.getKhachHang() != null ? donHang.getKhachHang().getTenKhachHang() : "")
                .soDienThoai(donHang.getKhachHang() != null ? donHang.getKhachHang().getSoDienThoai() : "")
                .email(donHang.getKhachHang() != null ? donHang.getKhachHang().getEmail() : "")
                .diaChiGiaoHang(donHang.getDiaChi() != null ? donHang.getDiaChi().getDiaChiCuThe() : "")
                .maPhuongThucThanhToan(donHang.getPhuongThucThanhToan() != null ? donHang.getPhuongThucThanhToan().getMaPhuongThucThanhToan() : null)
                .tenPhuongThucThanhToan(donHang.getPhuongThucThanhToan() != null ? donHang.getPhuongThucThanhToan().getTenPhuongThucThanhToan() : "")
                .maPhuongThucVanChuyen(donHang.getPhuongThucVanChuyen() != null ? donHang.getPhuongThucVanChuyen().getMaPhuongThucVanChuyen() : null)
                .tenPhuongThucVanChuyen(donHang.getPhuongThucVanChuyen() != null ? donHang.getPhuongThucVanChuyen().getTenPhuongThucVanChuyen() : "")
                .maGiamGiaCode(layMaCodeGiamGia(donHang.getGiamGia()))
                .items(items)
                .build();
    }

    private String layMaCodeGiamGia(GiamGia giamGia) {
        if (giamGia == null) {
            return "";
        }
        if (giamGia.getMaCode() != null && !giamGia.getMaCode().isBlank()) {
            return giamGia.getMaCode().trim();
        }
        return "VOUCHER" + giamGia.getMaGiamGia();
    }
}
