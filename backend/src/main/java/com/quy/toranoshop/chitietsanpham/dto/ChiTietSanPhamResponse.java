package com.quy.toranoshop.chitietsanpham.dto;

import com.quy.toranoshop.enums.TinhTrang;
import java.math.BigDecimal;
import java.time.LocalDateTime;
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
public class ChiTietSanPhamResponse {
    private Long id;
    private Long maSanPham;
    private String tenSanPham;
    private Long maMau;
    private String tenMau;
    private Long maKichThuoc;
    private String tenKichThuoc;
    private Integer soLuongTon;
    private BigDecimal donGia;
    private BigDecimal giaGoc;
    private BigDecimal phanTramGiam;
    private String tenKhuyenMai;
    private Boolean coKhuyenMai;
    private LocalDateTime ngayKetThucKhuyenMai;
    private TinhTrang tinhTrang;
}
