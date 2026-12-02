package com.quy.toranoshop.diachi.dto;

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
public class DiaChiResponse {
    private Long id;
    private String tenKhachHang;
    private String soDienThoai;
    private String email;
    private String tinhThanh;
    private String quanHuyen;
    private String phuongXa;
    private String diaChiCuThe;
    private String diaChiDayDu;
}
