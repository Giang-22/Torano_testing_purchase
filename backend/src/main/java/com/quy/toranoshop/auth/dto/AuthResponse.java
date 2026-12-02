package com.quy.toranoshop.auth.dto;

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
public class AuthResponse {

    private Long maTaiKhoan;
    private String email;
    private LoaiTaiKhoan loaiTaiKhoan;
    private String token;
}
