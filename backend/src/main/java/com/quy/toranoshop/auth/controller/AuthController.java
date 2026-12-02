package com.quy.toranoshop.auth.controller;

import com.quy.toranoshop.auth.dto.AuthResponse;
import com.quy.toranoshop.auth.dto.DangKyRequest;
import com.quy.toranoshop.auth.dto.DangNhapRequest;
import com.quy.toranoshop.auth.service.AuthService;
import com.quy.toranoshop.auth.service.AuthSessionService;
import com.quy.toranoshop.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final AuthSessionService authSessionService;

    @PostMapping("/dang-ky")
    public ApiResponse<AuthResponse> dangKy(@RequestBody DangKyRequest request) {
        return ApiResponse.success("Đăng ký tài khoản thành công", authService.dangKy(request));
    }

    @PostMapping("/dang-nhap")
    public ApiResponse<AuthResponse> dangNhap(@RequestBody DangNhapRequest request) {
        return ApiResponse.success("Đăng nhập thành công", authService.dangNhap(request));
    }

    @DeleteMapping("/session")
    public ApiResponse<Void> logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        if (authorization != null && authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
            authSessionService.revoke(authorization.substring(7).trim());
        }
        return ApiResponse.success("Đăng xuất thành công", null);
    }
}
