package com.quy.toranoshop.phuongthucvanchuyen.dto;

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
public class PhuongThucVanChuyenResponse {
    private Long maPhuongThucVanChuyen;
    private String tenPhuongThucVanChuyen;
    private BigDecimal phiVanChuyen;
}
