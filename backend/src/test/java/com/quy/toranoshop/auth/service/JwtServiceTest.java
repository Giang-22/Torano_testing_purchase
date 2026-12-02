package com.quy.toranoshop.auth.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.quy.toranoshop.enums.LoaiTaiKhoan;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey", "dev-only-secret-key-do-not-use-in-production-must-be-at-least-64-chars-long-for-hs512");
        ReflectionTestUtils.setField(jwtService, "expirationDays", 7L);
    }

    @Test
    void generatesAndVerifiesValidToken() {
        TaiKhoan taiKhoan = TaiKhoan.builder()
                .maTaiKhoan(99L)
                .email("admin@torano.vn")
                .loaiTaiKhoan(LoaiTaiKhoan.QUAN_TRI)
                .build();

        String token = jwtService.generateToken(taiKhoan);

        assertNotNull(token);
        assertTrue(token.contains("."));
        assertTrue(jwtService.verifyToken(token));
        assertEquals("admin@torano.vn", jwtService.extractEmail(token));
        assertEquals(99L, jwtService.extractMaTaiKhoan(token));
    }

    @Test
    void rejectsInvalidToken() {
        assertFalse(jwtService.verifyToken("invalid.token.here"));
    }
}
