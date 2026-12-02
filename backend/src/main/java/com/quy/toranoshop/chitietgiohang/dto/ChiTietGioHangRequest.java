package com.quy.toranoshop.chitietgiohang.dto;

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
public class ChiTietGioHangRequest {
    private Long chiTietSanPhamId;
    private Integer soLuong;
}
