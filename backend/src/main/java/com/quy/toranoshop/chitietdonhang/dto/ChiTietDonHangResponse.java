package com.quy.toranoshop.chitietdonhang.dto;

import java.math.BigDecimal;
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
public class ChiTietDonHangResponse {
    private Long id;
    private Long chiTietSanPhamId;
    private Long maSanPham;
    private String tenSanPham;
    private String tenMau;
    private String tenKichThuoc;
    private String hinhAnh;
    private Integer soLuong;
    private BigDecimal giaBan;
    private BigDecimal thanhTien;
}
