package com.quy.toranoshop.auth.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.quy.toranoshop.auth.entity.AuthSession;
import com.quy.toranoshop.auth.repository.AuthSessionRepository;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class AuthSessionServiceTest {

    @Test
    void storesOnlyAHashOfIssuedBearerToken() {
        AuthSessionRepository repository = mock(AuthSessionRepository.class);
        AuthSessionService service = new AuthSessionService(repository);

        String token = service.create(TaiKhoan.builder().maTaiKhoan(12L).build());

        ArgumentCaptor<AuthSession> captor = ArgumentCaptor.forClass(AuthSession.class);
        verify(repository).save(captor.capture());
        assertTrue(token.length() >= 40);
        assertEquals(64, captor.getValue().getTokenHash().length());
        assertNotEquals(token, captor.getValue().getTokenHash());
        verify(repository).deleteByExpiresAtBefore(any());
    }

    @Test
    void absentTokenDoesNotLookUpAnAccount() {
        AuthSessionRepository repository = mock(AuthSessionRepository.class);
        AuthSessionService service = new AuthSessionService(repository);

        assertTrue(service.findAccount(null).isEmpty());
    }
}
