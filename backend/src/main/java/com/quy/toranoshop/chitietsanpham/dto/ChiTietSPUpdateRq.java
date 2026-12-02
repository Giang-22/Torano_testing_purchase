package com.quy.toranoshop.chitietsanpham.dto;

import com.quy.toranoshop.enums.TinhTrang;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChiTietSPUpdateRq {
    private Long maSanPham;
    private Long maMau;
    private Long maKichThuoc;
    @Min(value = 0, message = "Vui lòng nhập số lượng tồn hợp lệ")
    private Integer soLuongTon;
    @DecimalMin(value = "1000.0", message = "Vui lòng nhập số tiền hợp lệ")
    private BigDecimal donGia;
    private TinhTrang tinhTrang;
}
