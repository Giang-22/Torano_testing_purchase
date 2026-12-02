package com.quy.toranoshop.auth.service;

import com.quy.toranoshop.auth.entity.AuthSession;
import com.quy.toranoshop.auth.repository.AuthSessionRepository;
import com.quy.toranoshop.enums.LoaiTaiKhoan;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import com.quy.toranoshop.taikhoan.repository.TaiKhoanRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthSessionService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long SESSION_HOURS = 24;
    private final AuthSessionRepository authSessionRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final JwtService jwtService;

    public AuthSessionService(AuthSessionRepository authSessionRepository) {
        this(authSessionRepository, null, null);
    }

    @Autowired
    public AuthSessionService(AuthSessionRepository authSessionRepository,
                              TaiKhoanRepository taiKhoanRepository,
                              JwtService jwtService) {
        this.authSessionRepository = authSessionRepository;
        this.taiKhoanRepository = taiKhoanRepository;
        this.jwtService = jwtService;
    }

    @Transactional
    public String create(TaiKhoan account) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        LocalDateTime now = LocalDateTime.now();
        authSessionRepository.deleteByExpiresAtBefore(now);
        authSessionRepository.save(new AuthSession(hash(token), account, now.plusHours(SESSION_HOURS)));
        return token;
    }

    @Transactional(readOnly = true)
    public Optional<TaiKhoan> findAccount(String token) {
        if (token == null || token.isBlank()) return Optional.empty();
        if (token.contains(".")) {
            if (jwtService != null && jwtService.verifyToken(token)) {
                Long maTaiKhoan = jwtService.extractMaTaiKhoan(token);
                String email = jwtService.extractEmail(token);
                LoaiTaiKhoan loaiTaiKhoan = jwtService.extractRole(token);

                if (taiKhoanRepository != null) {
                    if (maTaiKhoan != null) {
                        Optional<TaiKhoan> byId = taiKhoanRepository.findById(maTaiKhoan);
                        if (byId.isPresent()) return byId;
                    }
                    if (email != null) {
                        Optional<TaiKhoan> byEmail = taiKhoanRepository.findByEmail(email);
                        if (byEmail.isPresent()) return byEmail;
                    }
                }

                if (maTaiKhoan != null || email != null) {
                    return Optional.of(TaiKhoan.builder()
                            .maTaiKhoan(maTaiKhoan)
                            .email(email)
                            .loaiTaiKhoan(loaiTaiKhoan != null ? loaiTaiKhoan : LoaiTaiKhoan.NGUOI_DUNG)
                            .build());
                }
            }
            return Optional.empty();
        }
        return authSessionRepository.findByTokenHashAndExpiresAtAfter(hash(token), LocalDateTime.now())
                .map(AuthSession::getTaiKhoan);
    }

    @Transactional
    public void revoke(String token) {
        if (token != null && !token.isBlank() && !token.contains(".")) {
            authSessionRepository.deleteByTokenHash(hash(token));
        }
    }

    private String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }
}
