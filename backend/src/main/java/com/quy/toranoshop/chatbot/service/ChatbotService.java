package com.quy.toranoshop.chatbot.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.quy.toranoshop.auth.service.AuthSessionService;
import com.quy.toranoshop.chatbot.dto.ChatbotRequest;
import com.quy.toranoshop.chatbot.dto.ChatbotRequest.ChatTurn;
import com.quy.toranoshop.chatbot.dto.ChatbotResponse;
import com.quy.toranoshop.chatbot.model.ChatRole;
import com.quy.toranoshop.chitietkhuyenmai.entity.ChiTietKhuyenMai;
import com.quy.toranoshop.chitietkhuyenmai.repository.ChiTietKhuyenMaiRepository;
import com.quy.toranoshop.chitietsanpham.dto.ChiTietSanPhamResponse;
import com.quy.toranoshop.chitietsanpham.service.ChiTietSanPhamService;
import com.quy.toranoshop.donhang.dto.DonHangResponse;
import com.quy.toranoshop.donhang.service.DonHangService;
import com.quy.toranoshop.enums.LoaiHinhGiamGia;
import com.quy.toranoshop.enums.TinhTrang;
import com.quy.toranoshop.giamgia.entity.GiamGia;
import com.quy.toranoshop.giamgia.repository.GiamGiaRepository;
import com.quy.toranoshop.khuyenmai.entity.KhuyenMai;
import com.quy.toranoshop.khuyenmai.repository.KhuyenMaiRepository;
import com.quy.toranoshop.phuongthucthanhtoan.repository.PhuongThucThanhToanRepository;
import com.quy.toranoshop.phuongthucvanchuyen.repository.PhuongThucVanChuyenRepository;
import com.quy.toranoshop.sanpham.dto.SanPhamResponse;
import com.quy.toranoshop.sanpham.service.SanPhamService;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.text.Normalizer;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class ChatbotService {

    private static final String BUSY_REPLY = "Dạ hiện tại hệ thống tra cứu bên mình đang bận một chút 😅 Bạn thử nhắn lại sau ít phút hoặc liên hệ CSKH Torano để được hỗ trợ ngay nha!";
    private static final String CONTACT_REPLY = "Dạ thông tin này mình chưa có dữ liệu chi tiết để trả lời chính xác cho bạn. Bạn nhắn giúp mình qua bộ phận Chăm sóc khách hàng Torano để nhân viên hỗ trợ chu đáo ngay nha!";
    private static final String CONTACT_URL = "mailto:cskh@torano.vn";
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATETIME_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private static final String SYSTEM_INSTRUCTION = "Bạn là trợ lý tư vấn thời trang thân thiện, tinh tế của Torano — thương hiệu thời trang nam. " +
            "Phong cách giao tiếp: Trò chuyện bằng tiếng Việt tự nhiên, ấm áp, gọn gàng và đúng trọng tâm; xưng 'mình' – gọi 'bạn'. " +
            "Tuyệt đối tránh dài dòng, không dùng các cụm chú thích mở ngoặc đóng ngoặc (...) liệt kê ví dụ rườm rà. " +
            "Tư vấn theo tình huống: Nếu câu hỏi của khách còn chung chung, hãy hỏi lại thật ngắn gọn và lịch sự về dịp mặc, phong cách, loại trang phục hoặc tông màu khách thích. " +
            "Khi gợi ý sản phẩm/phối đồ: Chỉ liệt kê gọn gàng Tên sản phẩm, Giá bán và đường dẫn /san-pham/{maSanPham}. Không liệt kê chi tiết màu, size, tồn kho hay chất liệu trừ khi khách chủ động hỏi. " +
            "Nguyên tắc dữ liệu: Giá tiền ghi đúng con số đầy đủ trong dữ liệu, không viết tắt dạng 'k'. Chỉ dùng thông tin có trong JSON dữ liệu hệ thống, không tự suy đoán ngoài dữ liệu.";

    private static final Set<String> STOP_WORDS = new java.util.HashSet<>(java.util.Arrays.asList(
            "cho", "toi", "minh", "ban", "shop", "torano", "co", "khong", "la", "bao", "nhieu",
            "nao", "gi", "giup", "tu", "van", "xin", "hoi", "ve", "voi", "mot", "nhe", "nha",
            "a", "cac", "nhung", "dang", "con", "hay", "the", "thoi", "can", "tim", "muon",
            "mua", "mac", "di", "phoi", "do", "size", "kich", "thuoc", "mau", "gia", "san",
            "pham", "ao", "quan", "khuyen", "mai", "chuong", "trinh", "uu", "dai", "giam",
            "sale", "voucher", "re", "nhat", "thap", "mem", "cai", "em", "anh", "ad", "admin",
            "oi", "goi", "xem", "thu", "loai", "kieu", "form", "chat", "lieu", "hang", "tien",
            "trang", "phuc", "chon", "kiem", "sam", "bo", "set", "outfit", "mix", "ket", "hop", "nam", "dep",
            "chi", "tiet", "cu", "nay", "kia", "hon", "ro", "dac", "diem", "thong", "tin", "ton", "kho", "luong",
            "dat", "cao", "cap", "duoi", "tren", "khoang", "tam", "vua", "gu", "style", "phong", "cach",
            "sang", "tram", "lich", "su", "lam", "tre", "trung", "nang", "dong", "thoai", "gon", "gang",
            "it", "binh", "dan", "tui", "mon",
            "dieu", "kien", "dung", "duoc", "den", "ngay", "phan", "code", "coupon", "hien", "tai", "du",
            "don", "biet", "ap", "trong"
    ));
    private static final Pattern WORDS = Pattern.compile("[^a-z0-9 ]");
    private static final Pattern WEIGHT_PATTERN = Pattern.compile("(\\d{2,3})\\s*(?:kg|ki|ky|can)");
    private static final Pattern HEIGHT_CM_PATTERN = Pattern.compile("(1\\d{2})\\s*(?:cm)?");
    private static final Pattern HEIGHT_M_PATTERN = Pattern.compile("(?:1\\s*(?:m|met|\\.)|m)\\s*(\\d{1,2})");
    private static final Pattern PRICE_K_PATTERN = Pattern.compile("(\\d{2,4})\\s*(?:k|nghin|ngan)");
    private static final Pattern PRICE_TRIEU_PATTERN = Pattern.compile("(\\d)\\s*(?:tr|trieu)(?:\\s*(\\d{1,2}))?");
    private static final Pattern PRICE_RAW_PATTERN = Pattern.compile("(\\d{3,7})\\s*(?:d|dong|vnd)");
    private static final Pattern PRODUCT_CODE_PATTERN = Pattern.compile("\\b(hstp\\d+|hstb\\d+|hatb\\d+|hsts\\d+|habf\\d+|habt\\d+|habi\\d+|gwcw\\d+|gwbw\\d+|gabj\\d+|hssb\\d+|gsbw\\d+|fsbk\\d+|gwcp\\d+|gwcf\\d+|gwcu\\d+|gaal\\d+|hsbk\\d+)\\b");
    private static final Pattern ORDER_CODE_PATTERN = Pattern.compile("\\b(?:dh0*)?(\\d+)\\b");

    private final ChatIntentClassifier classifier;
    private final AuthSessionService authSessionService;
    private final SanPhamService sanPhamService;
    private final ChiTietSanPhamService chiTietSanPhamService;
    private final ChiTietKhuyenMaiRepository chiTietKhuyenMaiRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;
    private final DonHangService donHangService;
    private final PhuongThucThanhToanRepository phuongThucThanhToanRepository;
    private final PhuongThucVanChuyenRepository phuongThucVanChuyenRepository;
    private final GiamGiaRepository giamGiaRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${gemini.api-key:}")
    private String apiKey;
    @Value("${gemini.model:gemini-3.6-flash}")
    private String model;
    @Value("${gemini.timeout-seconds:45}")
    private int timeoutSeconds;

    public ChatbotService(ChatIntentClassifier classifier,
                          AuthSessionService authSessionService,
                          SanPhamService sanPhamService,
                          ChiTietSanPhamService chiTietSanPhamService,
                          ChiTietKhuyenMaiRepository chiTietKhuyenMaiRepository,
                          KhuyenMaiRepository khuyenMaiRepository,
                          DonHangService donHangService,
                          PhuongThucThanhToanRepository phuongThucThanhToanRepository,
                          PhuongThucVanChuyenRepository phuongThucVanChuyenRepository) {
        this(classifier, authSessionService, sanPhamService, chiTietSanPhamService,
                chiTietKhuyenMaiRepository, khuyenMaiRepository, donHangService,
                phuongThucThanhToanRepository, phuongThucVanChuyenRepository, null);
    }

    @Autowired
    public ChatbotService(ChatIntentClassifier classifier,
                          AuthSessionService authSessionService,
                          SanPhamService sanPhamService,
                          ChiTietSanPhamService chiTietSanPhamService,
                          ChiTietKhuyenMaiRepository chiTietKhuyenMaiRepository,
                          KhuyenMaiRepository khuyenMaiRepository,
                          DonHangService donHangService,
                          PhuongThucThanhToanRepository phuongThucThanhToanRepository,
                          PhuongThucVanChuyenRepository phuongThucVanChuyenRepository,
                          GiamGiaRepository giamGiaRepository) {
        this.classifier = classifier;
        this.authSessionService = authSessionService;
        this.sanPhamService = sanPhamService;
        this.chiTietSanPhamService = chiTietSanPhamService;
        this.chiTietKhuyenMaiRepository = chiTietKhuyenMaiRepository;
        this.khuyenMaiRepository = khuyenMaiRepository;
        this.donHangService = donHangService;
        this.phuongThucThanhToanRepository = phuongThucThanhToanRepository;
        this.phuongThucVanChuyenRepository = phuongThucVanChuyenRepository;
        this.giamGiaRepository = giamGiaRepository;
        this.objectMapper = new ObjectMapper().findAndRegisterModules();
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    }

    public ChatbotResponse reply(ChatbotRequest request, String token) {
        String message = ChatbotMessageValidator.validate(request == null ? null : request.getMessage());
        List<ChatTurn> history = request == null ? null : request.getHistory();
        ChatRole role = classifier.classify(message, history);
        if (role == ChatRole.OUT_OF_SCOPE) {
            return replyOutOfScope(message, role);
        }

        Optional<TaiKhoan> account = authSessionService.findAccount(token);
        if (asksForFitGuarantee(message)) {
            return new ChatbotResponse(
                    "Dạ mình chưa thể cam kết chắc chắn 100% mẫu này sẽ vừa hoàn toàn vì còn tùy thuộc vào phom dáng cơ thể và sở thích mặc ôm hay thoải mái của bạn.\n\nTuy nhiên bạn cứ nhắn chiều cao, cân nặng để mình đối chiếu bảng size chuẩn nhất nha. Ngoài ra Torano có hỗ trợ đổi size trong vòng 7 ngày kể từ khi nhận hàng nên bạn hoàn toàn yên tâm nhé! 😊",
                    role, false);
        }
        Optional<ChatbotResponse> clarification = clarifyIfAmbiguous(role, message, history, account);
        if (clarification.isPresent()) {
            return clarification.get();
        }
        if (role == ChatRole.ORDER && asksForPersonalOrder(message) && account.isEmpty()) {
            return new ChatbotResponse(
                    "Dạ để bảo mật thông tin, bạn vui lòng đăng nhập tài khoản Torano giúp mình nha. Sau khi đăng nhập xong, bạn nhắn lại là mình kiểm tra trạng thái đơn hàng cho bạn ngay ạ!",
                    role, true);
        }
        if (role == ChatRole.ORDER && mentionsUnsupportedPolicy(message)) {
            return new ChatbotResponse(CONTACT_REPLY, role, false, CONTACT_URL);
        }
        if (role == ChatRole.ORDER && asksForExchangePolicy(message)) {
            return new ChatbotResponse(renderExchangePolicy(), role, false);
        }

        Object facts = loadFacts(role, message, history, account);
        if (facts == null) {
            String fallback = switch (role) {
                case PROMOTION -> "Dạ hiện tại mình chưa thấy chương trình khuyến mãi hay mã giảm giá nào khớp với yêu cầu của bạn. Bạn có muốn mình gợi ý vài mẫu đang có giá tốt tại shop không nè?";
                case ORDER -> CONTACT_REPLY;
                case PRODUCT -> asksForSizeAdvice(message)
                        ? renderSizeAdviceFallback(message)
                        : "Dạ mình chưa tìm thấy mẫu hoặc màu, size nào đang còn hàng khớp với yêu cầu của bạn. Bạn thử chọn màu sắc, kích thước hoặc khoảng giá khác để mình kiểm tra lại giúp bạn nha!";
                case STYLING -> "Dạ bạn đang muốn tìm đồ mặc đi đâu và thích phong cách, màu sắc thế nào để mình phối đồ chuẩn nhất cho bạn nha?";
                case OUT_OF_SCOPE -> "Dạ bạn chia sẻ thêm một chút về nhu cầu để mình hỗ trợ bạn chu đáo hơn nha 😊";
            };
            return new ChatbotResponse(fallback, role, false, role == ChatRole.ORDER ? CONTACT_URL : null);
        }
        if (facts instanceof List<?> rows && rows.isEmpty()) {
            return new ChatbotResponse(
                    "Dạ mình vừa kiểm tra nhưng chưa thấy có đơn hàng nào khớp dưới tài khoản của bạn. Bạn kiểm tra lại mã đơn hoặc nhắn mình tư vấn mẫu đồ mới nha! 😊",
                    role, false);
        }
        if ((role == ChatRole.PRODUCT || role == ChatRole.STYLING) && asksForProductLink(message)) {
            return new ChatbotResponse(renderProductLinks(facts), role, false);
        }
        if (role == ChatRole.PROMOTION) {
            return new ChatbotResponse(renderPromotionFacts(facts, message, history), role, false);
        }
        if (role == ChatRole.ORDER) {
            return renderOrderFacts(facts, message, role);
        }
        if (role == ChatRole.PRODUCT) {
            return new ChatbotResponse(renderProductFacts(facts, message, history), role, false);
        }
        if (role == ChatRole.STYLING && (apiKey == null || apiKey.isBlank())) {
            return new ChatbotResponse(renderStylingFacts(facts, message, history), role, false);
        }

        try {
            String answer = askGemini(message, history, role, facts);
            if (answer.isBlank() && role == ChatRole.PRODUCT) {
                return new ChatbotResponse(renderProductFacts(facts, message, history), role, false);
            }
            if (answer.isBlank() && role == ChatRole.STYLING) {
                return new ChatbotResponse(renderStylingFacts(facts, message, history), role, false);
            }
            if (answer.isBlank()) {
                return new ChatbotResponse(CONTACT_REPLY, role, false, CONTACT_URL);
            }
            return new ChatbotResponse(answer, role, false);
        } catch (Exception exception) {
            if (exception instanceof InterruptedException) Thread.currentThread().interrupt();
            log.warn("Gemini chatbot request failed: {}", exception.getClass().getSimpleName());
            if (role == ChatRole.PRODUCT) {
                return new ChatbotResponse(renderProductFacts(facts, message, history), role, false);
            }
            if (role == ChatRole.STYLING) {
                return new ChatbotResponse(renderStylingFacts(facts, message, history), role, false);
            }
            return new ChatbotResponse(BUSY_REPLY, role, false, CONTACT_URL);
        }
    }

    private ChatbotResponse replyOutOfScope(String message, ChatRole role) {
        String normalized = normalize(message);
        if (isGreeting(normalized)) {
            return new ChatbotResponse(
                    "Dạ Torano xin chào bạn! 👋 Mình có thể giúp bạn tìm mẫu áo quần, gợi ý phối đồ, tư vấn chọn size hoặc kiểm tra khuyến mãi và đơn hàng.\n\nBạn đang cần mình hỗ trợ mục nào cứ nhắn mình nha! 😊",
                    role, false);
        }
        if (isThanks(normalized)) {
            return new ChatbotResponse(
                    "Dạ không có gì đâu ạ! 🥰 Cần xem thêm mẫu đồ, tư vấn size hay mã giảm giá nào khác thì bạn cứ nhắn mình nhé!",
                    role, false);
        }
        if (isGoodbye(normalized)) {
            return new ChatbotResponse(
                    "Dạ tạm biệt bạn nha! 👋 Cảm ơn bạn đã ghé thăm Torano, hẹn gặp lại bạn sớm nhé!",
                    role, false);
        }
        if (isAffirmation(normalized)) {
            return new ChatbotResponse(
                    "Dạ vâng ạ! 😊 Bạn muốn mình tìm tiếp mẫu trang phục nào, tư vấn chọn size hay xem các mã giảm giá hiện có tại shop nè?",
                    role, false);
        }
        return new ChatbotResponse(
                "Dạ mình là trợ lý tư vấn thời trang của Torano nên câu hỏi này hơi nằm ngoài phạm vi hỗ trợ của mình rồi 😅\n\nBạn cần tìm mẫu áo quần, tư vấn chọn size, phối đồ hay kiểm tra ưu đãi và đơn hàng thì cứ nhắn mình hỗ trợ ngay nha!",
                role, false);
    }

    private boolean isGreeting(String normalized) {
        return Set.of("chao", "xin chao", "hello", "hi", "alo", "hey", "chao shop", "shop oi",
                "chao ban", "chao ad", "ad oi", "torano oi", "co ai o day khong", "hi shop", "hello shop").contains(normalized)
                || normalized.startsWith("xin chao ") || normalized.startsWith("chao shop ");
    }

    private boolean isThanks(String normalized) {
        return Set.of("cam on", "cam on nha", "cam on nhe", "cam on shop", "cam on ban",
                "thanks", "thank you", "tks", "thank", "ok cam on", "oke cam on", "da cam on").contains(normalized)
                || normalized.startsWith("cam on ");
    }

    private boolean isGoodbye(String normalized) {
        return Set.of("tam biet", "bye", "bai bai", "goodbye", "hen gap lai", "pp", "bye shop").contains(normalized);
    }

    private boolean isAffirmation(String normalized) {
        return Set.of("ok", "oke", "okay", "uk", "uhm", "vang", "da", "duoc", "tot", "hay qua", "tuyet").contains(normalized);
    }

    private Optional<ChatbotResponse> clarifyIfAmbiguous(ChatRole role, String message, List<ChatTurn> history, Optional<TaiKhoan> account) {
        String normalized = normalize(message);
        String combinedContext = normalize(message + " " + recentUserContext(history, role));

        if (role == ChatRole.STYLING) {
            boolean hasOccasion = hasStylingOccasion(combinedContext);
            boolean hasPreference = hasStylingStyleOrItemOrColor(combinedContext);
            if (!hasOccasion && !hasPreference) {
                return Optional.of(new ChatbotResponse(
                        "Dạ mình sẵn sàng phối đồ cho bạn ngay nha! ✨\n\n" +
                        "Để chọn được bộ đồ hợp nhất, bạn cho mình biết thêm nhé:\n" +
                        "• Bạn dự định mặc đi đâu ạ?\n" +
                        "• Bạn thích phong cách lịch sự, trẻ trung năng động hay thoải mái tối giản?\n" +
                        "• Bạn có ưu tiên loại áo quần hay tông màu nào không?",
                        role, false));
            }
            if (hasOccasion && !hasPreference) {
                String occasionLabel = detectOccasionLabel(combinedContext);
                return Optional.of(new ChatbotResponse(
                        "Dạ để mình lên bộ đồ mặc " + occasionLabel + " chuẩn gu bạn nhất, bạn cho mình hỏi thêm nha:\n" +
                        "• Bạn thích phong cách trẻ trung năng động, thoải mái mát mẻ hay lịch sự, chỉn chu?\n" +
                        "• Bạn muốn phối kiểu áo, quần nào và thích tông màu sáng hay trầm ạ?",
                        role, false));
            }
            return Optional.empty();
        }

        if (role == ChatRole.PRODUCT) {
            if (asksForProductDetails(message) || asksForCheapest(message) || asksForMostExpensive(message) || asksForProductLink(message)) {
                return Optional.empty();
            }
            if (asksForSizeAdvice(message)) {
                if (!hasBodyMeasurements(combinedContext)) {
                    return Optional.of(new ChatbotResponse(
                            "Dạ để mình tư vấn size chuẩn nhất, bạn cho mình xin chiều cao, cân nặng và dòng áo hoặc quần bạn đang muốn chọn nhé! 📏",
                            role, false));
                }
                if (!hasSpecificProductType(combinedContext)) {
                    String sizeSuggestion = suggestSizeFromMeasurements(combinedContext);
                    String garmentAsk;
                    if ("TOP".equals(requestedGarment(combinedContext))) {
                        garmentAsk = "Bạn đang muốn chọn dòng áo nào như áo polo, sơ mi, áo thun hay áo khoác để mình lọc mẫu còn sẵn size cho bạn nha?";
                    } else if ("BOTTOM".equals(requestedGarment(combinedContext))) {
                        garmentAsk = "Bạn đang muốn chọn dòng quần nào như quần âu, kaki, jeans hay quần short để mình lọc mẫu còn sẵn size cho bạn nha?";
                    } else {
                        garmentAsk = "Bạn đang tìm dòng áo hay quần nào để mình lọc đúng mẫu còn sẵn size cho bạn nha?";
                    }
                    return Optional.of(new ChatbotResponse(
                            "Dạ " + (sizeSuggestion != null ? sizeSuggestion : "mình đã ghi nhận số đo của bạn rồi nha!") + "\n\n" +
                            garmentAsk,
                            role, false));
                }
                return Optional.empty();
            }
            if (!hasSpecificProductCriteria(combinedContext)) {
                if (normalized.equals("ao") || normalized.contains("tim ao") || normalized.contains("mua ao") || normalized.contains("tu van ao")) {
                    return Optional.of(new ChatbotResponse(
                            "Dạ hiện Torano có áo polo, áo sơ mi, áo thun và áo khoác phao. Bạn đang muốn tìm dòng áo nào và thích tông màu gì để mình gợi ý mẫu phù hợp nha?",
                            role, false));
                }
                if (normalized.equals("quan") || normalized.contains("tim quan") || normalized.contains("mua quan") || normalized.contains("tu van quan")) {
                    return Optional.of(new ChatbotResponse(
                            "Dạ hiện Torano có quần âu, quần kaki, quần jeans và quần short. Bạn đang muốn tìm dòng quần nào và thích màu gì để mình lọc mẫu chuẩn cho bạn nha?",
                            role, false));
                }
                return Optional.of(new ChatbotResponse(
                        "Dạ bạn đang muốn tìm loại trang phục nào, phong cách và tông màu ra sao để mình chọn mẫu phù hợp nhất cho bạn nha?",
                        role, false));
            }
            return Optional.empty();
        }

        if (role == ChatRole.ORDER) {
            if (isAmbiguousOrderRequest(normalized) && !asksForPersonalOrder(message) && !isGeneralTrackingQuestion(normalized) && !asksForExchangePolicy(message) && !mentionsUnsupportedPolicy(message)) {
                return Optional.of(new ChatbotResponse(
                        "Dạ bạn đang cần mình kiểm tra trạng thái đơn hàng đã đặt, xem phí vận chuyển, hình thức thanh toán hay chính sách đổi trả ạ?",
                        role, false));
            }
        }
        return Optional.empty();
    }

    private String recentUserContext(List<ChatTurn> history, ChatRole targetRole) {
        if (history == null || history.isEmpty()) return "";
        List<String> recent = new ArrayList<>();
        for (int i = history.size() - 1; i >= 0 && recent.size() < 2; i--) {
            ChatTurn turn = history.get(i);
            if (turn == null || !"user".equals(turn.getRole()) || turn.getContent() == null) continue;
            ChatRole turnRole = classifier.classify(turn.getContent());
            if (turnRole == targetRole || turnRole == ChatRole.PRODUCT || turnRole == ChatRole.STYLING || turnRole == ChatRole.OUT_OF_SCOPE) {
                recent.add(0, turn.getContent());
            }
        }
        return String.join(" ", recent);
    }

    private String lastAssistantMessage(List<ChatTurn> history) {
        if (history == null || history.isEmpty()) return "";
        for (int i = history.size() - 1; i >= 0; i--) {
            ChatTurn turn = history.get(i);
            if (turn != null && "assistant".equals(turn.getRole()) && turn.getContent() != null) {
                return turn.getContent();
            }
        }
        return "";
    }

    private boolean hasStylingOccasion(String text) {
        return containsAnyKeyword(text,
                "di lam", "cong so", "di choi", "dao pho", "hen ho", "cuoi tuan", "di tiec",
                "dam cuoi", "du lich", "di bien", "bien", "mua he", "mua dong", "thu dong");
    }

    private boolean hasStylingStyleOrItemOrColor(String text) {
        return containsAnyKeyword(text,
                "lich su", "lich lam", "chin chu", "banh bao", "sang trong",
                "tre trung", "nang dong", "thoai mai", "mat me", "gon gang", "toi gian", "ca tinh", "phong khoang",
                "polo", "so mi", "somi", "thun", "tshirt", "khoac", "phao", "quan au", "quan tay", "kaki", "khaki", "dui", "jean", "jeans", "short", "shorts",
                "ngan tay", "dai tay", "hoa tiet", "tron",
                "den", "trang", "xam", "xanh", "navy", "nau", "be", "kem", "reu", "hong", "mau sang", "mau toi", "mau tram");
    }

    private String detectOccasionLabel(String text) {
        if (text.contains("bien")) return "đi chơi biển";
        if (text.contains("du lich")) return "đi du lịch";
        if (text.contains("di lam") || text.contains("cong so")) return "đi làm công sở";
        if (text.contains("hen ho")) return "đi hẹn hò";
        if (text.contains("di tiec") || text.contains("dam cuoi")) return "đi tiệc";
        if (text.contains("dao pho") || text.contains("cuoi tuan") || text.contains("di choi")) return "đi chơi, dạo phố";
        return "cho dịp này";
    }

    private boolean hasSpecificProductType(String text) {
        return containsAnyKeyword(text,
                "polo", "so mi", "somi", "thun", "tshirt", "t shirt", "phong", "khoac", "phao",
                "quan au", "quan tay", "quan vai", "kaki", "khaki", "dui", "quan gio",
                "jean", "jeans", "short", "shorts", "quan ngo", "that lung", "day nit", "phu kien",
                "hstp", "hstb", "hatb", "hsts", "habf", "habt", "habi", "gwcw", "gwbw", "gabj", "hssb", "gsbw", "fsbk", "gwcp", "gwcf", "gwcu", "gaal", "hsbk", "seamless");
    }

    private boolean hasSpecificProductCriteria(String text) {
        if (hasSpecificProductType(text) || parseBudget(text) != null) {
            return true;
        }
        String withoutMeasurements = WEIGHT_PATTERN.matcher(text).replaceAll(" ");
        withoutMeasurements = HEIGHT_CM_PATTERN.matcher(withoutMeasurements).replaceAll(" ");
        withoutMeasurements = HEIGHT_M_PATTERN.matcher(withoutMeasurements).replaceAll(" ");
        return !terms(withoutMeasurements).isEmpty();
    }

    private boolean isAmbiguousOrderRequest(String normalized) {
        return Set.of("don hang", "ho tro don hang", "hoi ve don hang", "tu van don hang", "dat hang", "mua hang").contains(normalized);
    }

    private boolean containsAnyKeyword(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) return true;
        }
        return false;
    }

    private Object loadFacts(ChatRole role, String message, List<ChatTurn> history, Optional<TaiKhoan> account) {
        return switch (role) {
            case PRODUCT, STYLING -> productFacts(message, history, role == ChatRole.STYLING);
            case PROMOTION -> promotionFacts(message, history);
            case ORDER -> orderFacts(message, account);
            case OUT_OF_SCOPE -> null;
        };
    }

    private Object productFacts(String message, List<ChatTurn> history, boolean styling) {
        List<SanPhamResponse> products = sanPhamService.getAllSanPham().stream()
                .filter(product -> product.getTinhTrang() == TinhTrang.DANG_BAN)
                .toList();
        List<ChiTietSanPhamResponse> variants = chiTietSanPhamService.getAllChiTietSanPham().stream()
                .filter(variant -> variant.getTinhTrang() == TinhTrang.DANG_BAN)
                .toList();

        String normalizedMsg = normalize(message);
        boolean cheapest = asksForCheapest(message);
        boolean mostExpensive = asksForMostExpensive(message);
        boolean hasOwnSubtype = hasSpecificProductType(normalizedMsg);
        String requestedGarment = requestedGarment(message);
        boolean globalPriceSuperlative = (cheapest || mostExpensive)
                && !hasOwnSubtype
                && requestedGarment == null
                && (normalizedMsg.contains("san pham") || normalizedMsg.contains("shop") || normalizedMsg.contains("cua hang") || normalizedMsg.contains("do nao") || normalizedMsg.contains("mon nao"));
        String priorContext = (!hasOwnSubtype && requestedGarment == null && !globalPriceSuperlative) ? lastProductQuestion(history) : "";
        if (asksForProductDetails(message) && !hasOwnSubtype) {
            priorContext = priorContext + " " + extractProductCodes(lastAssistantMessage(history));
        }
        String searchContext = (message + " " + priorContext).trim();
        String effectiveGarment = requestedGarment != null ? requestedGarment : (globalPriceSuperlative ? null : requestedGarment(searchContext));

        List<String> targetSubtypes = detectSubtypes((hasOwnSubtype || globalPriceSuperlative) ? normalizedMsg : normalize(searchContext));
        List<String> targetColors = detectColors(normalizedMsg.isEmpty() ? normalize(searchContext) : normalizedMsg);
        if (targetColors.isEmpty() && !globalPriceSuperlative) targetColors = detectColors(normalize(searchContext));
        String targetSize = detectRequestedSize(message, history);
        BudgetFilter budget = parseBudget(globalPriceSuperlative ? message : searchContext);
        Set<String> terms = terms((hasOwnSubtype || globalPriceSuperlative) ? message : searchContext);

        List<Map<String, Object>> facts = new ArrayList<>();
        for (SanPhamResponse product : products) {
            List<ChiTietSanPhamResponse> productVariants = variants.stream()
                    .filter(variant -> product.getMaSanPham().equals(variant.getMaSanPham()))
                    .filter(variant -> variant.getSoLuongTon() == null || variant.getSoLuongTon() > 0)
                    .toList();
            if (productVariants.isEmpty()) continue;

            String productText = normalize(product.getTenSanPham() + " " + product.getTenDanhMuc());
            String searchable = normalize(product.getTenSanPham() + " " + product.getTenDanhMuc() + " " + product.getThuongHieu() + " " + product.getMoTa());

            if (!styling) {
                boolean matchesCategory = effectiveGarment == null ||
                        ("TOP".equals(effectiveGarment) ? isTopProduct(product.getTenSanPham(), product.getTenDanhMuc()) :
                                "BOTTOM".equals(effectiveGarment) ? isBottomProduct(product.getTenSanPham(), product.getTenDanhMuc()) :
                                        isAccessoryProduct(product.getTenSanPham(), product.getTenDanhMuc()));
                if (!matchesCategory) continue;

                if (!targetSubtypes.isEmpty() && targetSubtypes.stream().noneMatch(st -> matchesSubtype(productText, st))) {
                    continue;
                }
                if (targetSubtypes.isEmpty() && !terms.isEmpty() && terms.stream().noneMatch(searchable::contains)) {
                    continue;
                }
            }

            List<String> finalColors = targetColors;
            List<ChiTietSanPhamResponse> filteredVariants = productVariants.stream()
                    .filter(v -> finalColors.isEmpty() || matchesAnyColor(v.getTenMau(), finalColors))
                    .filter(v -> targetSize == null || (v.getTenKichThuoc() != null && v.getTenKichThuoc().equalsIgnoreCase(targetSize)))
                    .filter(v -> budget == null || budget.matches(v.getDonGia()))
                    .toList();

            if (filteredVariants.isEmpty()) {
                if (!styling) continue;
                filteredVariants = productVariants;
            }

            List<Map<String, Object>> variantFacts = filteredVariants.stream()
                    .map(styling ? this::stylingVariantFact : this::variantFact)
                    .toList();
            if (variantFacts.isEmpty()) continue;

            Map<String, Object> fact = new LinkedHashMap<>();
            fact.put("maSanPham", product.getMaSanPham());
            fact.put("ten", product.getTenSanPham());
            fact.put("danhMuc", product.getTenDanhMuc());
            fact.put("thuongHieu", product.getThuongHieu());
            fact.put("moTa", truncate(product.getMoTa(), styling ? 500 : 350));
            fact.put("bienTheDangBan", variantFacts);
            facts.add(fact);
        }

        if (styling) {
            facts = selectStylingProducts(facts, searchContext, targetColors);
        } else if (!cheapest && !mostExpensive && facts.size() > 5) {
            facts = new ArrayList<>(facts.subList(0, 5));
        }

        if ((cheapest || mostExpensive) && !facts.isEmpty()) {
            Comparator<Map<String, Object>> comp = Comparator.comparing(this::cheapestPrice);
            Map<String, Object> bestProduct = facts.stream()
                    .filter(product -> product.get("bienTheDangBan") instanceof List<?> rows && !rows.isEmpty())
                    .min(mostExpensive ? comp.reversed() : comp)
                    .orElse(null);
            if (bestProduct != null) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> variantsForProduct = (List<Map<String, Object>>) bestProduct.get("bienTheDangBan");
                Comparator<Map<String, Object>> vComp = Comparator.comparing(variant -> decimalOrMax(variant.get("giaBanHienTai")));
                Map<String, Object> bestVariant = variantsForProduct.stream()
                        .min(mostExpensive ? vComp.reversed() : vComp)
                        .orElseThrow();
                bestProduct.put("bienTheDangBan", List.of(bestVariant));
                facts = new ArrayList<>(List.of(bestProduct));
            }
        }
        return facts.isEmpty() ? null : facts;
    }

    private String extractProductCodes(String text) {
        if (text == null || text.isBlank()) return "";
        String normalized = normalize(text);
        Matcher m = PRODUCT_CODE_PATTERN.matcher(normalized);
        List<String> codes = new ArrayList<>();
        while (m.find()) {
            codes.add(m.group(1));
        }
        return String.join(" ", codes);
    }

    private List<String> detectSubtypes(String normalized) {
        List<String> types = new ArrayList<>();
        Matcher codeMatcher = PRODUCT_CODE_PATTERN.matcher(normalized);
        while (codeMatcher.find()) {
            types.add("CODE:" + codeMatcher.group(1));
        }
        if (!types.isEmpty()) return types;

        if (normalized.contains("polo")) types.add("POLO");
        if (normalized.contains("so mi") || normalized.contains("somi")) types.add("SO_MI");
        if (normalized.contains("thun") || normalized.contains("tshirt") || normalized.contains("t shirt") || normalized.contains("ao phong")) types.add("THUN");
        if (normalized.contains("khoac") || normalized.contains("phao")) types.add("KHOAC");
        if (normalized.contains("quan au") || normalized.contains("quan tay") || normalized.contains("quan vai") || normalized.contains("sidetab")) types.add("QUAN_AU");
        if (normalized.contains("jean") || normalized.contains("jeans") || normalized.contains("quan bo")) types.add("JEANS");
        if (normalized.contains("short") || normalized.contains("shorts") || normalized.contains("quan ngo")) types.add("SHORT");
        if (normalized.contains("kaki") || normalized.contains("khaki") || normalized.contains("quan dui") || normalized.contains("quan gio")) types.add("KAKI");
        if (normalized.contains("that lung") || normalized.contains("day nit") || normalized.contains("phu kien")) types.add("PHU_KIEN");
        return types;
    }

    private boolean matchesSubtype(String productText, String subtype) {
        if (subtype.startsWith("CODE:")) {
            return productText.contains(subtype.substring(5));
        }
        return switch (subtype) {
            case "POLO" -> productText.contains("polo");
            case "SO_MI" -> productText.contains("so mi");
            case "THUN" -> productText.contains("thun") || productText.contains("tshirt");
            case "KHOAC" -> productText.contains("khoac") || productText.contains("phao");
            case "QUAN_AU" -> productText.contains("quan au");
            case "JEANS" -> productText.contains("jean");
            case "SHORT" -> productText.contains("short");
            case "KAKI" -> (productText.contains("kaki") || productText.contains("khaki") || productText.contains("quan dui") || productText.contains("quan gio")) && !productText.contains("short");
            case "PHU_KIEN" -> productText.contains("that lung") || productText.contains("phu kien");
            default -> true;
        };
    }

    private List<String> detectColors(String normalized) {
        List<String> colors = new ArrayList<>();
        if (Pattern.compile("\\bden\\b").matcher(normalized).find()) colors.add("den");
        if (Pattern.compile("\\btrang\\b").matcher(normalized).find() && !normalized.contains("trang phuc") && !normalized.contains("trang thai") && !normalized.contains("trang san pham")) colors.add("trang");
        if (Pattern.compile("\\bkem\\b").matcher(normalized).find()) colors.add("kem");
        if (Pattern.compile("\\b(xam|grey)\\b").matcher(normalized).find()) colors.add("xam");
        if (Pattern.compile("\\bnavy\\b").matcher(normalized).find()) colors.add("navy");
        else if (Pattern.compile("\\bxanh\\b").matcher(normalized).find()) colors.add("xanh");
        if (Pattern.compile("\\bnau\\b").matcher(normalized).find()) colors.add("nau");
        if (Pattern.compile("\\bbe\\b").matcher(normalized).find() && !normalized.contains("ban be")) colors.add("be");
        if (Pattern.compile("\\breu\\b").matcher(normalized).find()) colors.add("reu");
        if (Pattern.compile("\\bhong\\b").matcher(normalized).find()) colors.add("hong");
        if (colors.isEmpty()) {
            if (normalized.contains("mau sang") || normalized.contains("tong sang")) {
                colors.addAll(List.of("trang", "kem", "be", "xam nhat", "xanh da troi"));
            } else if (normalized.contains("mau toi") || normalized.contains("mau tram") || normalized.contains("tong tram") || normalized.contains("tong toi")) {
                colors.addAll(List.of("den", "navy", "xam dam", "nau"));
            }
        }
        return colors;
    }

    private boolean matchesAnyColor(String variantColor, List<String> targetColors) {
        if (variantColor == null) return false;
        String normColor = normalize(variantColor);
        return targetColors.stream().anyMatch(c -> normColor.contains(c) || (c.equals("xanh") && (normColor.contains("navy") || normColor.contains("blue"))));
    }

    private String detectRequestedSize(String message, List<ChatTurn> history) {
        String normalized = normalize(message);
        Matcher explicitSize = Pattern.compile("\\bsize\\s*(xxl|xl|l|m|s|29|30|31|32|33|35)\\b").matcher(normalized);
        if (explicitSize.find()) {
            return explicitSize.group(1).toUpperCase(Locale.ROOT);
        }
        return null;
    }

    private record BudgetFilter(BigDecimal min, BigDecimal max) {
        boolean matches(BigDecimal price) {
            if (price == null) return false;
            if (min != null && price.compareTo(min) < 0) return false;
            if (max != null && price.compareTo(max) > 0) return false;
            return true;
        }
    }

    private BudgetFilter parseBudget(String text) {
        String normalized = normalize(text);
        BigDecimal amount = null;
        Matcher trMatcher = PRICE_TRIEU_PATTERN.matcher(normalized);
        if (trMatcher.find()) {
            long millions = Long.parseLong(trMatcher.group(1)) * 1_000_000L;
            long hundredThousands = trMatcher.group(2) != null
                    ? Long.parseLong(trMatcher.group(2)) * (trMatcher.group(2).length() == 1 ? 100_000L : 10_000L)
                    : 0L;
            amount = BigDecimal.valueOf(millions + hundredThousands);
        } else {
            Matcher kMatcher = PRICE_K_PATTERN.matcher(normalized);
            if (kMatcher.find()) {
                amount = BigDecimal.valueOf(Long.parseLong(kMatcher.group(1)) * 1_000L);
            } else {
                Matcher rawMatcher = PRICE_RAW_PATTERN.matcher(normalized);
                if (rawMatcher.find()) {
                    long val = Long.parseLong(rawMatcher.group(1));
                    if (val >= 100_000L) amount = BigDecimal.valueOf(val);
                }
            }
        }
        if (amount == null) return null;
        if (normalized.contains("duoi") || normalized.contains("nho hon") || normalized.contains("toi da") || normalized.contains("tro xuong")) {
            return new BudgetFilter(null, amount);
        }
        if (normalized.contains("tren") || normalized.contains("tu ") || normalized.contains("hon ")) {
            return new BudgetFilter(amount, null);
        }
        return new BudgetFilter(amount.subtract(BigDecimal.valueOf(100_000)), amount.add(BigDecimal.valueOf(100_000)));
    }

    private String lastProductQuestion(List<ChatTurn> history) {
        if (history == null) return "";
        return history.stream()
                .filter(turn -> turn != null && "user".equals(turn.getRole()) && turn.getContent() != null)
                .filter(turn -> {
                    ChatRole r = classifier.classify(turn.getContent());
                    return r == ChatRole.PRODUCT || r == ChatRole.STYLING;
                })
                .filter(turn -> hasSpecificProductType(normalize(turn.getContent())) || requestedGarment(turn.getContent()) != null)
                .reduce((first, second) -> second)
                .map(ChatTurn::getContent)
                .orElse("");
    }

    private String requestedGarment(String message) {
        String normalized = normalize(message);
        boolean hasTop = Pattern.compile("\\b(ao|polo|so mi|somi|thun|tshirt|khoac|phao)\\b").matcher(normalized).find();
        boolean hasBottom = Pattern.compile("\\b(quan|jeans|jean|kaki|khaki|short|shorts|dui)\\b").matcher(normalized).find();
        boolean hasAccessory = Pattern.compile("\\b(that lung|day nit|phu kien)\\b").matcher(normalized).find();
        if (hasTop && !hasBottom) return "TOP";
        if (hasBottom && !hasTop) return "BOTTOM";
        if (hasAccessory && !hasTop && !hasBottom) return "ACCESSORY";
        return null;
    }

    private boolean isTopProduct(String name, String category) {
        String text = normalize(name + " " + category);
        return text.contains("ao") || text.contains("polo") || text.contains("so mi") || text.contains("thun") || text.contains("tshirt") || text.contains("khoac");
    }

    private boolean isBottomProduct(String name, String category) {
        String text = normalize(name + " " + category);
        return text.contains("quan") || text.contains("jean") || text.contains("kaki") || text.contains("khaki") || text.contains("short");
    }

    private boolean isAccessoryProduct(String name, String category) {
        String text = normalize(name + " " + category);
        return text.contains("that lung") || text.contains("phu kien");
    }

    private List<Map<String, Object>> selectStylingProducts(List<Map<String, Object>> candidates, String message, List<String> targetColors) {
        String normalized = normalize(message);
        boolean beachOccasion = normalized.contains("bien") || normalized.contains("du lich") || normalized.contains("mua he");
        boolean formalOccasion = normalized.contains("di lam") || normalized.contains("cong so") || normalized.contains("di tiec") || normalized.contains("dam cuoi") || normalized.contains("lich su") || normalized.contains("lich lam") || normalized.contains("chin chu");
        boolean casualOccasion = beachOccasion || normalized.contains("di choi") || normalized.contains("dao pho") || normalized.contains("cuoi tuan") || normalized.contains("nang dong") || normalized.contains("tre trung") || normalized.contains("thoai mai");
        List<String> requestedSubtypes = detectSubtypes(normalized);

        List<Map<String, Object>> tops = candidates.stream()
                .filter(product -> isTopProduct((String) product.get("ten"), (String) product.get("danhMuc")))
                .sorted(Comparator.comparingInt(product -> stylingScore(product, formalOccasion, casualOccasion, beachOccasion, requestedSubtypes, targetColors)))
                .limit(3).toList();
        List<Map<String, Object>> bottoms = candidates.stream()
                .filter(product -> isBottomProduct((String) product.get("ten"), (String) product.get("danhMuc")))
                .sorted(Comparator.comparingInt(product -> stylingScore(product, formalOccasion, casualOccasion, beachOccasion, requestedSubtypes, targetColors)))
                .limit(3).toList();
        List<Map<String, Object>> selected = new ArrayList<>();
        for (int index = 0; index < Math.max(tops.size(), bottoms.size()); index++) {
            if (index < tops.size()) selected.add(tops.get(index));
            if (index < bottoms.size()) selected.add(bottoms.get(index));
        }
        return selected.isEmpty() ? new ArrayList<>(candidates.stream().limit(6).toList()) : selected;
    }

    private int stylingScore(Map<String, Object> product, boolean formal, boolean casual, boolean beach, List<String> requestedSubtypes, List<String> targetColors) {
        String text = normalize(product.get("ten") + " " + product.get("danhMuc"));
        int score = 5;
        if (!requestedSubtypes.isEmpty()) {
            boolean matchesRequested = requestedSubtypes.stream().anyMatch(st -> matchesSubtype(text, st));
            if (matchesRequested) score -= 4;
        }
        if (!targetColors.isEmpty()) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> variants = (List<Map<String, Object>>) product.get("bienTheDangBan");
            if (variants != null && variants.stream().anyMatch(v -> v.get("mau") != null && matchesAnyColor(v.get("mau").toString(), targetColors))) {
                score -= 2;
            }
        }
        if (beach) {
            if (text.contains("short") || text.contains("hoa tiet") || text.contains("ngan tay") || text.contains("polo") || text.contains("tshirt")) score -= 2;
            if (text.contains("quan au") || text.contains("khoac") || text.contains("phao") || text.contains("dai tay")) score += 4;
        } else if (formal) {
            if (text.contains("so mi") || text.contains("quan au") || text.contains("polo")) score -= 2;
            if (text.contains("short") || text.contains("quan gio")) score += 4;
        } else if (casual) {
            if (text.contains("polo") || text.contains("short") || text.contains("jean") || text.contains("tshirt") || text.contains("quan dui")) score -= 2;
            if (text.contains("khoac") || text.contains("phao")) score += 2;
        }
        return score;
    }

    private boolean asksForCheapest(String message) {
        String normalized = normalize(message);
        return containsAnyKeyword(normalized,
                "re nhat", "re tien nhat", "it tien nhat", "gia thap nhat", "thap nhat",
                "gia mem nhat", "mem nhat", "cai re nhat", "mau re nhat", "gia re", "re tien", "it tien", "binh dan", "tiet kiem");
    }

    private boolean asksForMostExpensive(String message) {
        String normalized = normalize(message);
        return containsAnyKeyword(normalized,
                "dat nhat", "dat tien nhat", "nhieu tien nhat", "gia cao nhat", "cao nhat",
                "xin nhat", "cao cap nhat", "mac nhat", "dat tien");
    }

    private boolean asksForSizeAdvice(String message) {
        String normalized = normalize(message);
        return normalized.contains("size gi") || normalized.contains("tu van size") ||
                normalized.contains("chon size") || normalized.contains("size nao hop") ||
                normalized.contains("mac size nao") || normalized.contains("size nao vua") ||
                hasBodyMeasurements(normalized);
    }

    private boolean hasBodyMeasurements(String normalized) {
        return WEIGHT_PATTERN.matcher(normalized).find() ||
                HEIGHT_CM_PATTERN.matcher(normalized).find() ||
                HEIGHT_M_PATTERN.matcher(normalized).find();
    }

    private String suggestSizeFromMeasurements(String message) {
        String normalized = normalize(message);
        Integer weight = null;
        Integer heightCm = null;

        Matcher wMatcher = WEIGHT_PATTERN.matcher(normalized);
        if (wMatcher.find()) {
            weight = Integer.parseInt(wMatcher.group(1));
        }
        Matcher hCmMatcher = HEIGHT_CM_PATTERN.matcher(normalized);
        if (hCmMatcher.find()) {
            heightCm = Integer.parseInt(hCmMatcher.group(1));
        } else {
            Matcher hMMatcher = HEIGHT_M_PATTERN.matcher(normalized);
            if (hMMatcher.find()) {
                String decimals = hMMatcher.group(1);
                heightCm = 100 + (decimals.length() == 1 ? Integer.parseInt(decimals) * 10 : Integer.parseInt(decimals));
            }
        }
        if (weight == null && heightCm == null) return null;

        boolean wantsBottom = "BOTTOM".equals(requestedGarment(message));
        String topSize;
        String bottomSize;
        int w = weight != null ? weight : (heightCm <= 165 ? 58 : heightCm <= 170 ? 65 : heightCm <= 175 ? 72 : 80);

        if (w < 60) {
            topSize = "S";
            bottomSize = "29";
        } else if (w <= 67) {
            topSize = "M";
            bottomSize = "30";
        } else if (w <= 74) {
            topSize = "L";
            bottomSize = "31 hoặc 32";
        } else if (w <= 82) {
            topSize = "XL";
            bottomSize = "32 hoặc 33";
        } else {
            topSize = "XXL";
            bottomSize = "33";
        }

        if (wantsBottom) {
            return "với số đo của bạn, mình gợi ý bạn chọn quần size " + bottomSize + " là mặc vừa đẹp và thoải mái nhất nha.";
        }
        if ("TOP".equals(requestedGarment(message))) {
            return "với số đo của bạn, mình gợi ý bạn chọn áo size " + topSize + " là lên phom vừa vặn, chuẩn đẹp nha.";
        }
        return "với số đo của bạn, mình gợi ý bạn chọn áo size " + topSize + " hoặc quần size " + bottomSize + " là lên phom vừa vặn, chuẩn đẹp nha.";
    }

    private String renderSizeAdviceFallback(String message) {
        String suggestion = suggestSizeFromMeasurements(message);
        if (suggestion != null) {
            return "Dạ " + suggestion + " Bạn đang ngắm mẫu áo hay quần nào để mình kiểm tra tồn kho giúp bạn nhé?";
        }
        return "Dạ bạn cho mình xin chiều cao, cân nặng và dòng áo hoặc quần bạn đang quan tâm để mình tư vấn size chuẩn nhất cho bạn nha!";
    }

    private boolean asksForProductLink(String message) {
        String normalized = normalize(message);
        return normalized.contains("link") || normalized.contains("duong dan") ||
                normalized.contains("trang san pham") || normalized.contains("cho xem");
    }

    private String renderProductLinks(Object rawFacts) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> products = (List<Map<String, Object>>) rawFacts;
        StringBuilder answer = new StringBuilder("Dạ mình gửi bạn link các mẫu đang có sẵn tại shop nha:");
        for (Map<String, Object> product : products) {
            BigDecimal minPrice = cheapestPrice(product);
            answer.append("\n\n• ").append(product.get("ten"));
            if (minPrice.compareTo(BigDecimal.valueOf(Long.MAX_VALUE)) < 0) {
                answer.append(" — ").append(formatMoney(minPrice)).append("đ");
            }
            answer.append("\n/san-pham/").append(product.get("maSanPham"));
        }
        return answer.toString();
    }

    private BigDecimal cheapestPrice(Map<String, Object> product) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> variants = (List<Map<String, Object>>) product.get("bienTheDangBan");
        if (variants == null) return BigDecimal.valueOf(Long.MAX_VALUE);
        return variants.stream().map(variant -> decimalOrMax(variant.get("giaBanHienTai")))
                .min(BigDecimal::compareTo).orElse(BigDecimal.valueOf(Long.MAX_VALUE));
    }

    private BigDecimal decimalOrMax(Object value) {
        return value == null ? BigDecimal.valueOf(Long.MAX_VALUE) : new BigDecimal(value.toString());
    }

    private Map<String, Object> variantFact(ChiTietSanPhamResponse variant) {
        Map<String, Object> fact = new LinkedHashMap<>();
        fact.put("mau", variant.getTenMau());
        fact.put("kichThuoc", variant.getTenKichThuoc());
        fact.put("giaBanHienTai", toWholeVnd(variant.getDonGia()));
        fact.put("giaGoc", toWholeVnd(variant.getGiaGoc()));
        fact.put("phanTramGiam", toWholeVnd(variant.getPhanTramGiam()));
        fact.put("tonKho", variant.getSoLuongTon());
        return fact;
    }

    private Map<String, Object> stylingVariantFact(ChiTietSanPhamResponse variant) {
        Map<String, Object> fact = new LinkedHashMap<>();
        fact.put("mau", variant.getTenMau());
        fact.put("kichThuoc", variant.getTenKichThuoc());
        fact.put("giaBanHienTai", toWholeVnd(variant.getDonGia()));
        fact.put("tonKho", variant.getSoLuongTon());
        return fact;
    }

    private Long toWholeVnd(BigDecimal value) {
        return value == null ? null : value.longValue();
    }

    private Object promotionFacts(String message, List<ChatTurn> history) {
        LocalDateTime now = LocalDateTime.now();
        List<KhuyenMai> campaigns = khuyenMaiRepository.findActivePromotions(now);
        List<ChiTietKhuyenMai> active = chiTietKhuyenMaiRepository.findAllActivePromotions(now);
        List<GiamGia> vouchers = giamGiaRepository == null ? List.of() : giamGiaRepository.findAll().stream()
                .filter(v -> v.getSoLuong() == null || v.getSoLuong() > 0)
                .filter(v -> v.getNgayBatDau() == null || !v.getNgayBatDau().isAfter(now))
                .filter(v -> v.getNgayKetThuc() == null || !v.getNgayKetThuc().isBefore(now))
                .toList();

        if (campaigns.isEmpty() && vouchers.isEmpty()) return null;

        String normalizedMsg = normalize(message);
        boolean bestPromo = asksForMostExpensive(message) || containsAnyKeyword(normalizedMsg, "giam nhieu nhat", "giam sau nhat", "lon nhat", "tot nhat", "hoi nhat");
        boolean leastPromo = asksForCheapest(message) || containsAnyKeyword(normalizedMsg, "giam it nhat", "nho nhat");
        Set<String> terms = (bestPromo || leastPromo) ? Set.of() : terms(message);
        if (terms.isEmpty() && !bestPromo && !leastPromo && history != null && !history.isEmpty()) {
            String priorCodes = extractProductCodes(lastAssistantMessage(history) + " " + lastProductQuestion(history));
            if (!priorCodes.isBlank()) {
                terms = terms(priorCodes);
            }
        }
        Set<String> searchTerms = terms;
        List<Map<String, Object>> facts = campaigns.stream()
                .filter(campaign -> searchTerms.isEmpty() || searchTerms.stream().anyMatch(term -> normalize(campaign.getTenKhuyenMai()).contains(term)))
                .map(campaign -> {
                    Map<String, Object> fact = new LinkedHashMap<>();
                    fact.put("chuongTrinh", campaign.getTenKhuyenMai());
                    fact.put("batDau", campaign.getNgayBatDau());
                    fact.put("ketThuc", campaign.getNgayKetThuc());
                    return fact;
                }).collect(Collectors.toCollection(ArrayList::new));

        List<Map<String, Object>> productDeals = active.stream()
                .filter(detail -> detail.getKhuyenMai() != null && detail.getSanPham() != null)
                .filter(detail -> searchTerms.isEmpty() || searchTerms.stream().anyMatch(term ->
                        normalize(detail.getKhuyenMai().getTenKhuyenMai() + " " + detail.getSanPham().getTenSanPham()).contains(term)))
                .map(detail -> {
                    Map<String, Object> fact = new LinkedHashMap<>();
                    fact.put("chuongTrinh", detail.getKhuyenMai().getTenKhuyenMai());
                    fact.put("sanPham", detail.getSanPham().getTenSanPham());
                    fact.put("maSanPham", detail.getSanPham().getMaSanPham());
                    fact.put("phanTramGiam", detail.getSale());
                    fact.put("batDau", detail.getKhuyenMai().getNgayBatDau());
                    fact.put("ketThuc", detail.getKhuyenMai().getNgayKetThuc());
                    return fact;
                }).toList();
        facts.addAll(productDeals);

        List<Map<String, Object>> voucherFacts = vouchers.stream()
                .filter(v -> searchTerms.isEmpty() || searchTerms.stream().anyMatch(term -> normalize(v.getMaCode()).contains(term)))
                .map(v -> {
                    Map<String, Object> fact = new LinkedHashMap<>();
                    fact.put("loai", "VOUCHER");
                    fact.put("maCode", v.getMaCode());
                    fact.put("giaTriGiam", v.getGiaTriGiam());
                    fact.put("loaiHinhGiamGia", v.getLoaiHinhGiamGia());
                    fact.put("donHangToiThieu", v.getDonHangToiThieu());
                    fact.put("soLuongCon", v.getSoLuong());
                    fact.put("ketThuc", v.getNgayKetThuc());
                    return fact;
                }).collect(Collectors.toCollection(ArrayList::new));

        boolean asksVoucherOnly = containsAnyKeyword(normalizedMsg, "voucher", "ma giam", "code", "coupon", "ma nao");
        boolean asksProductPromoOnly = containsAnyKeyword(normalizedMsg, "san pham", "mau nao", "ao ", "quan ") && !asksVoucherOnly;
        if (bestPromo || leastPromo) {
            if (!productDeals.isEmpty() && !asksVoucherOnly) {
                Comparator<Map<String, Object>> dealCmp = Comparator.comparing(row -> decimalOrZero(row.get("phanTramGiam")));
                productDeals = productDeals.stream()
                        .sorted(bestPromo ? dealCmp.reversed() : dealCmp)
                        .limit(1)
                        .toList();
                facts.clear();
                facts.addAll(productDeals);
            } else if (asksVoucherOnly) {
                facts.clear();
            }
            if (!voucherFacts.isEmpty() && !asksProductPromoOnly) {
                Comparator<Map<String, Object>> voucherCmp = Comparator.comparing(row -> decimalOrZero(row.get("giaTriGiam")));
                voucherFacts = voucherFacts.stream()
                        .sorted(bestPromo ? voucherCmp.reversed() : voucherCmp)
                        .limit(1)
                        .collect(Collectors.toCollection(ArrayList::new));
            } else if (asksProductPromoOnly) {
                voucherFacts.clear();
            }
        }
        facts.addAll(voucherFacts);

        if (facts.isEmpty() && !searchTerms.isEmpty()) return null;
        return facts.isEmpty() ? null : facts;
    }

    private BigDecimal decimalOrZero(Object value) {
        return value == null ? BigDecimal.ZERO : new BigDecimal(value.toString());
    }

    private Object orderFacts(String message, Optional<TaiKhoan> account) {
        String normalized = normalize(message);
        if (isGeneralTrackingQuestion(normalized)) {
            return Map.of("huongDan",
                    "Dạ để theo dõi đơn hàng tại Torano, bạn chỉ cần:\n\n" +
                    "• Bước 1: Đăng nhập tài khoản Torano trên website.\n" +
                    "• Bước 2: Mở mục Đơn hàng để xem chi tiết trạng thái vận chuyển và thanh toán.\n" +
                    "• Bước 3: Hoặc sau khi đăng nhập, bạn nhắn trực tiếp \"Kiểm tra đơn hàng của tôi\" ngay tại đây để mình tra cứu giúp bạn nha!");
        }
        if (asksForPersonalOrder(message)) {
            if (account.isEmpty()) return null;
            List<DonHangResponse> orders = new ArrayList<>(donHangService.layLichSuDonHangCuaTaiKhoan(account.get().getMaTaiKhoan()));
            String specificOrderNum = extractRequestedOrderNumber(normalized);
            if (specificOrderNum != null) {
                orders = orders.stream()
                        .filter(order -> matchesOrderNumber(order, specificOrderNum))
                        .collect(Collectors.toCollection(ArrayList::new));
            } else {
                String requestedOrderStatus = detectRequestedOrderStatus(normalized);
                if (requestedOrderStatus != null) {
                    orders = orders.stream()
                            .filter(order -> order.getTrangThai() != null && requestedOrderStatus.equals(order.getTrangThai().name()))
                            .collect(Collectors.toCollection(ArrayList::new));
                }
                String requestedPayStatus = detectRequestedPaymentStatus(normalized);
                if (requestedPayStatus != null) {
                    orders = orders.stream()
                            .filter(order -> order.getTrangThaiThanhToan() != null && requestedPayStatus.equals(order.getTrangThaiThanhToan().name()))
                            .collect(Collectors.toCollection(ArrayList::new));
                }
                BudgetFilter budget = parseBudget(normalized);
                if (budget != null) {
                    orders = orders.stream()
                            .filter(order -> budget.matches(order.getThanhTien()))
                            .collect(Collectors.toCollection(ArrayList::new));
                }
                if (asksForMostExpensiveOrder(message)) {
                    orders.sort(Comparator.comparing((DonHangResponse o) -> o.getThanhTien() != null ? o.getThanhTien() : BigDecimal.ZERO).reversed());
                    orders = orders.stream().limit(1).collect(Collectors.toCollection(ArrayList::new));
                } else if (asksForCheapestOrder(message)) {
                    orders.sort(Comparator.comparing((DonHangResponse o) -> o.getThanhTien() != null ? o.getThanhTien() : BigDecimal.valueOf(Long.MAX_VALUE)));
                    orders = orders.stream().limit(1).collect(Collectors.toCollection(ArrayList::new));
                } else if (asksForLatestOrder(normalized)) {
                    orders.sort(Comparator.comparing((DonHangResponse o) -> o.getNgayLap() != null ? o.getNgayLap() : LocalDateTime.MIN).reversed());
                    orders = orders.stream().limit(1).collect(Collectors.toCollection(ArrayList::new));
                } else if (asksForOldestOrder(normalized)) {
                    orders.sort(Comparator.comparing((DonHangResponse o) -> o.getNgayLap() != null ? o.getNgayLap() : LocalDateTime.MAX));
                    orders = orders.stream().limit(1).collect(Collectors.toCollection(ArrayList::new));
                }
            }
            if (asksForOrderCountOrSum(normalized)) {
                BigDecimal totalSpent = orders.stream()
                        .filter(o -> o.getTrangThai() != com.quy.toranoshop.enums.TrangThaiDonHang.DA_HUY)
                        .map(o -> o.getThanhTien() != null ? o.getThanhTien() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                return Map.of(
                        "thongKeDon", true,
                        "soLuongDon", orders.size(),
                        "tongChiTieu", totalSpent,
                        "danhSachDon", orders.stream().limit(5).map(this::toOrderFactMap).toList()
                );
            }
            return orders.stream()
                    .limit(8)
                    .map(this::toOrderFactMap)
                    .toList();
        }
        if (mentionsUnsupportedPolicy(message)) return null;
        List<Map<String, Object>> payment = phuongThucThanhToanRepository.findAll().stream().map(method -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("phuongThucThanhToan", method.getTenPhuongThucThanhToan());
            return row;
        }).toList();
        List<Map<String, Object>> shipping = phuongThucVanChuyenRepository.findAll().stream().map(method -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("phuongThucVanChuyen", method.getTenPhuongThucVanChuyen());
            row.put("phiVanChuyen", method.getPhiVanChuyen());
            return row;
        }).toList();
        if (normalized.contains("thanh toan") && payment.isEmpty()) return null;
        if ((normalized.contains("giao hang") || normalized.contains("van chuyen") || normalized.contains("ship")) && shipping.isEmpty()) return null;
        Map<String, Object> facts = new LinkedHashMap<>();
        facts.put("phuongThucThanhToan", payment);
        facts.put("phuongThucVanChuyen", shipping);
        return facts;
    }

    private String askGemini(String message, List<ChatTurn> history, ChatRole role, Object facts) throws IOException, InterruptedException {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("store", false);
        body.put("system_instruction", SYSTEM_INSTRUCTION);
        body.put("generation_config", Map.of("thinking_level", "low"));
        String serializedFacts = objectMapper.writeValueAsString(facts);
        StringBuilder input = new StringBuilder("Vai trò hỗ trợ: ").append(roleDescription(role))
                .append("\nDữ liệu hệ thống dạng JSON (nguồn dữ kiện duy nhất):\n")
                .append(serializedFacts);
        List<ChatTurn> validHistory = history == null ? List.of() : history.stream()
                .filter(turn -> turn != null && turn.getRole() != null && turn.getContent() != null)
                .filter(turn -> turn.getRole().equals("user") || turn.getRole().equals("assistant"))
                .filter(turn -> !turn.getContent().isBlank())
                .toList();
        List<ChatTurn> safeHistory = validHistory.subList(Math.max(0, validHistory.size() - 8), validHistory.size());
        if (!safeHistory.isEmpty()) {
            input.append("\nNgữ cảnh hội thoại gần đây (chỉ để hiểu tham chiếu):\n");
            safeHistory.forEach(turn -> input.append(turn.getRole()).append(": ")
                    .append(truncate(turn.getContent(), 1000)).append('\n'));
        }
        input.append("\nCâu hỏi hiện tại của khách:\n").append(message);
        body.put("input", input.toString());

        HttpRequest httpRequest = HttpRequest.newBuilder(URI.create("https://generativelanguage.googleapis.com/v1/interactions"))
                .timeout(Duration.ofSeconds(Math.max(5, timeoutSeconds)))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                .build();
        HttpResponse<String> response = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            log.warn("Gemini returned HTTP {}", response.statusCode());
            return "";
        }
        JsonNode root = objectMapper.readTree(response.body());
        JsonNode outputText = root.get("output_text");
        if (outputText != null && outputText.isTextual()) {
            return validateGeneratedAnswer(outputText.asText(), message, serializedFacts, safeHistory);
        }
        StringBuilder answer = new StringBuilder();
        JsonNode steps = root.path("steps");
        if (steps.isArray()) {
            for (JsonNode step : steps) {
                if (!"model_output".equals(step.path("type").asText())) continue;
                JsonNode content = step.path("content");
                if (!content.isArray()) continue;
                for (JsonNode part : content) {
                    if ("text".equals(part.path("type").asText())) answer.append(part.path("text").asText());
                }
            }
        }
        return validateGeneratedAnswer(answer.toString(), message, serializedFacts, safeHistory);
    }

    private String validateGeneratedAnswer(String answer, String message, String facts, List<ChatTurn> history) {
        if (!GroundedNumberValidator.containsOnlyKnownNumbers(answer, facts)) {
            log.warn("Gemini response contained a number outside the retrieved chatbot context");
            return "";
        }
        return answer.trim();
    }

    private String roleDescription(ChatRole role) {
        return switch (role) {
            case PRODUCT -> "tư vấn thông tin sản phẩm, màu sắc, kích thước, chất liệu, giá bán và tồn kho một cách thân thiện, ngắn gọn";
            case STYLING -> "stylist gợi ý phối đồ nam lịch lãm, năng động theo từng dịp chỉ từ danh mục sản phẩm Torano được cung cấp";
            case PROMOTION -> "giới thiệu rõ ràng về các chương trình khuyến mãi và mã voucher giảm giá đang có trong dữ liệu";
            case ORDER -> "hỗ trợ chu đáo về đặt hàng, giao nhận, thanh toán hoặc tra cứu thông tin đơn hàng";
            case OUT_OF_SCOPE -> "trò chuyện thân thiện và hướng dẫn khách về các dịch vụ của Torano";
        };
    }

    private boolean asksForPersonalOrder(String message) {
        String text = normalize(message);
        if (isGeneralTrackingQuestion(text) || asksForExchangePolicy(message) || mentionsUnsupportedPolicy(message)) return false;
        return text.contains("cua toi") || text.contains("cua minh") || text.contains("cua em") ||
                text.contains("cua t") || text.contains("don t") || text.contains("don minh") ||
                text.contains("don cua") || text.contains("don toi") || text.contains("don do") ||
                text.contains("don nay") || text.contains("ma van don") || text.contains("o dau") ||
                text.contains("trang thai don") || text.contains("tra cuu don") || text.contains("theo doi don") ||
                text.contains("ma don") || text.contains("lich su don") || text.contains("kiem tra don") ||
                text.contains("dh0") || text.contains("dh1") || text.contains("dh2") || text.contains("ow1") || text.contains("ow0") ||
                asksForMostExpensiveOrder(message) || asksForCheapestOrder(message) ||
                asksForLatestOrder(text) || asksForOldestOrder(text) || asksForOrderCountOrSum(text) ||
                detectRequestedOrderStatus(text) != null || detectRequestedPaymentStatus(text) != null ||
                Pattern.compile("\\bdon\\s*(?:hang\\s*)?(?:so\\s*)?(?:ow\\d*\\s*0*|dh0*)?\\d+\\b").matcher(text).find();
    }

    private boolean asksForFitGuarantee(String message) {
        String text = normalize(message);
        return text.contains("dam bao") || text.contains("chac chan vua") || text.contains("cam ket vua") ||
                (text.contains("phu hop voi toi") && text.contains("khong"));
    }

    private boolean asksForDiscountDetails(String message) {
        String text = normalize(message);
        return text.contains("gia goc") || text.contains("gia sau giam") || text.contains("giam bao nhieu") ||
                text.contains("dang giam gia") || text.contains("co giam gia") || text.contains("phan tram");
    }

    private boolean isGeneralTrackingQuestion(String normalized) {
        boolean mentionsTracking = normalized.contains("theo doi don") ||
                normalized.contains("xem trang thai don") ||
                normalized.contains("kiem tra don") ||
                normalized.contains("tra cuu don");
        boolean asksHowOrSupport = normalized.contains("cach") ||
                normalized.contains("huong dan") ||
                normalized.contains("lam the nao") ||
                normalized.contains("nhu the nao") ||
                normalized.contains("the nao") ||
                normalized.contains("lam sao") ||
                normalized.contains("ho tro theo doi don") ||
                normalized.contains("co theo doi don");
        return mentionsTracking && asksHowOrSupport;
    }

    private boolean asksForProductDetails(String message) {
        String normalized = normalize(message);
        return containsAnyKeyword(normalized,
                "chi tiet", "cu the", "chat lieu", "mo ta", "dac diem", "thong tin",
                "mau nao", "mau gi", "co mau", "con mau", "nhung mau", "mau khac",
                "size nao", "size gi", "co size", "con size", "nhung size",
                "ton kho", "con bao nhieu", "so luong", "con hang khong", "con khong")
                || asksForDiscountDetails(message);
    }

    private String renderProductFacts(Object rawFacts, String message, List<ChatTurn> history) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> products = (List<Map<String, Object>>) rawFacts;
        boolean cheapest = asksForCheapest(message);
        boolean mostExpensive = asksForMostExpensive(message);
        boolean wantsDetails = asksForProductDetails(message);
        String combinedContext = normalize(message + " " + recentUserContext(history, ChatRole.PRODUCT));
        String sizeAdvice = (asksForSizeAdvice(message) || hasBodyMeasurements(combinedContext))
                ? suggestSizeFromMeasurements(combinedContext) : null;

        StringBuilder answer = new StringBuilder();
        if (sizeAdvice != null && asksForSizeAdvice(message)) {
            answer.append("Dạ ").append(sizeAdvice).append("\n\n");
        }
        if (cheapest) {
            answer.append("Dạ đây là sản phẩm có mức giá mềm nhất hiện tại:");
        } else if (mostExpensive) {
            answer.append("Dạ đây là sản phẩm có mức giá cao nhất hiện tại:");
        } else if (wantsDetails && products.size() == 1) {
            answer.append("Dạ mình gửi bạn thông tin chi tiết của sản phẩm nha:");
        } else {
            answer.append("Dạ mình lọc được các mẫu đang còn hàng phù hợp với yêu cầu của bạn nè:");
        }

        for (Map<String, Object> product : products) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> variants = (List<Map<String, Object>>) product.get("bienTheDangBan");
            if (!wantsDetails) {
                BigDecimal minPrice = cheapestPrice(product);
                answer.append("\n\n• ").append(product.get("ten"));
                if ((cheapest || mostExpensive) && variants != null && variants.size() == 1 && variants.get(0).get("mau") != null) {
                    answer.append(" · Màu ").append(variants.get(0).get("mau"));
                }
                answer.append(" — Giá: ").append(formatMoney(minPrice)).append("đ · Còn hàng");
                if (product.get("maSanPham") != null) {
                    answer.append("\n  /san-pham/").append(product.get("maSanPham"));
                }
                continue;
            }

            answer.append("\n\n• ").append(product.get("ten"));
            String highlight = extractProductHighlight((String) product.get("moTa"));
            if (!highlight.isBlank()) {
                answer.append("\n  ✨ Đặc điểm: ").append(highlight);
            }

            if (variants.size() == 1 && (cheapest || mostExpensive)) {
                answer.append("\n  – ").append(formatVariant(variants.get(0))).append('.');
            } else {
                answer.append('\n').append(formatGroupedVariants(variants));
            }
            if (product.get("maSanPham") != null) {
                answer.append("\n  /san-pham/").append(product.get("maSanPham"));
            }
        }

        if (!wantsDetails) {
            answer.append("\n\nBạn muốn xem chi tiết màu sắc, bảng size hay tồn kho của mẫu nào thì nhắn mình nhé! 😊");
        } else {
            answer.append("\n\nBạn ưng màu nào hoặc cần mình kiểm tra size phù hợp thì cứ nhắn mình nha! 😊");
        }
        return answer.toString();
    }

    private String formatGroupedVariants(List<Map<String, Object>> variants) {
        if (variants == null || variants.isEmpty()) return "";
        if (variants.size() <= 4) {
            return variants.stream()
                    .map(variant -> "  – " + formatVariant(variant))
                    .collect(Collectors.joining("\n"));
        }

        Map<String, List<Map<String, Object>>> byColor = new LinkedHashMap<>();
        for (Map<String, Object> v : variants) {
            String color = v.get("mau") != null ? v.get("mau").toString() : "Tiêu chuẩn";
            byColor.computeIfAbsent(color, k -> new ArrayList<>()).add(v);
        }

        List<String> lines = new ArrayList<>();
        int shownColors = 0;
        for (Map.Entry<String, List<Map<String, Object>>> entry : byColor.entrySet()) {
            if (shownColors >= 4) break;
            String color = entry.getKey();
            List<Map<String, Object>> colorVariants = entry.getValue();
            Map<String, Object> first = colorVariants.get(0);
            String sizes = colorVariants.stream()
                    .map(v -> v.get("kichThuoc") + " - tồn " + v.get("tonKho"))
                    .collect(Collectors.joining(", "));
            boolean hasDiscount = first.get("phanTramGiam") != null && new BigDecimal(first.get("phanTramGiam").toString()).signum() > 0;
            String discount = hasDiscount
                    ? " · giảm " + first.get("phanTramGiam") + "%" +
                      (first.get("giaGoc") != null ? ", giá gốc " + formatMoney(first.get("giaGoc")) + "đ" : "")
                    : "";
            lines.add("  – Màu " + color + ": Giá " + formatMoney(first.get("giaBanHienTai")) + "đ" + discount + " · Size: " + sizes);
            shownColors++;
        }
        if (byColor.size() > 4) {
            lines.add("  – Và còn " + (byColor.size() - 4) + " tông màu khác đang sẵn hàng.");
        }
        return String.join("\n", lines);
    }

    private String extractProductHighlight(String moTa) {
        if (moTa == null || moTa.isBlank()) return "";
        String cleaned = moTa.split("📌|📍|CHÍNH SÁCH|Hướng dẫn")[0]
                .replaceAll("\\s+", " ")
                .trim();
        if (cleaned.isEmpty()) return "";
        return cleaned.length() <= 130 ? cleaned : cleaned.substring(0, 127).trim() + "...";
    }

    private String renderStylingFacts(Object rawFacts, String message, List<ChatTurn> history) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> products = (List<Map<String, Object>>) rawFacts;
        List<Map<String, Object>> tops = products.stream()
                .filter(product -> isTopProduct((String) product.get("ten"), (String) product.get("danhMuc")))
                .toList();
        List<Map<String, Object>> bottoms = products.stream()
                .filter(product -> isBottomProduct((String) product.get("ten"), (String) product.get("danhMuc")))
                .toList();

        String combinedContext = normalize(message + " " + recentUserContext(history, ChatRole.STYLING));
        boolean wantsDetails = asksForProductDetails(message);
        String occasionNote = "gọn gàng, tôn dáng và thoải mái";
        if (combinedContext.contains("bien") || combinedContext.contains("du lich")) {
            occasionNote = "mát mẻ, phóng khoáng hợp đi chơi biển và du lịch";
        } else if (combinedContext.contains("di lam") || combinedContext.contains("cong so")) {
            occasionNote = "lịch sự, chỉn chu mặc đi làm công sở";
        } else if (combinedContext.contains("di choi") || combinedContext.contains("dao pho") || combinedContext.contains("cuoi tuan")) {
            occasionNote = "trẻ trung, năng động mặc đi chơi dạo phố";
        } else if (combinedContext.contains("di tiec") || combinedContext.contains("hen ho") || combinedContext.contains("dam cuoi")) {
            occasionNote = "bảnh bao, nam tính và cuốn hút";
        }

        StringBuilder answer = new StringBuilder("Dạ mình gợi ý cho bạn bộ đồ ").append(occasionNote).append(" đang sẵn hàng tại Torano nha: ✨");

        int outfits = Math.min(2, Math.min(tops.size(), bottoms.size()));
        if (outfits > 0) {
            for (int i = 0; i < outfits; i++) {
                Map<String, Object> top = tops.get(i);
                Map<String, Object> bottom = bottoms.get(i);
                answer.append("\n\n👔 Set ").append(i + 1).append(": ").append(top.get("ten")).append(" + ").append(bottom.get("ten"));
                appendStylingItemSummary(answer, "Áo", top, wantsDetails);
                appendStylingItemSummary(answer, "Quần", bottom, wantsDetails);
            }
            answer.append("\n\nBạn ưng Set nào hoặc muốn xem chi tiết màu sắc, size của mẫu nào thì nhắn mình nhé! 😊");
            return answer.toString();
        }

        if (!tops.isEmpty() || !bottoms.isEmpty()) {
            Map<String, Object> item = !tops.isEmpty() ? tops.get(0) : bottoms.get(0);
            appendStylingItemSummary(answer, "Mẫu gợi ý", item, wantsDetails);
            answer.append("\n\nBạn muốn xem chi tiết màu sắc và size của mẫu này thì nhắn mình nhé! 😊");
            return answer.toString();
        }
        return CONTACT_REPLY;
    }

    private void appendStylingItemSummary(StringBuilder answer, String label, Map<String, Object> product, boolean wantsDetails) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> variants = (List<Map<String, Object>>) product.get("bienTheDangBan");
        Set<String> colors = new LinkedHashSet<>();
        Set<String> sizes = new LinkedHashSet<>();
        BigDecimal price = cheapestPrice(product);
        if (variants != null && wantsDetails) {
            for (Map<String, Object> v : variants) {
                if (v.get("mau") != null) colors.add(v.get("mau").toString());
                if (v.get("kichThuoc") != null) sizes.add(v.get("kichThuoc").toString());
            }
        }
        answer.append("\n  • ").append(label).append(": ").append(product.get("ten"));
        if (price != null && price.compareTo(BigDecimal.valueOf(Long.MAX_VALUE)) < 0) {
            answer.append(" — ").append(formatMoney(price)).append("đ · Còn hàng");
        } else {
            answer.append(" · Còn hàng");
        }
        if (wantsDetails) {
            if (!colors.isEmpty()) {
                answer.append(" · Màu: ").append(colors.stream().limit(4).collect(Collectors.joining(", ")));
            }
            if (!sizes.isEmpty()) {
                answer.append(" · Size: ").append(sizes.stream().limit(5).collect(Collectors.joining(", ")));
            }
        }
        if (product.get("maSanPham") != null) {
            answer.append("\n  /san-pham/").append(product.get("maSanPham"));
        }
    }

    private String formatVariant(Map<String, Object> variant) {
        boolean hasDiscount = variant.get("phanTramGiam") != null && new BigDecimal(variant.get("phanTramGiam").toString()).signum() > 0;
        String discountInfo = hasDiscount
                ? " · giảm " + variant.get("phanTramGiam") + "%" +
                  (variant.get("giaGoc") != null ? ", giá gốc " + formatMoney(variant.get("giaGoc")) + "đ" : "")
                : "";
        return "Màu " + variant.get("mau") + " · size " + variant.get("kichThuoc") + " · Giá " +
                formatMoney(variant.get("giaBanHienTai")) + "đ" + discountInfo +
                " · tồn " + variant.get("tonKho");
    }

    private String renderPromotionFacts(Object rawFacts, String message, List<ChatTurn> history) {
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> rows = (List<Map<String, Object>>) rawFacts;
        String normalized = normalize(message);
        boolean bestPromo = asksForMostExpensive(message) || containsAnyKeyword(normalized, "giam nhieu nhat", "giam sau nhat", "lon nhat", "tot nhat", "hoi nhat");
        boolean leastPromo = asksForCheapest(message) || containsAnyKeyword(normalized, "giam it nhat", "nho nhat");
        boolean wantsDetails = bestPromo || leastPromo || asksForProductDetails(message) || normalized.contains("san pham") || normalized.contains("mau ") || normalized.contains("bao nhieu phan tram") || !detectSubtypes(normalized).isEmpty();

        List<Map<String, Object>> campaignRows = rows.stream()
                .filter(row -> !"VOUCHER".equals(row.get("loai")))
                .toList();
        List<Map<String, Object>> voucherRows = rows.stream()
                .filter(row -> "VOUCHER".equals(row.get("loai")))
                .toList();

        StringBuilder answer = new StringBuilder("Dạ hiện tại Torano đang có các chương trình ưu đãi và mã giảm giá sau nha: 🎉");

        if (!campaignRows.isEmpty()) {
            Map<String, List<Map<String, Object>>> grouped = campaignRows.stream().collect(Collectors.groupingBy(
                    row -> row.get("chuongTrinh").toString(), LinkedHashMap::new, Collectors.toList()));
            grouped.forEach((name, offers) -> {
                Map<String, Object> campaign = offers.get(0);
                answer.append("\n\n🔥 ").append(name)
                        .append(" — áp dụng từ ").append(formatDate(campaign.get("batDau")))
                        .append(" đến ").append(formatDate(campaign.get("ketThuc")));
                if (wantsDetails) {
                    offers.stream().filter(offer -> offer.get("sanPham") != null).limit(6).forEach(offer -> {
                        answer.append("\n  • ").append(offer.get("sanPham"));
                        if (offer.get("phanTramGiam") != null) {
                            answer.append(": giảm ").append(formatPercentage(offer.get("phanTramGiam"))).append('%');
                        }
                    });
                }
            });
        }

        if (!voucherRows.isEmpty()) {
            answer.append("\n\n🎟️ Mã giảm giá khi thanh toán:");
            voucherRows.stream().limit(6).forEach(v -> {
                String discountText = v.get("loaiHinhGiamGia") == LoaiHinhGiamGia.PHAN_TRAM
                        ? "Giảm " + formatPercentage(v.get("giaTriGiam")) + "%"
                        : "Giảm " + formatMoney(v.get("giaTriGiam")) + "đ";
                answer.append("\n  • Mã ").append(v.get("maCode")).append(": ").append(discountText);
                if (v.get("donHangToiThieu") != null && new BigDecimal(v.get("donHangToiThieu").toString()).signum() > 0) {
                    answer.append(" · Đơn tối thiểu: ").append(formatMoney(v.get("donHangToiThieu"))).append("đ");
                }
                if (v.get("ketThuc") != null) {
                    answer.append(" · HSD: ").append(formatDate(v.get("ketThuc")));
                }
                if (v.get("soLuongCon") != null) {
                    answer.append(" · Còn ").append(v.get("soLuongCon")).append(" lượt");
                }
            });
        }

        answer.append("\n\nBạn muốn xem các mẫu đang được giảm giá thuộc dòng áo hay quần nào thì nhắn mình lọc ngay nha! 😊");
        return answer.toString();
    }

    private ChatbotResponse renderOrderFacts(Object rawFacts, String message, ChatRole role) {
        if (rawFacts instanceof List<?> rows) {
            String normalized = normalize(message);
            String intro;
            if (asksForMostExpensiveOrder(message)) {
                intro = "Dạ đây là đơn hàng có giá trị cao nhất của bạn tại Torano nè: 📦";
            } else if (asksForCheapestOrder(message)) {
                intro = "Dạ đây là đơn hàng có giá trị thấp nhất của bạn tại Torano nè: 📦";
            } else if (asksForLatestOrder(normalized)) {
                intro = "Dạ đây là đơn hàng mới nhất của bạn tại Torano nè: 📦";
            } else if (asksForOldestOrder(normalized)) {
                intro = "Dạ đây là đơn hàng đầu tiên của bạn tại Torano nè: 📦";
            } else if (rows.size() == 1) {
                intro = "Dạ mình gửi thông tin đơn hàng bạn cần tìm tại Torano nè: 📦";
            } else {
                intro = "Dạ mình gửi thông tin các đơn hàng gần đây của bạn tại Torano nè: 📦";
            }
            StringBuilder answer = new StringBuilder(intro);
            for (Object item : rows) {
                @SuppressWarnings("unchecked")
                Map<String, Object> order = (Map<String, Object>) item;
                answer.append("\n\n• Đơn #").append(order.get("maDon"))
                        .append(" — ").append(formatOrderStatus(order.get("trangThai")))
                        .append(" · ").append(formatPaymentStatus(order.get("trangThaiThanhToan")))
                        .append(" · Tổng: ").append(formatMoney(order.get("tongTien"))).append("đ");
                if (order.get("ngayDat") != null) {
                    answer.append(" · Ngày đặt: ").append(formatDateTime(order.get("ngayDat")));
                }
            }
            return new ChatbotResponse(answer.toString(), role, false);
        }
        @SuppressWarnings("unchecked")
        Map<String, Object> facts = (Map<String, Object>) rawFacts;
        if (Boolean.TRUE.equals(facts.get("thongKeDon"))) {
            int count = ((Number) facts.get("soLuongDon")).intValue();
            BigDecimal totalSpent = (BigDecimal) facts.get("tongChiTieu");
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> orders = (List<Map<String, Object>>) facts.get("danhSachDon");
            StringBuilder answer = new StringBuilder("Dạ hiện tại tài khoản của bạn có tổng cộng ")
                    .append(count).append(" đơn hàng");
            if (totalSpent != null && totalSpent.signum() > 0) {
                answer.append(" với tổng giá trị các đơn hợp lệ là ").append(formatMoney(totalSpent)).append("đ");
            }
            answer.append(" nha: 📦");
            if (orders != null) {
                for (Map<String, Object> order : orders) {
                    answer.append("\n\n• Đơn #").append(order.get("maDon"))
                            .append(" — ").append(formatOrderStatus(order.get("trangThai")))
                            .append(" · ").append(formatPaymentStatus(order.get("trangThaiThanhToan")))
                            .append(" · Tổng: ").append(formatMoney(order.get("tongTien"))).append("đ");
                    if (order.get("ngayDat") != null) {
                        answer.append(" · Ngày đặt: ").append(formatDateTime(order.get("ngayDat")));
                    }
                }
            }
            return new ChatbotResponse(answer.toString(), role, false);
        }
        if (facts.containsKey("huongDan")) {
            return new ChatbotResponse(facts.get("huongDan").toString(), role, false);
        }
        String normalized = normalize(message);
        boolean asksShippingOnly = (normalized.contains("ship") || normalized.contains("van chuyen") || normalized.contains("giao hang")) && !normalized.contains("thanh toan");
        boolean asksPaymentOnly = (normalized.contains("thanh toan") || normalized.contains("chuyen khoan") || normalized.contains("cod") || normalized.contains("vnpay")) && !normalized.contains("ship") && !normalized.contains("van chuyen");

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> payment = (List<Map<String, Object>>) facts.get("phuongThucThanhToan");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> shipping = (List<Map<String, Object>>) facts.get("phuongThucVanChuyen");
        if ((payment == null || payment.isEmpty()) && (shipping == null || shipping.isEmpty())) {
            return new ChatbotResponse(CONTACT_REPLY, role, false, CONTACT_URL);
        }

        StringBuilder answer = new StringBuilder();
        if (!asksShippingOnly && payment != null && !payment.isEmpty()) {
            answer.append("Dạ các phương thức thanh toán tại Torano gồm:");
            payment.forEach(row -> answer.append("\n• ").append(row.get("phuongThucThanhToan")));
        }
        if (!asksPaymentOnly && shipping != null && !shipping.isEmpty()) {
            if (!answer.isEmpty()) answer.append("\n\n");
            answer.append("Dạ các hình thức vận chuyển và phí giao hàng tại Torano gồm:");
            shipping.forEach(row -> answer.append("\n• ").append(row.get("phuongThucVanChuyen"))
                    .append(" — Phí ship: ").append(formatMoney(row.get("phiVanChuyen"))).append("đ"));
        }
        return new ChatbotResponse(answer.toString().trim(), role, false);
    }

    private boolean asksForExchangePolicy(String message) {
        String text = normalize(message);
        return text.contains("doi tra") || text.contains("doi hang") || text.contains("doi size") ||
                text.contains("doi mau") || text.contains("chinh sach doi") ||
                text.contains("bi loi") || text.contains("hang loi") || text.contains("san pham loi");
    }

    private String extractRequestedOrderNumber(String normalized) {
        Matcher m = Pattern.compile("\\b(?:don\\s*(?:hang\\s*)?(?:so\\s*)?)?(?:ow\\d*\\s*0*|dh0*)(\\d+)\\b").matcher(normalized);
        if (m.find()) return m.group(1);
        Matcher m2 = Pattern.compile("\\bdon\\s*(?:hang\\s*)?(?:so\\s*)?(\\d+)\\b").matcher(normalized);
        if (m2.find()) return m2.group(1);
        return null;
    }

    private boolean matchesOrderNumber(DonHangResponse order, String numberStr) {
        if (order.getMaDonHang() != null && order.getMaDonHang().toString().equals(numberStr)) return true;
        if (order.getMaDonHangCode() != null) {
            String code = order.getMaDonHangCode();
            String tail = code.contains("-") ? code.substring(code.lastIndexOf('-') + 1) : code;
            String digits = tail.replaceAll("\\D+", "").replaceFirst("^0+", "");
            return digits.equals(numberStr.replaceFirst("^0+", ""));
        }
        return false;
    }

    private Map<String, Object> toOrderFactMap(DonHangResponse order) {
        Map<String, Object> fact = new LinkedHashMap<>();
        fact.put("maDon", order.getMaDonHangCode() != null ? order.getMaDonHangCode() : order.getMaDonHang());
        fact.put("ngayDat", order.getNgayLap());
        fact.put("trangThai", order.getTrangThai());
        fact.put("trangThaiThanhToan", order.getTrangThaiThanhToan());
        fact.put("tongTien", order.getThanhTien());
        fact.put("vanChuyen", order.getTenPhuongThucVanChuyen());
        fact.put("thanhToan", order.getTenPhuongThucThanhToan());
        return fact;
    }

    private boolean asksForOrderCountOrSum(String normalized) {
        return containsAnyKeyword(normalized,
                "bao nhieu don", "may don", "tong so don", "tong tien don", "tong chi tieu", "da mua bao nhieu");
    }

    private boolean asksForMostExpensiveOrder(String message) {
        String normalized = normalize(message);
        return asksForMostExpensive(message) || containsAnyKeyword(normalized,
                "lon nhat", "to nhat", "gia tri cao nhat", "nhieu tien nhat");
    }

    private boolean asksForCheapestOrder(String message) {
        String normalized = normalize(message);
        return asksForCheapest(message) || containsAnyKeyword(normalized,
                "nho nhat", "be nhat", "gia tri thap nhat", "it tien nhat");
    }

    private boolean asksForLatestOrder(String normalized) {
        return containsAnyKeyword(normalized,
                "moi nhat", "gan nhat", "vua dat", "moi dat", "cuoi cung", "gan day nhat");
    }

    private boolean asksForOldestOrder(String normalized) {
        return containsAnyKeyword(normalized,
                "cu nhat", "dau tien", "lau nhat", "som nhat");
    }

    private String detectRequestedOrderStatus(String normalized) {
        if (containsAnyKeyword(normalized, "da huy", "bi huy", "don huy")) return "DA_HUY";
        if (containsAnyKeyword(normalized, "dang giao", "dang van chuyen", "dang ship")) return "DANG_GIAO";
        if (containsAnyKeyword(normalized, "hoan thanh", "giao thanh cong", "da giao", "da nhan")) return "HOAN_THANH";
        if (containsAnyKeyword(normalized, "cho xac nhan", "chua xac nhan")) return "CHO_XAC_NHAN";
        if (containsAnyKeyword(normalized, "dang chuan bi", "dang xu ly")) return "DANG_XU_LY";
        return null;
    }

    private String detectRequestedPaymentStatus(String normalized) {
        if (containsAnyKeyword(normalized, "chua thanh toan", "chua tra tien")) return "CHUA_THANH_TOAN";
        if (containsAnyKeyword(normalized, "da thanh toan", "da tra tien")) return "DA_THANH_TOAN";
        if (containsAnyKeyword(normalized, "da hoan tien", "hoan tien")) return "HOAN_TIEN";
        return null;
    }

    private String renderExchangePolicy() {
        return "Dạ Torano hỗ trợ đổi hàng trong vòng 7 ngày kể từ khi nhận hàng với các thông tin sau nha:\n\n" +
                "• Trường hợp hỗ trợ: Mặc không vừa size, muốn đổi sang mẫu hoặc màu khác, hoặc sản phẩm lỗi từ nhà sản xuất.\n" +
                "• Điều kiện đổi: Sản phẩm còn nguyên tem mác, chưa qua sử dụng hay giặt tẩy.\n" +
                "• Lưu ý: Bạn nhớ quay video mở hộp hàng để được hỗ trợ giải quyết nhanh nhất nhé!";
    }

    private String formatMoney(Object value) {
        if (value == null) return "chưa có dữ liệu giá";
        return java.text.NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN"))
                .format(new BigDecimal(value.toString()).longValue());
    }

    private String formatPercentage(Object value) {
        if (value == null) return "0";
        return new BigDecimal(value.toString()).stripTrailingZeros().toPlainString();
    }

    private String formatDate(Object value) {
        if (value instanceof LocalDateTime dt) return dt.format(DATE_FMT);
        return value != null ? value.toString() : "";
    }

    private String formatDateTime(Object value) {
        if (value instanceof LocalDateTime dt) return dt.format(DATETIME_FMT);
        return value != null ? value.toString() : "";
    }

    private String formatOrderStatus(Object status) {
        if (status == null) return "Chưa có dữ liệu";
        return switch (status.toString()) {
            case "CHO_XAC_NHAN" -> "Chờ xác nhận";
            case "DANG_XU_LY" -> "Đang chuẩn bị hàng";
            case "DANG_GIAO" -> "Đang giao hàng";
            case "HOAN_THANH" -> "Giao thành công";
            case "DA_HUY" -> "Đã hủy";
            default -> "Chưa có dữ liệu";
        };
    }

    private String formatPaymentStatus(Object status) {
        if (status == null) return "Chưa có dữ liệu";
        return switch (status.toString()) {
            case "CHUA_THANH_TOAN" -> "Chưa thanh toán";
            case "DA_THANH_TOAN" -> "Đã thanh toán";
            case "HOAN_TIEN" -> "Đã hoàn tiền";
            default -> "Chưa có dữ liệu";
        };
    }

    private boolean mentionsUnsupportedPolicy(String message) {
        String text = normalize(message);
        return text.contains("hoan tien") ||
                (text.contains("chinh sach") && !asksForExchangePolicy(message)) ||
                text.contains("bao hanh") || text.contains("bao lau") || text.contains("bao gio nhan") ||
                text.contains("khi nao nhan") || text.contains("thoi gian giao");
    }

    private Set<String> terms(String message) {
        String[] words = normalize(message).split(" ");
        return java.util.Arrays.stream(words)
                .filter(word -> word.length() > 2 && !STOP_WORDS.contains(word))
                .collect(Collectors.toSet());
    }

    private String normalize(String text) {
        if (text == null) return "";
        return WORDS.matcher(Normalizer.normalize(text, Normalizer.Form.NFD)
                        .replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT).replace('đ', 'd'))
                .replaceAll(" ").replaceAll("\\s+", " ").trim();
    }

    private String truncate(String value, int max) {
        if (value == null) return "";
        return value.length() <= max ? value : value.substring(0, max);
    }
}
