package com.quy.toranoshop.chitietsanpham.service;

import com.quy.toranoshop.chitietkhuyenmai.entity.ChiTietKhuyenMai;
import com.quy.toranoshop.chitietkhuyenmai.repository.ChiTietKhuyenMaiRepository;
import com.quy.toranoshop.chitietsanpham.dto.ChiTietSPUpdateRq;
import com.quy.toranoshop.chitietsanpham.dto.ChiTietSanPhamRequest;
import com.quy.toranoshop.chitietsanpham.dto.ChiTietSanPhamResponse;
import com.quy.toranoshop.chitietsanpham.entity.ChiTietSanPham;
import com.quy.toranoshop.chitietsanpham.repository.ChiTietSanPhamRepository;
import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.kichthuoc.entity.KichThuoc;
import com.quy.toranoshop.kichthuoc.repository.KichThuocRepository;
import com.quy.toranoshop.mau.entity.Mau;
import com.quy.toranoshop.mau.repository.MauRepository;
import com.quy.toranoshop.sanpham.entity.SanPham;
import com.quy.toranoshop.sanpham.repository.SanPhamRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.quy.toranoshop.enums.ErrorCode.CHI_TIET_SAN_PHAM_NOT_FOUND;
import static com.quy.toranoshop.enums.ErrorCode.INVALID_PRODUCT_DATA;
import static com.quy.toranoshop.enums.ErrorCode.KICH_THUOC_NOT_FOUND;
import static com.quy.toranoshop.enums.ErrorCode.MAU_NOT_FOUND;
import static com.quy.toranoshop.enums.ErrorCode.SAN_PHAM_NOT_FOUND;
import static com.quy.toranoshop.enums.TinhTrang.DANG_BAN;
import static com.quy.toranoshop.enums.TinhTrang.NGUNG_KINH_DOANH;

@Service
@RequiredArgsConstructor
@Transactional
public class ChiTietSanPhamService {

    private final ChiTietSanPhamRepository chiTietSanPhamRepository;
    private final SanPhamRepository sanPhamRepository;
    private final KichThuocRepository kichThuocRepository;
    private final MauRepository mauRepository;
    private final ChiTietKhuyenMaiRepository chiTietKhuyenMaiRepository;

    @Transactional(readOnly = true)
    public ChiTietSanPhamResponse getChiTietSanPhambyId(Long id) {
        ChiTietSanPham chiTietSanPham = chiTietSanPhamRepository.findById(id).orElseThrow(
                () -> new AppException(CHI_TIET_SAN_PHAM_NOT_FOUND));
        return toResponse(chiTietSanPham);
    }

    @Transactional(readOnly = true)
    public List<ChiTietSanPhamResponse> getAllChiTietSanPham() {
        List<ChiTietSanPham> list = chiTietSanPhamRepository.findAllWithDetails();
        LocalDateTime now = LocalDateTime.now();
        List<ChiTietKhuyenMai> activePromos = chiTietKhuyenMaiRepository.findAllActivePromotions(now);
        Map<Long, ChiTietKhuyenMai> promoMap = new HashMap<>();
        for (ChiTietKhuyenMai p : activePromos) {
            if (p.getSanPham() != null) {
                promoMap.put(p.getSanPham().getMaSanPham(), p);
            }
        }
        return list.stream()
                .map(ct -> toResponseOptimized(ct, promoMap.get(ct.getSanPham().getMaSanPham())))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ChiTietSanPhamResponse> getChiTietSanPhamByMaSanPham(Long maSanPham) {
        List<ChiTietSanPham> list = chiTietSanPhamRepository.findBySanPham_MaSanPhamWithDetails(maSanPham);
        LocalDateTime now = LocalDateTime.now();
        Optional<ChiTietKhuyenMai> activePromoOpt = chiTietKhuyenMaiRepository.findActivePromotionForProduct(maSanPham, now);
        ChiTietKhuyenMai promo = activePromoOpt.orElse(null);
        return list.stream()
                .map(ct -> toResponseOptimized(ct, promo))
                .toList();
    }

    public ChiTietSanPhamResponse createChiTietSanPham(ChiTietSanPhamRequest request) {
        if (request.getSoLuongTon() < 0 || request.getDonGia().compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(INVALID_PRODUCT_DATA);
        }

        SanPham sanPham = sanPhamRepository.findById(request.getMaSanPham()).orElseThrow(() -> new AppException(SAN_PHAM_NOT_FOUND));
        KichThuoc kichThuoc = kichThuocRepository.findById(request.getMaKichThuoc()).orElseThrow(() -> new AppException(KICH_THUOC_NOT_FOUND));
        Mau mau = mauRepository.findById(request.getMaMau()).orElseThrow(() -> new AppException(MAU_NOT_FOUND));

        ChiTietSanPham chiTietSanPham = ChiTietSanPham.builder()
                .sanPham(sanPham)
                .mau(mau)
                .kichThuoc(kichThuoc)
                .soLuongTon(request.getSoLuongTon())
                .donGia(request.getDonGia())
                .tinhTrang(DANG_BAN)
                .build();

        return toResponse(chiTietSanPhamRepository.save(chiTietSanPham));
    }

    public ChiTietSanPhamResponse updateChiTietSanPham(Long id, ChiTietSPUpdateRq request) {
        ChiTietSanPham chiTietSanPham = chiTietSanPhamRepository.findById(id).orElseThrow(() -> new AppException(CHI_TIET_SAN_PHAM_NOT_FOUND));

        if (request.getMaSanPham() != null) {
            SanPham sanPham = sanPhamRepository.findById(request.getMaSanPham()).orElseThrow(() -> new AppException(SAN_PHAM_NOT_FOUND));
            chiTietSanPham.setSanPham(sanPham);
        }
        if (request.getMaKichThuoc() != null) {
            KichThuoc kichThuoc = kichThuocRepository.findById(request.getMaKichThuoc()).orElseThrow(() -> new AppException(KICH_THUOC_NOT_FOUND));
            chiTietSanPham.setKichThuoc(kichThuoc);
        }
        if (request.getMaMau() != null) {
            Mau mau = mauRepository.findById(request.getMaMau()).orElseThrow(() -> new AppException(MAU_NOT_FOUND));
            chiTietSanPham.setMau(mau);
        }
        if (request.getSoLuongTon() != null && request.getSoLuongTon() >= 0) {
            chiTietSanPham.setSoLuongTon(request.getSoLuongTon());
        }
        if (request.getDonGia() != null && request.getDonGia().compareTo(BigDecimal.ZERO) > 0) {
            chiTietSanPham.setDonGia(request.getDonGia());
        }
        if (request.getTinhTrang() != null) {
            chiTietSanPham.setTinhTrang(request.getTinhTrang());
        }

        return toResponse(chiTietSanPhamRepository.save(chiTietSanPham));
    }

    public void deleteChiTietSanPham(Long id) {
        ChiTietSanPham chiTietSanPham = chiTietSanPhamRepository.findById(id).orElseThrow(() -> new AppException(CHI_TIET_SAN_PHAM_NOT_FOUND));
        chiTietSanPham.setTinhTrang(NGUNG_KINH_DOANH);
        chiTietSanPhamRepository.save(chiTietSanPham);
    }

    public void restoreChiTietSanPham(Long id) {
        ChiTietSanPham chiTietSanPham = chiTietSanPhamRepository.findById(id).orElseThrow(() -> new AppException(CHI_TIET_SAN_PHAM_NOT_FOUND));
        chiTietSanPham.setTinhTrang(DANG_BAN);
    }

    private ChiTietSanPhamResponse toResponse(ChiTietSanPham chiTietSanPham) {
        LocalDateTime now = LocalDateTime.now();
        Long maSanPham = chiTietSanPham.getSanPham().getMaSanPham();
        Optional<ChiTietKhuyenMai> activePromoOpt = chiTietKhuyenMaiRepository.findActivePromotionForProduct(maSanPham, now);
        return toResponseOptimized(chiTietSanPham, activePromoOpt.orElse(null));
    }

    private ChiTietSanPhamResponse toResponseOptimized(ChiTietSanPham chiTietSanPham, ChiTietKhuyenMai promo) {
        Long maSanPham = chiTietSanPham.getSanPham().getMaSanPham();
        BigDecimal giaGoc = chiTietSanPham.getDonGia();
        BigDecimal donGiaHienTai = giaGoc;
        BigDecimal phanTramGiam = BigDecimal.ZERO;
        String tenKhuyenMai = null;
        Boolean coKhuyenMai = false;
        LocalDateTime ngayKetThuc = null;

        if (promo != null && promo.getSale() != null && promo.getSale().compareTo(BigDecimal.ZERO) > 0) {
            phanTramGiam = promo.getSale();
            BigDecimal discount = giaGoc.multiply(phanTramGiam).divide(BigDecimal.valueOf(100));
            donGiaHienTai = giaGoc.subtract(discount);
            coKhuyenMai = true;
            tenKhuyenMai = promo.getKhuyenMai() != null ? promo.getKhuyenMai().getTenKhuyenMai() : "";
            ngayKetThuc = promo.getKhuyenMai() != null ? promo.getKhuyenMai().getNgayKetThuc() : null;
        }

        return ChiTietSanPhamResponse.builder()
                .id(chiTietSanPham.getId())
                .maSanPham(maSanPham)
                .tenSanPham(chiTietSanPham.getSanPham().getTenSanPham())
                .maMau(chiTietSanPham.getMau().getMaMau())
                .tenMau(chiTietSanPham.getMau().getTenMau())
                .maKichThuoc(chiTietSanPham.getKichThuoc().getMaKichThuoc())
                .tenKichThuoc(chiTietSanPham.getKichThuoc().getTenKichThuoc())
                .soLuongTon(chiTietSanPham.getSoLuongTon())
                .donGia(donGiaHienTai)
                .giaGoc(giaGoc)
                .phanTramGiam(phanTramGiam)
                .tenKhuyenMai(tenKhuyenMai)
                .coKhuyenMai(coKhuyenMai)
                .ngayKetThucKhuyenMai(ngayKetThuc)
                .tinhTrang(chiTietSanPham.getTinhTrang())
                .build();
    }
}
