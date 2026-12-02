package com.quy.toranoshop.sanpham.dto;
import com.quy.toranoshop.enums.TinhTrang;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SanPhamRequest {
    private String tenSanPham;
    private TinhTrang tinhTrang;
    private String thuongHieu;
    private String moTa;
    private Long maDanhMuc;
    private List<String> hinhAnh;
}
