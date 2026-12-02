package com.quy.toranoshop.taikhoan.dto;

import com.quy.toranoshop.enums.LoaiTaiKhoan;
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
public class TaiKhoanResponse {

    private Long maTaiKhoan;
    private String email;
    private LoaiTaiKhoan loaiTaiKhoan;
}
