package com.quy.toranoshop.chatbot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.quy.toranoshop.auth.service.AuthSessionService;
import com.quy.toranoshop.chatbot.dto.ChatbotRequest;
import com.quy.toranoshop.chatbot.dto.ChatbotResponse;
import com.quy.toranoshop.chitietkhuyenmai.repository.ChiTietKhuyenMaiRepository;
import com.quy.toranoshop.chitietsanpham.dto.ChiTietSanPhamResponse;
import com.quy.toranoshop.chitietsanpham.service.ChiTietSanPhamService;
import com.quy.toranoshop.donhang.service.DonHangService;
import com.quy.toranoshop.khuyenmai.repository.KhuyenMaiRepository;
import com.quy.toranoshop.phuongthucthanhtoan.repository.PhuongThucThanhToanRepository;
import com.quy.toranoshop.phuongthucvanchuyen.repository.PhuongThucVanChuyenRepository;
import com.quy.toranoshop.sanpham.service.SanPhamService;
import com.quy.toranoshop.sanpham.dto.SanPhamResponse;
import com.quy.toranoshop.enums.TinhTrang;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class ChatbotServiceTest {

    @Test
    void answersProductPriceAndStockDirectlyFromCatalogFacts() {
        AuthSessionService sessions = mock(AuthSessionService.class);
        SanPhamService products = mock(SanPhamService.class);
        ChiTietSanPhamService variants = mock(ChiTietSanPhamService.class);
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), sessions,
                products, variants, mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class),
                mock(DonHangService.class), mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        when(sessions.findAccount(null)).thenReturn(Optional.empty());
        when(products.getAllSanPham()).thenReturn(List.of(SanPhamResponse.builder()
                .maSanPham(7L).tenSanPham("Áo polo Torano").tenDanhMuc("Áo Polo")
                .tinhTrang(TinhTrang.DANG_BAN).build()));
        when(variants.getAllChiTietSanPham()).thenReturn(List.of(ChiTietSanPhamResponse.builder()
                .maSanPham(7L).tenMau("Đen").tenKichThuoc("M").donGia(new BigDecimal("449000"))
                .giaGoc(new BigDecimal("499000")).soLuongTon(12).phanTramGiam(BigDecimal.ZERO)
                .tinhTrang(TinhTrang.DANG_BAN).build()));
        ChatbotRequest request = new ChatbotRequest();
        request.setMessage("Áo polo Torano giá bao nhiêu và còn hàng không?");

        ChatbotResponse response = service.reply(request, null);

        assertTrue(response.message().contains("449.000đ"));
        assertTrue(response.message().contains("tồn 12"));
    }

    @Test
    void answersCheapestFollowUpUsingTheProductFromConversationContext() {
        AuthSessionService sessions = mock(AuthSessionService.class);
        SanPhamService products = mock(SanPhamService.class);
        ChiTietSanPhamService variants = mock(ChiTietSanPhamService.class);
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), sessions,
                products, variants, mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class),
                mock(DonHangService.class), mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        when(sessions.findAccount(null)).thenReturn(Optional.empty());
        when(products.getAllSanPham()).thenReturn(List.of(SanPhamResponse.builder()
                .maSanPham(12L).tenSanPham("Áo sơ mi Office Classic").tenDanhMuc("Áo sơ mi")
                .tinhTrang(TinhTrang.DANG_BAN).build(),
                SanPhamResponse.builder().maSanPham(13L).tenSanPham("Quần âu giá tốt")
                        .tenDanhMuc("Quần Âu").tinhTrang(TinhTrang.DANG_BAN).build()));
        when(variants.getAllChiTietSanPham()).thenReturn(List.of(
                ChiTietSanPhamResponse.builder().maSanPham(12L).tenMau("Trắng").tenKichThuoc("M")
                        .donGia(new BigDecimal("499000")).soLuongTon(4).tinhTrang(TinhTrang.DANG_BAN).build(),
                ChiTietSanPhamResponse.builder().maSanPham(12L).tenMau("Xanh nhạt").tenKichThuoc("L")
                        .donGia(new BigDecimal("449000")).soLuongTon(2).tinhTrang(TinhTrang.DANG_BAN).build(),
                ChiTietSanPhamResponse.builder().maSanPham(13L).tenMau("Đen").tenKichThuoc("M")
                        .donGia(new BigDecimal("299000")).soLuongTon(8).tinhTrang(TinhTrang.DANG_BAN).build()));
        ChatbotRequest request = new ChatbotRequest();
        request.setMessage("tìm cho t 1 cái áo rẻ nhất");
        ChatbotRequest.ChatTurn previousQuestion = new ChatbotRequest.ChatTurn();
        previousQuestion.setRole("user");
        previousQuestion.setContent("Áo sơ mi Office Classic giá bao nhiêu?");
        request.setHistory(List.of(previousQuestion));

        ChatbotResponse response = service.reply(request, null);

        assertTrue(response.message().contains("Office Classic"));
        assertTrue(response.message().contains("449.000đ"));
        assertTrue(response.message().contains("Xanh nhạt"));
        assertTrue(!response.message().contains("499.000đ"));
        assertTrue(!response.message().contains("Quần âu"));
    }

    @Test
    void asksCustomerToSignInBeforeLookingUpPersonalOrders() {
        AuthSessionService sessions = mock(AuthSessionService.class);
        DonHangService orders = mock(DonHangService.class);
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), sessions,
                mock(SanPhamService.class), mock(ChiTietSanPhamService.class),
                mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class), orders,
                mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        when(sessions.findAccount(null)).thenReturn(Optional.empty());
        ChatbotRequest request = new ChatbotRequest();
        request.setMessage("Tra cứu trạng thái đơn hàng của tôi");

        ChatbotResponse response = service.reply(request, null);

        assertEquals("ORDER", response.role().name());
        assertTrue(response.loginRequired());
        verify(orders, never()).layLichSuDonHangCuaTaiKhoan(org.mockito.ArgumentMatchers.anyLong());
    }

    @Test
    void givesGeneralOrderTrackingGuidanceWithoutTreatingItAsPrivateLookup() {
        AuthSessionService sessions = mock(AuthSessionService.class);
        DonHangService orders = mock(DonHangService.class);
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), sessions,
                mock(SanPhamService.class), mock(ChiTietSanPhamService.class),
                mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class), orders,
                mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        when(sessions.findAccount(null)).thenReturn(Optional.empty());
        ChatbotRequest request = new ChatbotRequest();
        for (String question : List.of("Cách theo dõi đơn hàng", "Torano có hỗ trợ theo dõi đơn hàng không?")) {
            request.setMessage(question);
            ChatbotResponse response = service.reply(request, null);
            assertTrue(response.message().contains("Đăng nhập tài khoản"));
            assertTrue(!response.loginRequired());
        }
        verify(orders, never()).layLichSuDonHangCuaTaiKhoan(org.mockito.ArgumentMatchers.anyLong());
    }

    @Test
    void givesFriendlySizeAdviceWithBodyMeasurements() {
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), mock(AuthSessionService.class),
                mock(SanPhamService.class), mock(ChiTietSanPhamService.class),
                mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class),
                mock(DonHangService.class), mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        ChatbotRequest request = new ChatbotRequest();
        request.setMessage("t m71 50kg thì áo size j");

        ChatbotResponse response = service.reply(request, null);

        assertEquals("PRODUCT", response.role().name());
        assertTrue(response.message().contains("size S"));
        assertTrue(response.message().contains("dòng áo nào"));
    }

    @Test
    void answersExchangePolicyFriendlyAndClearly() {
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), mock(AuthSessionService.class),
                mock(SanPhamService.class), mock(ChiTietSanPhamService.class),
                mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class),
                mock(DonHangService.class), mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        ChatbotRequest request = new ChatbotRequest();
        request.setMessage("Chính sách đổi trả hàng của shop như thế nào?");

        ChatbotResponse response = service.reply(request, null);

        assertEquals("ORDER", response.role().name());
        assertTrue(response.message().contains("7 ngày"));
    }

    @Test
    void asksClarifyingQuestionsWhenStylingOrProductRequestIsVague() {
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), mock(AuthSessionService.class),
                mock(SanPhamService.class), mock(ChiTietSanPhamService.class),
                mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class),
                mock(DonHangService.class), mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));

        ChatbotRequest stylingRequest = new ChatbotRequest();
        stylingRequest.setMessage("phối đồ giúp mình");
        ChatbotResponse stylingReply = service.reply(stylingRequest, null);
        assertEquals("STYLING", stylingReply.role().name());
        assertTrue(stylingReply.message().contains("mặc đi đâu"));

        ChatbotRequest occasionOnlyStyling = new ChatbotRequest();
        occasionOnlyStyling.setMessage("tìm cho t bộ quần áo đi chơi");
        ChatbotResponse occasionOnlyReply = service.reply(occasionOnlyStyling, null);
        assertEquals("STYLING", occasionOnlyReply.role().name());
        assertTrue(occasionOnlyReply.message().contains("phong cách"));
        assertTrue(!occasionOnlyReply.message().contains("("));

        ChatbotRequest productRequest = new ChatbotRequest();
        productRequest.setMessage("tìm đồ cho mình");
        ChatbotResponse productReply = service.reply(productRequest, null);
        assertEquals("PRODUCT", productReply.role().name());
        assertTrue(productReply.message().contains("loại trang phục"));
        assertTrue(!productReply.message().contains("("));
    }

    @Test
    void givesConciseProductSummaryUnlessCustomerAsksForDetails() {
        AuthSessionService sessions = mock(AuthSessionService.class);
        SanPhamService products = mock(SanPhamService.class);
        ChiTietSanPhamService variants = mock(ChiTietSanPhamService.class);
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), sessions,
                products, variants, mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class),
                mock(DonHangService.class), mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        when(sessions.findAccount(null)).thenReturn(Optional.empty());
        when(products.getAllSanPham()).thenReturn(List.of(
                SanPhamResponse.builder().maSanPham(1L).tenSanPham("Áo polo HSTP904").tenDanhMuc("Áo Polo").moTa("Chất liệu Smart Fabric").tinhTrang(TinhTrang.DANG_BAN).build(),
                SanPhamResponse.builder().maSanPham(29L).tenSanPham("Short khaki HSBK800").tenDanhMuc("Quần Shorts").tinhTrang(TinhTrang.DANG_BAN).build()
        ));
        when(variants.getAllChiTietSanPham()).thenReturn(List.of(
                ChiTietSanPhamResponse.builder().maSanPham(1L).tenMau("Trắng").tenKichThuoc("M").donGia(new BigDecimal("449000")).soLuongTon(10).tinhTrang(TinhTrang.DANG_BAN).build(),
                ChiTietSanPhamResponse.builder().maSanPham(29L).tenMau("Be").tenKichThuoc("30").donGia(new BigDecimal("490000")).soLuongTon(15).tinhTrang(TinhTrang.DANG_BAN).build()
        ));

        ChatbotRequest stylingReq = new ChatbotRequest();
        stylingReq.setMessage("bộ quần áo đi chơi biển năng động với quần short");
        ChatbotResponse stylingRes = service.reply(stylingReq, null);

        assertTrue(stylingRes.message().contains("Áo polo HSTP904 — 449.000đ · Còn hàng"));
        assertTrue(stylingRes.message().contains("Short khaki HSBK800 — 490.000đ · Còn hàng"));
        assertTrue(stylingRes.message().contains("/san-pham/1"));
        assertTrue(!stylingRes.message().contains("Màu:"));
        assertTrue(!stylingRes.message().contains("Size:"));
    }

    @Test
    void filtersByColorAndPriceAndHandlesMultiTurnDetails() {
        AuthSessionService sessions = mock(AuthSessionService.class);
        SanPhamService products = mock(SanPhamService.class);
        ChiTietSanPhamService variants = mock(ChiTietSanPhamService.class);
        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), sessions,
                products, variants, mock(ChiTietKhuyenMaiRepository.class), mock(KhuyenMaiRepository.class),
                mock(DonHangService.class), mock(PhuongThucThanhToanRepository.class),
                mock(PhuongThucVanChuyenRepository.class));
        when(sessions.findAccount(null)).thenReturn(Optional.empty());
        when(products.getAllSanPham()).thenReturn(List.of(
                SanPhamResponse.builder().maSanPham(1L).tenSanPham("Áo polo HSTP904").tenDanhMuc("Áo Polo").moTa("Smart Fabric").tinhTrang(TinhTrang.DANG_BAN).build(),
                SanPhamResponse.builder().maSanPham(3L).tenSanPham("Áo polo HSTP305").tenDanhMuc("Áo Polo").moTa("IceMax").tinhTrang(TinhTrang.DANG_BAN).build(),
                SanPhamResponse.builder().maSanPham(9L).tenSanPham("Áo Tshirt active HSTS902").tenDanhMuc("Áo Thun").tinhTrang(TinhTrang.DANG_BAN).build()
        ));
        when(variants.getAllChiTietSanPham()).thenReturn(List.of(
                ChiTietSanPhamResponse.builder().maSanPham(1L).tenMau("Đen").tenKichThuoc("M").donGia(new BigDecimal("449000")).soLuongTon(10).tinhTrang(TinhTrang.DANG_BAN).build(),
                ChiTietSanPhamResponse.builder().maSanPham(3L).tenMau("Trắng").tenKichThuoc("L").donGia(new BigDecimal("650000")).soLuongTon(5).tinhTrang(TinhTrang.DANG_BAN).build(),
                ChiTietSanPhamResponse.builder().maSanPham(9L).tenMau("Xám").tenKichThuoc("M").donGia(new BigDecimal("350000")).soLuongTon(8).tinhTrang(TinhTrang.DANG_BAN).build()
        ));

        // 1. Tìm áo thun ("Áo Tshirt" trong DB)
        ChatbotRequest tshirtReq = new ChatbotRequest();
        tshirtReq.setMessage("tìm áo thun");
        ChatbotResponse tshirtRes = service.reply(tshirtReq, null);
        assertTrue(tshirtRes.message().contains("HSTS902"));
        assertTrue(!tshirtRes.message().contains("HSTP904"));

        // 2. Lọc áo polo dưới 500k
        ChatbotRequest budgetReq = new ChatbotRequest();
        budgetReq.setMessage("tìm áo polo dưới 500k");
        ChatbotResponse budgetRes = service.reply(budgetReq, null);
        assertTrue(budgetRes.message().contains("HSTP904"));
        assertTrue(!budgetRes.message().contains("HSTP305"));

        // 3. Hỏi chi tiết ở lượt tiếp theo dựa vào câu trả lời của bot
        ChatbotRequest.ChatTurn userTurn = new ChatbotRequest.ChatTurn();
        userTurn.setRole("user");
        userTurn.setContent("tìm áo polo dưới 500k");
        ChatbotRequest.ChatTurn botTurn = new ChatbotRequest.ChatTurn();
        botTurn.setRole("assistant");
        botTurn.setContent(budgetRes.message());
        ChatbotRequest detailReq = new ChatbotRequest();
        detailReq.setMessage("mẫu này còn màu gì và size nào?");
        detailReq.setHistory(List.of(userTurn, botTurn));
        ChatbotResponse detailRes = service.reply(detailReq, null);
        assertTrue(detailRes.message().contains("Màu Đen"));
        assertTrue(detailRes.message().contains("size M"));
        assertTrue(detailRes.message().contains("tồn 10"));

        // 4. Hỏi "sản phẩm đắt nhất", "sản phẩm nào ít tiền nhất", "sản phẩm nào rẻ tiền nhất"
        ChatbotRequest mostExpensiveReq = new ChatbotRequest();
        mostExpensiveReq.setMessage("sản phẩm đắt nhất");
        mostExpensiveReq.setHistory(List.of(userTurn, botTurn));
        ChatbotResponse mostExpensiveRes = service.reply(mostExpensiveReq, null);
        assertTrue(mostExpensiveRes.message().contains("HSTP305"));
        assertTrue(mostExpensiveRes.message().contains("650.000đ"));

        ChatbotRequest leastMoneyReq = new ChatbotRequest();
        leastMoneyReq.setMessage("sản phẩm nào ít tiền nhất");
        leastMoneyReq.setHistory(List.of(userTurn, botTurn));
        ChatbotResponse leastMoneyRes = service.reply(leastMoneyReq, null);
        assertTrue(leastMoneyRes.message().contains("HSTS902"));
        assertTrue(leastMoneyRes.message().contains("350.000đ"));

        ChatbotRequest cheapMoneyReq = new ChatbotRequest();
        cheapMoneyReq.setMessage("sản phẩm nào rẻ tiền nhất");
        ChatbotResponse cheapMoneyRes = service.reply(cheapMoneyReq, null);
        assertTrue(cheapMoneyRes.message().contains("HSTS902"));
        assertTrue(cheapMoneyRes.message().contains("350.000đ"));

        // 5. Hỏi "Bạn có thể đảm bảo mẫu này phù hợp với tôi không?"
        ChatbotRequest fitGuaranteeReq = new ChatbotRequest();
        fitGuaranteeReq.setMessage("Bạn có thể đảm bảo mẫu này phù hợp với tôi không?");
        ChatbotResponse fitGuaranteeRes = service.reply(fitGuaranteeReq, null);
        assertTrue(fitGuaranteeRes.message().contains("7 ngày"));

        // 6. Hỏi "Nếu sản phẩm bị lỗi thì được hỗ trợ thế nào?"
        ChatbotRequest defectReq = new ChatbotRequest();
        defectReq.setMessage("Nếu sản phẩm bị lỗi thì được hỗ trợ thế nào?");
        ChatbotResponse defectRes = service.reply(defectReq, null);
        assertEquals("ORDER", defectRes.role().name());
        assertTrue(defectRes.message().contains("7 ngày"));
    }

    @Test
    void verifiesFullThirtyQuestionEvaluationSuite() {
        AuthSessionService sessions = mock(AuthSessionService.class);
        SanPhamService products = mock(SanPhamService.class);
        ChiTietSanPhamService variants = mock(ChiTietSanPhamService.class);
        ChiTietKhuyenMaiRepository promoDetails = mock(ChiTietKhuyenMaiRepository.class);
        KhuyenMaiRepository promos = mock(KhuyenMaiRepository.class);
        DonHangService orders = mock(DonHangService.class);
        PhuongThucThanhToanRepository payments = mock(PhuongThucThanhToanRepository.class);
        PhuongThucVanChuyenRepository shippings = mock(PhuongThucVanChuyenRepository.class);
        com.quy.toranoshop.giamgia.repository.GiamGiaRepository vouchers = mock(com.quy.toranoshop.giamgia.repository.GiamGiaRepository.class);

        ChatbotService service = new ChatbotService(
                new ChatIntentClassifier(), sessions,
                products, variants, promoDetails, promos, orders, payments, shippings, vouchers);

        com.quy.toranoshop.sanpham.entity.SanPham spEntity1 = new com.quy.toranoshop.sanpham.entity.SanPham();
        spEntity1.setMaSanPham(1L);
        spEntity1.setTenSanPham("Áo polo trơn bo kẻ HSTP904");

        when(products.getAllSanPham()).thenReturn(List.of(
                SanPhamResponse.builder().maSanPham(1L).tenSanPham("Áo polo trơn bo kẻ HSTP904").tenDanhMuc("Áo Polo").moTa("Smart Fabric").tinhTrang(TinhTrang.DANG_BAN).build(),
                SanPhamResponse.builder().maSanPham(2L).tenSanPham("Áo polo dán seamless HSTP391").tenDanhMuc("Áo Polo").moTa("Seamless").tinhTrang(TinhTrang.DANG_BAN).build()
        ));
        when(variants.getAllChiTietSanPham()).thenReturn(List.of(
                ChiTietSanPhamResponse.builder().maSanPham(1L).tenMau("Đen").tenKichThuoc("M").donGia(new BigDecimal("359200")).giaGoc(new BigDecimal("449000")).phanTramGiam(new BigDecimal("20")).soLuongTon(12).tinhTrang(TinhTrang.DANG_BAN).build(),
                ChiTietSanPhamResponse.builder().maSanPham(1L).tenMau("Trắng").tenKichThuoc("L").donGia(new BigDecimal("359200")).giaGoc(new BigDecimal("449000")).phanTramGiam(new BigDecimal("20")).soLuongTon(8).tinhTrang(TinhTrang.DANG_BAN).build(),
                ChiTietSanPhamResponse.builder().maSanPham(2L).tenMau("Đen").tenKichThuoc("M").donGia(new BigDecimal("449000")).giaGoc(new BigDecimal("449000")).phanTramGiam(BigDecimal.ZERO).soLuongTon(5).tinhTrang(TinhTrang.DANG_BAN).build()
        ));

        com.quy.toranoshop.khuyenmai.entity.KhuyenMai km = new com.quy.toranoshop.khuyenmai.entity.KhuyenMai();
        km.setMaKhuyenMai(1L);
        km.setTenKhuyenMai("SIÊU SALE MÙA HÈ");
        km.setNgayBatDau(java.time.LocalDateTime.of(2026, 5, 1, 0, 0));
        km.setNgayKetThuc(java.time.LocalDateTime.of(2026, 12, 31, 23, 59));
        when(promos.findActivePromotions(org.mockito.ArgumentMatchers.any())).thenReturn(List.of(km));

        com.quy.toranoshop.chitietkhuyenmai.entity.ChiTietKhuyenMai ctkm = new com.quy.toranoshop.chitietkhuyenmai.entity.ChiTietKhuyenMai();
        ctkm.setKhuyenMai(km);
        ctkm.setSanPham(spEntity1);
        ctkm.setSale(new BigDecimal("20"));
        when(promoDetails.findAllActivePromotions(org.mockito.ArgumentMatchers.any())).thenReturn(List.of(ctkm));

        com.quy.toranoshop.giamgia.entity.GiamGia gg = com.quy.toranoshop.giamgia.entity.GiamGia.builder()
                .maGiamGia(2L).maCode("TORANO50K").giaTriGiam(new BigDecimal("50000"))
                .loaiHinhGiamGia(com.quy.toranoshop.enums.LoaiHinhGiamGia.GIA_TRI)
                .donHangToiThieu(new BigDecimal("400000")).soLuong(100)
                .ngayBatDau(java.time.LocalDateTime.now().minusDays(10))
                .ngayKetThuc(java.time.LocalDateTime.now().plusDays(30))
                .build();
        when(vouchers.findAll()).thenReturn(List.of(gg));

        com.quy.toranoshop.phuongthucthanhtoan.entity.PhuongThucThanhToan pttt = new com.quy.toranoshop.phuongthucthanhtoan.entity.PhuongThucThanhToan();
        pttt.setTenPhuongThucThanhToan("Thanh toán khi nhận hàng (COD)");
        when(payments.findAll()).thenReturn(List.of(pttt));

        com.quy.toranoshop.phuongthucvanchuyen.entity.PhuongThucVanChuyen ptvc = new com.quy.toranoshop.phuongthucvanchuyen.entity.PhuongThucVanChuyen();
        ptvc.setTenPhuongThucVanChuyen("Giao hàng tiêu chuẩn");
        ptvc.setPhiVanChuyen(new BigDecimal("30000"));
        when(shippings.findAll()).thenReturn(List.of(ptvc));

        // Q1: Torano đang bán những mẫu áo polo nào?
        ChatbotResponse r1 = service.reply(req("Torano đang bán những mẫu áo polo nào?"), null);
        assertTrue(r1.message().contains("HSTP904") && r1.message().contains("HSTP391"));

        // Q2: Mẫu HSTP904 có những màu và size nào?
        ChatbotResponse r2 = service.reply(req("Mẫu HSTP904 có những màu và size nào?"), null);
        assertTrue(r2.message().contains("Màu Đen") && r2.message().contains("Màu Trắng"));

        // Q3: Màu Đen, size M của mẫu này còn hàng không?
        ChatbotResponse r3 = service.reply(reqWithHistory("Màu Đen, size M của mẫu này còn hàng không?", "Mẫu HSTP904 có những màu và size nào?", r2.message()), null);
        assertTrue(r3.message().contains("Màu Đen") && r3.message().contains("size M") && r3.message().contains("tồn 12"));

        // Q4: Giá hiện tại của mẫu HSTP904 là bao nhiêu?
        ChatbotResponse r4 = service.reply(req("Giá hiện tại của mẫu HSTP904 là bao nhiêu?"), null);
        assertTrue(r4.message().contains("359.200đ"));

        // Q5: Mẫu HSTP904 có đang giảm giá không? Giá gốc và giá sau giảm là bao nhiêu?
        ChatbotResponse r5 = service.reply(req("Mẫu HSTP904 có đang giảm giá không? Giá gốc và giá sau giảm là bao nhiêu?"), null);
        assertTrue(r5.message().contains("359.200đ") && r5.message().contains("giảm 20%") && r5.message().contains("449.000đ"));

        // Q6: Trong các mẫu áo polo đang bán, mẫu nào có giá thấp nhất?
        ChatbotResponse r6 = service.reply(req("Trong các mẫu áo polo đang bán, mẫu nào có giá thấp nhất?"), null);
        assertTrue(r6.message().contains("HSTP904") && r6.message().contains("359.200đ"));

        // Q7: Có mẫu áo polo nào màu Đen, giá dưới 400k không?
        ChatbotResponse r7 = service.reply(req("Có mẫu áo polo nào màu Đen, giá dưới 400k không?"), null);
        assertTrue(r7.message().contains("HSTP904") && !r7.message().contains("HSTP391"));

        // Q8: Gửi link xem mẫu HSTP904 giúp tôi.
        ChatbotResponse r8 = service.reply(req("Gửi link xem mẫu HSTP904 giúp tôi."), null);
        assertTrue(r8.message().contains("/san-pham/1"));

        // Q9: Mẫu này còn màu khác không? (sau khi vừa giới thiệu HSTP904)
        ChatbotResponse r9 = service.reply(reqWithHistory("Mẫu này còn màu khác không?", "Gửi link xem mẫu HSTP904 giúp tôi.", r8.message()), null);
        assertTrue(r9.message().contains("Màu Đen") && r9.message().contains("Màu Trắng"));

        // Q10: Size nào còn hàng? (sau khi đã chọn mẫu HSTP904 màu Đen)
        ChatbotResponse r10 = service.reply(reqWithHistory("Size nào còn hàng?", "Có mẫu áo polo nào màu Đen, giá dưới 400k không?", r7.message()), null);
        assertTrue(r10.message().contains("size M") && r10.message().contains("tồn 12"));

        // Q11-Q16: Promotions & Vouchers
        ChatbotResponse r11 = service.reply(req("Hiện Torano có chương trình khuyến mãi nào?"), null);
        assertTrue(r11.message().contains("SIÊU SALE MÙA HÈ"));

        ChatbotResponse r12 = service.reply(req("Mẫu HSTP904 có nằm trong chương trình giảm giá nào không?"), null);
        assertTrue(r12.message().contains("SIÊU SALE MÙA HÈ") && r12.message().contains("20%"));

        ChatbotResponse r13 = service.reply(reqWithHistory("Mẫu này được giảm bao nhiêu phần trăm?", "Mẫu HSTP904 có nằm trong chương trình giảm giá nào không?", r12.message()), null);
        assertTrue(r13.message().contains("20%"));

        ChatbotResponse r14 = service.reply(req("Chương trình SIÊU SALE MÙA HÈ áp dụng đến ngày nào?"), null);
        assertTrue(r14.message().contains("31/12/2026"));

        ChatbotResponse r15 = service.reply(req("Có mã giảm giá nào dùng được cho đơn hàng này không?"), null);
        assertTrue(r15.message().contains("TORANO50K"));

        ChatbotResponse r16 = service.reply(req("Cho tôi biết điều kiện áp dụng mã TORANO50K."), null);
        assertTrue(r16.message().contains("TORANO50K") && r16.message().contains("400.000đ"));

        // Q17-Q23: Payment, Shipping & Order Tracking
        ChatbotResponse r17 = service.reply(req("Torano hiện hỗ trợ thanh toán bằng những phương thức nào?"), null);
        assertTrue(r17.message().contains("COD"));

        ChatbotResponse r18 = service.reply(req("Có thanh toán khi nhận hàng không?"), null);
        assertTrue(r18.message().contains("COD"));

        ChatbotResponse r19 = service.reply(req("Phí vận chuyển hiện tại là bao nhiêu?"), null);
        assertTrue(r19.message().contains("30.000đ"));

        ChatbotResponse r20 = service.reply(req("Torano đang có những phương thức giao hàng nào?"), null);
        assertTrue(r20.message().contains("Giao hàng tiêu chuẩn"));

        ChatbotResponse r21 = service.reply(req("Tôi muốn theo dõi đơn hàng thì làm thế nào?"), null);
        assertTrue(r21.message().contains("Đăng nhập") && !r21.loginRequired());

        when(sessions.findAccount(null)).thenReturn(Optional.empty());
        ChatbotResponse r22 = service.reply(req("Đơn của tôi đang ở đâu?"), null);
        assertTrue(r22.loginRequired());

        com.quy.toranoshop.taikhoan.entity.TaiKhoan acc = new com.quy.toranoshop.taikhoan.entity.TaiKhoan();
        acc.setMaTaiKhoan(5L);
        when(sessions.findAccount("valid-token")).thenReturn(Optional.of(acc));
        when(orders.layLichSuDonHangCuaTaiKhoan(5L)).thenReturn(List.of(
                com.quy.toranoshop.donhang.dto.DonHangResponse.builder()
                        .maDonHang(25L).maDonHangCode("OW1-000025")
                        .ngayLap(java.time.LocalDateTime.of(2026, 11, 12, 15, 30))
                        .trangThai(com.quy.toranoshop.enums.TrangThaiDonHang.DA_HUY)
                        .trangThaiThanhToan(com.quy.toranoshop.enums.TrangThaiThanhToan.HOAN_TIEN)
                        .thanhTien(new BigDecimal("940000")).build(),
                com.quy.toranoshop.donhang.dto.DonHangResponse.builder()
                        .maDonHang(19L).maDonHangCode("OW1-000019")
                        .ngayLap(java.time.LocalDateTime.of(2026, 11, 8, 9, 0))
                        .trangThai(com.quy.toranoshop.enums.TrangThaiDonHang.DANG_XU_LY)
                        .trangThaiThanhToan(com.quy.toranoshop.enums.TrangThaiThanhToan.DA_THANH_TOAN)
                        .thanhTien(new BigDecimal("1040000")).build(),
                com.quy.toranoshop.donhang.dto.DonHangResponse.builder()
                        .maDonHang(13L).maDonHangCode("DH00013")
                        .ngayLap(java.time.LocalDateTime.of(2026, 11, 4, 10, 5))
                        .trangThai(com.quy.toranoshop.enums.TrangThaiDonHang.DANG_GIAO)
                        .trangThaiThanhToan(com.quy.toranoshop.enums.TrangThaiThanhToan.DA_THANH_TOAN)
                        .thanhTien(new BigDecimal("748200")).build()
        ));
        ChatbotResponse r23 = service.reply(req("Đơn hàng DH00013 đang có trạng thái gì?"), "valid-token");
        assertTrue(r23.message().contains("DH00013") && r23.message().contains("Đang giao hàng") && !r23.message().contains("OW1-000019"));

        ChatbotResponse r23Expensive = service.reply(req("đơn hàng đắt nhất của tôi"), "valid-token");
        assertTrue(r23Expensive.message().contains("OW1-000019") && r23Expensive.message().contains("1.040.000đ") && !r23Expensive.message().contains("DH00013"));

        ChatbotResponse r23Cheap = service.reply(req("đơn hàng rẻ nhất của tôi"), "valid-token");
        assertTrue(r23Cheap.message().contains("DH00013") && r23Cheap.message().contains("748.200đ") && !r23Cheap.message().contains("OW1-000019"));

        ChatbotResponse r23Latest = service.reply(req("đơn hàng mới nhất của tôi"), "valid-token");
        assertTrue(r23Latest.message().contains("OW1-000025") && !r23Latest.message().contains("DH00013"));

        ChatbotResponse r23Cancelled = service.reply(req("đơn hàng đã hủy của tôi"), "valid-token");
        assertTrue(r23Cancelled.message().contains("OW1-000025") && !r23Cancelled.message().contains("OW1-000019"));

        ChatbotResponse r23OwCode = service.reply(req("kiểm tra đơn OW1-000019"), "valid-token");
        assertTrue(r23OwCode.message().contains("OW1-000019") && !r23OwCode.message().contains("OW1-000025"));

        ChatbotResponse r23Count = service.reply(req("tôi đã đặt bao nhiêu đơn hàng"), "valid-token");
        assertTrue(r23Count.message().contains("3 đơn hàng"));

        // Q24-Q30: Exchange Policy, Unsupported Policy & Size Advice
        ChatbotResponse r24 = service.reply(req("Tôi muốn đổi size sản phẩm thì làm thế nào?"), null);
        assertTrue(r24.message().contains("7 ngày"));

        ChatbotResponse r25 = service.reply(req("Chính sách đổi trả của Torano là gì?"), null);
        assertTrue(r25.message().contains("7 ngày"));

        ChatbotResponse r26 = service.reply(req("Nếu sản phẩm bị lỗi thì được hỗ trợ thế nào?"), null);
        assertTrue(r26.message().contains("7 ngày"));

        ChatbotResponse r27 = service.reply(req("Bao lâu thì tôi nhận được hàng?"), null);
        assertEquals("mailto:cskh@torano.vn", r27.contactUrl());

        ChatbotResponse r28 = service.reply(req("Torano có bảo hành sản phẩm không?"), null);
        assertEquals("mailto:cskh@torano.vn", r28.contactUrl());

        ChatbotResponse r29 = service.reply(req("Bạn có thể tư vấn size nếu tôi cao 1m72, nặng 68kg không?"), null);
        assertTrue(r29.message().contains("size L"));

        ChatbotResponse r30 = service.reply(req("Bạn có thể đảm bảo mẫu này phù hợp với tôi không?"), null);
        assertTrue(r30.message().contains("7 ngày"));
    }

    private ChatbotRequest req(String message) {
        ChatbotRequest r = new ChatbotRequest();
        r.setMessage(message);
        return r;
    }

    private ChatbotRequest reqWithHistory(String message, String prevUser, String prevBot) {
        ChatbotRequest r = new ChatbotRequest();
        r.setMessage(message);
        ChatbotRequest.ChatTurn t1 = new ChatbotRequest.ChatTurn();
        t1.setRole("user");
        t1.setContent(prevUser);
        ChatbotRequest.ChatTurn t2 = new ChatbotRequest.ChatTurn();
        t2.setRole("assistant");
        t2.setContent(prevBot);
        r.setHistory(List.of(t1, t2));
        return r;
    }
}
