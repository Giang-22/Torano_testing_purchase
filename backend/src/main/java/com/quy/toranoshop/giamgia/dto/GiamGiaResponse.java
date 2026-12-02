package com.quy.toranoshop.giamgia.dto;

import com.quy.toranoshop.enums.LoaiHinhGiamGia;
import java.math.BigDecimal;
import java.time.LocalDateTime;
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
public class GiamGiaResponse {
    private Long maGiamGia;
    private String maCode;
    private String tenGiamGia;
    private BigDecimal giaTriGiam;
    private Integer soLuong;
    private BigDecimal donHangToiThieu;
    private LocalDateTime ngayBatDau;
    private LocalDateTime ngayKetThuc;
    private LoaiHinhGiamGia loaiHinhGiamGia;
}
