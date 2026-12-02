package com.quy.toranoshop.giamgia.service;

import com.quy.toranoshop.enums.LoaiHinhGiamGia;
import com.quy.toranoshop.giamgia.dto.GiamGiaResponse;
import com.quy.toranoshop.giamgia.entity.GiamGia;
import com.quy.toranoshop.giamgia.repository.GiamGiaRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class GiamGiaService {

    private final GiamGiaRepository giamGiaRepository;

    public List<GiamGiaResponse> layDanhSachGiamGia() {
        return giamGiaRepository.findAll().stream()
                .map(this::mapToResponse)
                .toList();
    }

    private GiamGiaResponse mapToResponse(GiamGia g) {
        String code = (g.getMaCode() != null && !g.getMaCode().isBlank())
                ? g.getMaCode().trim()
                : "VOUCHER" + g.getMaGiamGia();
        String ten = taoTenGiamGia(g);
        BigDecimal minOrder = g.getDonHangToiThieu() != null ? g.getDonHangToiThieu() : tinhDonHangToiThieu(code);

        return GiamGiaResponse.builder()
                .maGiamGia(g.getMaGiamGia())
                .maCode(code)
                .tenGiamGia(ten)
                .giaTriGiam(g.getGiaTriGiam())
                .soLuong(g.getSoLuong())
                .donHangToiThieu(minOrder)
                .ngayBatDau(g.getNgayBatDau())
                .ngayKetThuc(g.getNgayKetThuc())
                .loaiHinhGiamGia(g.getLoaiHinhGiamGia())
                .build();
    }

    private String taoTenGiamGia(GiamGia g) {
        if (g.getLoaiHinhGiamGia() == LoaiHinhGiamGia.PHAN_TRAM) {
            long pt = g.getGiaTriGiam() != null ? g.getGiaTriGiam().longValue() : 0;
            return "Giảm " + pt + "%";
        }
        long val = g.getGiaTriGiam() != null ? g.getGiaTriGiam().longValue() : 0;
        return "Giảm " + String.format("%,d", val).replace(',', '.') + "đ";
    }

    // Dữ liệu demo
    private BigDecimal tinhDonHangToiThieu(String code) {
        if ("TORANO50K".equalsIgnoreCase(code)) {
            return BigDecimal.valueOf(500000);
        }
        if ("TORANO100K".equalsIgnoreCase(code)) {
            return BigDecimal.valueOf(1000000);
        }
        if ("GIAM10".equalsIgnoreCase(code)) {
            return BigDecimal.valueOf(10);
        }
        return BigDecimal.valueOf(300000);
    }
}
