package com.quy.toranoshop.giohang.service;

import com.quy.toranoshop.chitietgiohang.dto.ChiTietGioHangRequest;
import com.quy.toranoshop.chitietgiohang.dto.ChiTietGioHangResponse;
import com.quy.toranoshop.chitietgiohang.entity.ChiTietGioHang;
import com.quy.toranoshop.chitietgiohang.repository.ChiTietGioHangRepository;
import com.quy.toranoshop.chitietkhuyenmai.entity.ChiTietKhuyenMai;
import com.quy.toranoshop.chitietkhuyenmai.repository.ChiTietKhuyenMaiRepository;
import com.quy.toranoshop.chitietsanpham.entity.ChiTietSanPham;
import com.quy.toranoshop.chitietsanpham.repository.ChiTietSanPhamRepository;
import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.enums.ErrorCode;
import com.quy.toranoshop.giohang.dto.GioHangResponse;
import com.quy.toranoshop.giohang.entity.GioHang;
import com.quy.toranoshop.giohang.repository.GioHangRepository;
import com.quy.toranoshop.hinhanh.entity.HinhAnh;
import com.quy.toranoshop.hinhanh.repository.HinhAnhRepository;
import com.quy.toranoshop.khachhang.entity.KhachHang;
import com.quy.toranoshop.khachhang.repository.KhachHangRepository;
import com.quy.toranoshop.sanpham.entity.SanPham;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import com.quy.toranoshop.taikhoan.repository.TaiKhoanRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class GioHangService {

    private final GioHangRepository gioHangRepository;
    private final ChiTietGioHangRepository chiTietGioHangRepository;
    private final ChiTietSanPhamRepository chiTietSanPhamRepository;
    private final HinhAnhRepository hinhAnhRepository;
    private final KhachHangRepository khachHangRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final ChiTietKhuyenMaiRepository chiTietKhuyenMaiRepository;

    @Transactional
    public GioHang getOrCreateGioHangByTaiKhoan(Long maTaiKhoan) {
        if (maTaiKhoan == null) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }

        var existingByTk = gioHangRepository.findByKhachHang_TaiKhoan_MaTaiKhoan(maTaiKhoan);
        if (existingByTk.isPresent()) {
            return existingByTk.get();
        }

        KhachHang khachHang = khachHangRepository.findFirstByTaiKhoan_MaTaiKhoan(maTaiKhoan).orElse(null);
        if (khachHang == null) {
            TaiKhoan taiKhoan = taiKhoanRepository.findById(maTaiKhoan)
                    .orElseThrow(() -> new AppException(ErrorCode.TAI_KHOAN_NOT_FOUND));
            khachHang = khachHangRepository.save(KhachHang.builder()
                    .taiKhoan(taiKhoan)
                    .email(taiKhoan.getEmail())
                    .tenKhachHang(taiKhoan.getEmail())
                    .build());
        }

        GioHang gioHang = GioHang.builder()
                .khachHang(khachHang)
                .tongTien(BigDecimal.ZERO)
                .build();
        return gioHangRepository.save(gioHang);
    }

    @Transactional
    public GioHangResponse layGioHang(Long maTaiKhoan) {
        GioHang gioHang = getOrCreateGioHangByTaiKhoan(maTaiKhoan);
        List<ChiTietGioHang> chiTietList = chiTietGioHangRepository.findByGioHang_MaGioHang(gioHang.getMaGioHang());
        return toGioHangResponse(gioHang, chiTietList);
    }

    @Transactional
    public Integer demSoLuong(Long maTaiKhoan) {
        if (maTaiKhoan == null) {
            return 0;
        }
        var existingByTk = gioHangRepository.findByKhachHang_TaiKhoan_MaTaiKhoan(maTaiKhoan);
        if (existingByTk.isEmpty()) {
            return 0;
        }
        GioHang gioHang = existingByTk.get();
        List<ChiTietGioHang> chiTietList = chiTietGioHangRepository.findByGioHang_MaGioHang(gioHang.getMaGioHang());
        int count = 0;
        for (ChiTietGioHang item : chiTietList) {
            count += (item.getSoLuongMua() != null ? item.getSoLuongMua() : 0);
        }
        return count;
    }

    @Transactional
    public GioHangResponse themSanPham(Long maTaiKhoan, ChiTietGioHangRequest request) {
        if (request.getChiTietSanPhamId() == null) {
            throw new AppException(ErrorCode.CHI_TIET_SAN_PHAM_NOT_FOUND);
        }

        int soLuongThem = (request.getSoLuong() == null || request.getSoLuong() <= 0) ? 1 : request.getSoLuong();

        ChiTietSanPham chiTietSanPham = chiTietSanPhamRepository.findById(request.getChiTietSanPhamId())
                .orElseThrow(() -> new AppException(ErrorCode.CHI_TIET_SAN_PHAM_NOT_FOUND));

        int tonKho = chiTietSanPham.getSoLuongTon() != null ? chiTietSanPham.getSoLuongTon() : 0;
        if (tonKho <= 0 || soLuongThem > tonKho) {
            throw new AppException(ErrorCode.SO_LUONG_TON_KHONG_DU,
                    "Sản phẩm chỉ còn tối đa " + tonKho + " sản phẩm trong kho.");
        }

        GioHang gioHang = getOrCreateGioHangByTaiKhoan(maTaiKhoan);

        ChiTietGioHang item = chiTietGioHangRepository
                .findByGioHang_MaGioHangAndChiTietSanPham_Id(gioHang.getMaGioHang(), chiTietSanPham.getId())
                .orElse(null);

        if (item != null) {
            int soLuongMoi = item.getSoLuongMua() + soLuongThem;
            if (soLuongMoi > tonKho) {
                int conLai = Math.max(0, tonKho - item.getSoLuongMua());
                if (conLai <= 0) {
                    throw new AppException(ErrorCode.VUOT_QUA_SO_LUONG_TON,
                            "Bạn đã có " + item.getSoLuongMua() + " sản phẩm này trong giỏ hàng. Trong kho chỉ còn " + tonKho + " sản phẩm, bạn không thể thêm nữa.");
                } else {
                    throw new AppException(ErrorCode.VUOT_QUA_SO_LUONG_TON,
                            "Bạn đã có " + item.getSoLuongMua() + " sản phẩm này trong giỏ hàng. Trong kho chỉ còn " + tonKho + " sản phẩm, bạn chỉ có thể thêm tối đa " + conLai + " sản phẩm nữa.");
                }
            }
            item.setSoLuongMua(soLuongMoi);
            chiTietGioHangRepository.save(item);
        } else {
            ChiTietGioHang newItem = ChiTietGioHang.builder()
                    .gioHang(gioHang)
                    .chiTietSanPham(chiTietSanPham)
                    .soLuongMua(soLuongThem)
                    .build();
            chiTietGioHangRepository.save(newItem);
        }

        return capNhatTongTienVaTraVe(gioHang);
    }

    @Transactional
    public GioHangResponse capNhatSoLuong(Long maTaiKhoan, Long chiTietGioHangId, Integer soLuongMoi) {
        GioHang gioHang = getOrCreateGioHangByTaiKhoan(maTaiKhoan);

        ChiTietGioHang item = chiTietGioHangRepository.findById(chiTietGioHangId)
                .orElseThrow(() -> new AppException(ErrorCode.CHI_TIET_GIO_HANG_NOT_FOUND));

        if (!item.getGioHang().getMaGioHang().equals(gioHang.getMaGioHang())) {
            throw new AppException(ErrorCode.CHI_TIET_GIO_HANG_NOT_FOUND);
        }

        if (soLuongMoi == null || soLuongMoi <= 0) {
            chiTietGioHangRepository.delete(item);
            return capNhatTongTienVaTraVe(gioHang);
        }

        ChiTietSanPham chiTietSanPham = item.getChiTietSanPham();
        int tonKho = chiTietSanPham.getSoLuongTon() != null ? chiTietSanPham.getSoLuongTon() : 0;
        if (soLuongMoi > tonKho) {
            throw new AppException(ErrorCode.VUOT_QUA_SO_LUONG_TON,
                    "Sản phẩm chỉ còn tối đa " + tonKho + " sản phẩm trong kho.");
        }

        item.setSoLuongMua(soLuongMoi);
        chiTietGioHangRepository.save(item);

        return capNhatTongTienVaTraVe(gioHang);
    }

    @Transactional
    public GioHangResponse xoaSanPham(Long maTaiKhoan, Long chiTietGioHangId) {
        GioHang gioHang = getOrCreateGioHangByTaiKhoan(maTaiKhoan);

        ChiTietGioHang item = chiTietGioHangRepository.findById(chiTietGioHangId)
                .orElseThrow(() -> new AppException(ErrorCode.CHI_TIET_GIO_HANG_NOT_FOUND));

        if (!item.getGioHang().getMaGioHang().equals(gioHang.getMaGioHang())) {
            throw new AppException(ErrorCode.CHI_TIET_GIO_HANG_NOT_FOUND);
        }

        chiTietGioHangRepository.delete(item);
        return capNhatTongTienVaTraVe(gioHang);
    }

    @Transactional
    public GioHangResponse xoaCacMucDaChon(Long maTaiKhoan, List<Long> itemIds) {
        GioHang gioHang = getOrCreateGioHangByTaiKhoan(maTaiKhoan);
        if (itemIds != null && !itemIds.isEmpty()) {
            chiTietGioHangRepository.deleteByIdInAndGioHang_MaGioHang(itemIds, gioHang.getMaGioHang());
        }
        return capNhatTongTienVaTraVe(gioHang);
    }

    @Transactional
    public GioHangResponse xoaToanBoGio(Long maTaiKhoan) {
        GioHang gioHang = getOrCreateGioHangByTaiKhoan(maTaiKhoan);
        chiTietGioHangRepository.deleteByGioHang_MaGioHang(gioHang.getMaGioHang());
        gioHang.setTongTien(BigDecimal.ZERO);
        gioHangRepository.save(gioHang);
        return toGioHangResponse(gioHang, Collections.emptyList());
    }

    private BigDecimal tinhDonGiaHienTai(ChiTietSanPham ctsp) {
        BigDecimal giaGoc = ctsp.getDonGia() != null ? ctsp.getDonGia() : BigDecimal.ZERO;
        if (ctsp.getSanPham() == null) {
            return giaGoc;
        }
        Optional<ChiTietKhuyenMai> promoOpt = chiTietKhuyenMaiRepository.findActivePromotionForProduct(
                ctsp.getSanPham().getMaSanPham(), LocalDateTime.now());
        if (promoOpt.isPresent()) {
            ChiTietKhuyenMai promo = promoOpt.get();
            if (promo.getSale() != null && promo.getSale().compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal discount = giaGoc.multiply(promo.getSale()).divide(BigDecimal.valueOf(100));
                return giaGoc.subtract(discount);
            }
        }
        return giaGoc;
    }

    private GioHangResponse capNhatTongTienVaTraVe(GioHang gioHang) {
        List<ChiTietGioHang> chiTietList = chiTietGioHangRepository.findByGioHang_MaGioHang(gioHang.getMaGioHang());
        BigDecimal tongTien = BigDecimal.ZERO;
        for (ChiTietGioHang item : chiTietList) {
            BigDecimal gia = tinhDonGiaHienTai(item.getChiTietSanPham());
            int qty = item.getSoLuongMua() != null ? item.getSoLuongMua() : 1;
            tongTien = tongTien.add(gia.multiply(BigDecimal.valueOf(qty)));
        }
        gioHang.setTongTien(tongTien);
        gioHangRepository.save(gioHang);
        return toGioHangResponse(gioHang, chiTietList);
    }

    private GioHangResponse toGioHangResponse(GioHang gioHang, List<ChiTietGioHang> chiTietList) {
        List<ChiTietGioHangResponse> itemResponses = new ArrayList<>();
        int tongSoLuong = 0;
        BigDecimal tongTien = BigDecimal.ZERO;

        for (ChiTietGioHang item : chiTietList) {
            ChiTietSanPham ct = item.getChiTietSanPham();
            SanPham sp = ct.getSanPham();

            String hinhAnh = null;
            if (sp != null) {
                List<HinhAnh> hinhAnhs = hinhAnhRepository.findBySanPham_MaSanPham(sp.getMaSanPham());
                if (!hinhAnhs.isEmpty()) {
                    hinhAnh = hinhAnhs.get(0).getDuongDan();
                }
            }

            BigDecimal giaGoc = ct.getDonGia() != null ? ct.getDonGia() : BigDecimal.ZERO;
            BigDecimal donGia = tinhDonGiaHienTai(ct);
            int soLuong = item.getSoLuongMua() != null ? item.getSoLuongMua() : 1;
            BigDecimal thanhTien = donGia.multiply(BigDecimal.valueOf(soLuong));

            tongSoLuong += soLuong;
            tongTien = tongTien.add(thanhTien);

            itemResponses.add(ChiTietGioHangResponse.builder()
                    .id(item.getId())
                    .chiTietSanPhamId(ct.getId())
                    .maSanPham(sp != null ? sp.getMaSanPham() : null)
                    .maSp(sp != null ? ("SP-" + sp.getMaSanPham()) : "SP")
                    .tenSp(sp != null ? sp.getTenSanPham() : "")
                    .hinhAnh(hinhAnh)
                    .mauSac(ct.getMau() != null ? ct.getMau().getTenMau() : null)
                    .mauSacHex(null)
                    .kichThuoc(ct.getKichThuoc() != null ? ct.getKichThuoc().getTenKichThuoc() : null)
                    .donGia(donGia)
                    .giaGoc(giaGoc.compareTo(donGia) > 0 ? giaGoc : null)
                    .soLuong(soLuong)
                    .tonKho(ct.getSoLuongTon() != null ? ct.getSoLuongTon() : 0)
                    .thanhTien(thanhTien)
                    .selected(true)
                    .build());
        }

        return GioHangResponse.builder()
                .maGioHang(gioHang.getMaGioHang())
                .maKhachHang(gioHang.getKhachHang() != null ? gioHang.getKhachHang().getMaKhachHang() : null)
                .tongTien(tongTien)
                .tongSoLuong(tongSoLuong)
                .items(itemResponses)
                .build();
    }
}
