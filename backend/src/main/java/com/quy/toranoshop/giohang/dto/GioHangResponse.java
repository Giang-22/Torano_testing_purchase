package com.quy.toranoshop.giohang.dto;

import com.quy.toranoshop.chitietgiohang.dto.ChiTietGioHangResponse;
import java.math.BigDecimal;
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
public class GioHangResponse {
    private Long maGioHang;
    private Long maKhachHang;
    private BigDecimal tongTien;
    private Integer tongSoLuong;
    private List<ChiTietGioHangResponse> items;
}
