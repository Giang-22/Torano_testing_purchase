package com.quy.toranoshop.donhang.dto;

import com.quy.toranoshop.chitietdonhang.dto.ChiTietDonHangResponse;
import com.quy.toranoshop.enums.TrangThaiDonHang;
import com.quy.toranoshop.enums.TrangThaiThanhToan;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonHangResponse {
    private Long maDonHang;
    private String maDonHangCode;
    private LocalDateTime ngayLap;
    private String ghiChu;
    private BigDecimal tongTienHang;
    private BigDecimal phiVanChuyen;
    private BigDecimal tienGiamGia;
    private BigDecimal thanhTien;
    private TrangThaiDonHang trangThai;
    private TrangThaiThanhToan trangThaiThanhToan;
    private String tenKhachHang;
    private String soDienThoai;
    private String email;
    private String diaChiGiaoHang;
    private Long maPhuongThucThanhToan;
    private String tenPhuongThucThanhToan;
    private Long maPhuongThucVanChuyen;
    private String tenPhuongThucVanChuyen;
    private String maGiamGiaCode;
    private List<ChiTietDonHangResponse> items;
}
