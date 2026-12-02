package com.quy.toranoshop.giohang.dto;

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
public class GioHangRequest {
    private Long maKhachHang;
    private Long maTaiKhoan;
    private BigDecimal tongTien;
}
