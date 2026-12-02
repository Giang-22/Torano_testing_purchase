package com.quy.toranoshop.common.config;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.quy.toranoshop.auth.service.JwtService;
import com.quy.toranoshop.enums.LoaiTaiKhoan;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.web.FilterChainProxy;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
class SecurityAuthorizationTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private FilterChainProxy springSecurityFilterChain;

    @Autowired
    private JwtService jwtService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .addFilter(springSecurityFilterChain)
                .build();
    }

    @Test
    void publicCatalogEndpointsAreAccessibleWithoutToken() throws Exception {
        mockMvc.perform(get("/api/san-pham")).andExpect(status().isOk());
        mockMvc.perform(get("/api/danh-muc")).andExpect(status().isOk());
        mockMvc.perform(get("/api/mau")).andExpect(status().isOk());
        mockMvc.perform(get("/api/kich-thuoc")).andExpect(status().isOk());
        mockMvc.perform(get("/api/chi-tiet-san-pham")).andExpect(status().isOk());
        mockMvc.perform(get("/api/phuong-thuc-thanh-toan")).andExpect(status().isOk());
        mockMvc.perform(get("/api/phuong-thuc-van-chuyen")).andExpect(status().isOk());
        mockMvc.perform(get("/api/giam-gia")).andExpect(status().isOk());
        mockMvc.perform(get("/api/dia-chi/goi-y")).andExpect(status().isOk());
    }

    @Test
    void publicEndpointsAndChatbotIgnoreStaleNonJwtBearerToken() throws Exception {
        String staleOpaqueToken = "old_opaque_session_token_not_a_jwt";

        mockMvc.perform(get("/api/san-pham")
                        .header("Authorization", "Bearer " + staleOpaqueToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/gio-hang/count")
                        .header("Authorization", "Bearer " + staleOpaqueToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(0));

        mockMvc.perform(post("/api/chatbot/message")
                        .header("Authorization", "Bearer " + staleOpaqueToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"Tư vấn áo polo đang bán\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void cartCountIsAccessibleToGuests() throws Exception {
        mockMvc.perform(get("/api/gio-hang/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(0));
    }

    @Test
    void protectedEndpointsRejectUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/api/don-hang"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(1021));

        mockMvc.perform(get("/api/gio-hang"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(1021));

        mockMvc.perform(post("/api/gio-hang/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"chiTietSanPhamId\":1,\"soLuong\":1}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(1021));
    }

    @Test
    void adminEndpointsRejectUserRole() throws Exception {
        TaiKhoan user = TaiKhoan.builder()
                .maTaiKhoan(9991L)
                .email("user-test@gmail.com")
                .loaiTaiKhoan(LoaiTaiKhoan.NGUOI_DUNG)
                .build();
        String userToken = jwtService.generateToken(user);

        mockMvc.perform(get("/api/don-hang/admin")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(1030));

        mockMvc.perform(get("/api/tai-khoan")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(1030));

        mockMvc.perform(delete("/api/danh-muc/999")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(1030));

        mockMvc.perform(post("/api/san-pham")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value(1030));
    }

    @Test
    void adminEndpointsAcceptAdminRole() throws Exception {
        TaiKhoan admin = TaiKhoan.builder()
                .maTaiKhoan(9992L)
                .email("admin-test@torano.vn")
                .loaiTaiKhoan(LoaiTaiKhoan.QUAN_TRI)
                .build();
        String adminToken = jwtService.generateToken(admin);

        mockMvc.perform(get("/api/don-hang/admin")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/tai-khoan")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void chatbotEndpointAllowsAccessWithoutToken() throws Exception {
        mockMvc.perform(post("/api/chatbot/message")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"message\":\"chào shop\"}"))
                .andExpect(status().isOk());
    }
}
