package com.quy.toranoshop.chitietgiohang.dto;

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
public class ChiTietGioHangResponse {
    private Long id;
    private Long chiTietSanPhamId;
    private Long maSanPham;
    private String maSp;
    private String tenSp;
    private String hinhAnh;
    private String mauSac;
    private String mauSacHex;
    private String kichThuoc;
    private BigDecimal donGia;
    private BigDecimal giaGoc;
    private Integer soLuong;
    private Integer tonKho;
    private BigDecimal thanhTien;
    private Boolean selected;
}
