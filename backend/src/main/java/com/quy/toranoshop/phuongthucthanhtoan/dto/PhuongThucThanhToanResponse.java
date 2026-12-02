package com.quy.toranoshop.phuongthucthanhtoan.dto;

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
public class PhuongThucThanhToanResponse {
    private Long maPhuongThucThanhToan;
    private String tenPhuongThucThanhToan;
}
