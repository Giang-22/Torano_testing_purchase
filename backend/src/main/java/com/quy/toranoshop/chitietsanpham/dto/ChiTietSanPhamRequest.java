package com.quy.toranoshop.chitietsanpham.dto;

import com.quy.toranoshop.enums.TinhTrang;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ChiTietSanPhamRequest {
    @NotNull
    private Long maSanPham;
    @NotNull
    private Long maMau;
    @NotNull
    private Long maKichThuoc;
    @NotNull
    @Min(value = 0, message = "Vui lòng nhập số lượng tồn hợp lệ")
    private Integer soLuongTon;
    @NotNull
    @DecimalMin(value = "1000.0", message = "Vui lòng nhập số tiền hợp lệ")
    private BigDecimal donGia;
    private TinhTrang tinhTrang;
}
