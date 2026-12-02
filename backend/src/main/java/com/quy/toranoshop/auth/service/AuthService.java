package com.quy.toranoshop.auth.service;

import com.quy.toranoshop.auth.dto.AuthResponse;
import com.quy.toranoshop.auth.dto.DangKyRequest;
import com.quy.toranoshop.auth.dto.DangNhapRequest;
import com.quy.toranoshop.common.exception.AppException;
import com.quy.toranoshop.enums.ErrorCode;
import com.quy.toranoshop.enums.LoaiTaiKhoan;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import com.quy.toranoshop.taikhoan.repository.TaiKhoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final TaiKhoanRepository taiKhoanRepository;
    private final AuthSessionService authSessionService;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse dangKy(DangKyRequest request) {
        if (taiKhoanRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_EXISTED);
        }

        TaiKhoan taiKhoan = TaiKhoan.builder()
                .email(request.getEmail())
                .matKhau(passwordEncoder.encode(request.getMatKhau()))
                .loaiTaiKhoan(LoaiTaiKhoan.NGUOI_DUNG)
                .build();

        TaiKhoan saved = taiKhoanRepository.save(taiKhoan);
        return toResponse(saved, jwtService.generateToken(saved));
    }

    public AuthResponse dangNhap(DangNhapRequest request) {
        TaiKhoan taiKhoan = taiKhoanRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.TAI_KHOAN_NOT_FOUND));

        boolean hopLe = passwordEncoder.matches(request.getMatKhau(), taiKhoan.getMatKhau());
        if (!hopLe) {
            throw new AppException(ErrorCode.SAI_MAT_KHAU);
        }

        return toResponse(taiKhoan, jwtService.generateToken(taiKhoan));
    }

    private AuthResponse toResponse(TaiKhoan taiKhoan, String token) {
        return AuthResponse.builder()
                .maTaiKhoan(taiKhoan.getMaTaiKhoan())
                .email(taiKhoan.getEmail())
                .loaiTaiKhoan(taiKhoan.getLoaiTaiKhoan())
                .token(token)
                .build();
    }
}
