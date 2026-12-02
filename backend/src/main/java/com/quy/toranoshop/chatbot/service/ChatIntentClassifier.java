package com.quy.toranoshop.chatbot.service;

import com.quy.toranoshop.chatbot.dto.ChatbotRequest.ChatTurn;
import com.quy.toranoshop.chatbot.model.ChatRole;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Component;

@Component
public class ChatIntentClassifier {

    public ChatRole classify(String message) {
        String normalized = normalize(message);
        if (normalized.isBlank()) return ChatRole.OUT_OF_SCOPE;

        if (containsAny(normalized,
                "phoi", "mix do", "mac voi", "ket hop", "outfit", "bo do", "bo quan ao",
                "phong cach", "di lam", "cong so", "di choi", "dao pho", "hen ho",
                "cuoi tuan", "di tiec", "di dam cuoi", "dam cuoi", "di du lich", "du lich",
                "di bien", "goi y mac", "mac gi", "set do", "phong cach nao", "mac di")
                || (normalized.contains("hop voi") && !normalized.contains("phu hop voi toi"))) {
            return ChatRole.STYLING;
        }
        if (containsAny(normalized,
                "khuyen mai", "voucher", "coupon", "ma giam", "ma nao", "uu dai",
                "giam gia", "sale", "deal", "ap ma", "dung ma", "ap dung ma",
                "code giam", "ma nay", "ma do", "code nay", "chuong trinh giam", "dang sale", "dang giam",
                "giam bao nhieu", "phan tram", "chuong trinh")) {
            if (containsAny(normalized, "gia goc", "gia sau giam", "hstp", "hstb", "hatb", "hsts", "habf", "habt", "habi", "gwcw", "gwbw", "gabj", "hssb", "gsbw", "fsbk", "gwcp", "gwcf", "gwcu", "gaal", "hsbk")
                    && !containsAny(normalized, "chuong trinh", "voucher", "ma giam", "code")) {
                return ChatRole.PRODUCT;
            }
            return ChatRole.PROMOTION;
        }
        if (containsAny(normalized,
                "don hang", "don cua", "don t", "don minh", "don toi", "don do", "don nay",
                "don o dau", "dat hang", "vua dat", "theo doi", "giao hang", "van chuyen",
                "thanh toan", "nhan hang", "doi tra", "doi hang", "hoan tien", "ship", "phi ship",
                "ma van don", "bao gio nhan", "khi nao nhan", "bao lau", "dang giao", "giao chua",
                "cod", "chinh sach", "doi size", "doi mau", "bi loi", "hang loi", "san pham loi", "bao hanh", "chuyen khoan", "vnpay", "kiem tra don",
                "dh0", "dh1", "dh2", "ow1", "ow0", "don dat nhat", "don re nhat", "don moi nhat", "don cu nhat", "don gan nhat", "don dau tien", "don da huy", "don bi huy", "don hoan thanh")) {
            return ChatRole.ORDER;
        }
        if (containsAny(normalized,
                "san pham", "ao ", "quan ", "polo", "so mi", "somi", "thun", "tshirt", "t shirt", "phong",
                "jean", "jeans", "bo", "kaki", "khaki", "dui", "quan tay", "quan vai", "quan gio",
                "short", "shorts", "quan dui", "quan ngo", "khoac", "phao", "that lung", "day nit", "phu kien",
                "size", "kich thuoc", "mau", "gia", "ton kho", "con hang", "chat lieu", "tu van",
                "bao nhieu tien", "co mau", "co size", "mau khac", "cao ", "nang ", "kg", "m5", "m6", "m7", "m8",
                "tim do", "mua do", "xem do", "chon do", "quan ao", "trang phuc", "dam bao", "phu hop voi toi", "hop voi toi",
                "hstp", "hstb", "hatb", "hsts", "habf", "habt", "habi", "gwcw", "gwbw", "gabj", "hssb", "gsbw", "fsbk", "gwcp", "gwcf", "gwcu", "gaal", "hsbk")) {
            return ChatRole.PRODUCT;
        }
        if (normalized.equals("ao") || normalized.equals("quan") || containsAny(normalized,
                "re nhat", "re tien", "it tien", "thap nhat", "mem nhat", "binh dan", "tiet kiem",
                "dat nhat", "dat tien", "nhieu tien", "cao nhat", "cao cap", "xin nhat",
                "mau nao", "size nao", "cai nay", "mau nay", "mau do", "no con", "cai re nhat",
                "shop ban gi", "co do gi", "co mau gi", "goi y do", "tu van do", "duoi ", "tren ", "khoang ", "tam ")) {
            return ChatRole.PRODUCT;
        }
        return ChatRole.OUT_OF_SCOPE;
    }

    public ChatRole classify(String message, List<ChatTurn> history) {
        ChatRole current = classify(message);
        if (current != ChatRole.OUT_OF_SCOPE || history == null || history.isEmpty()) return current;
        String normalized = normalize(message);
        boolean contextualFollowUp = containsAny(normalized,
                "re nhat", "re tien", "it tien", "thap nhat", "mem nhat", "dat nhat", "dat tien", "nhieu tien", "cao nhat",
                "cai nao", "mau nao", "size nao", "cai nay", "cai do", "mau nay", "mau do",
                "mau thu", "so thu", "ma nay", "ma do", "don do", "don nay", "don o dau",
                "no con", "con khong", "con mau", "con size", "bao nhieu", "the nao", "toi dau", "o dau",
                "link", "duong dan", "cho xem", "gui minh xem", "gui t xem", "gui toi xem", "gui minh",
                "xem thu", "xem mau", "bao lau", "bao gio", "khi nao", "ap dung sao", "dung duoc khong",
                "duoc khong", "them nua", "mau khac", "mau nua", "cu the hon", "chi tiet hon", "noi ro hon",
                "chi tiet", "cu the", "set 1", "set 2", "mau 1", "mau 2", "so 1", "so 2", "dau tien", "thu hai",
                "ok", "oke", "duoc do", "lay cai", "chon cai", "lich su", "lich lam", "chin chu", "banh bao",
                "tre trung", "nang dong", "thoai mai", "mat me", "gon gang", "toi gian", "ca tinh", "phong khoang",
                "sang", "toi", "tram", "den", "trang", "xanh", "navy", "xam", "nau", "be", "kem", "reu", "hong",
                "ngan tay", "dai tay", "hoa tiet", "tron", "co co", "khong co");
        if (!contextualFollowUp) return current;
        return history.stream()
                .filter(turn -> turn != null && "user".equals(turn.getRole()) && turn.getContent() != null)
                .filter(turn -> classify(turn.getContent()) != ChatRole.OUT_OF_SCOPE)
                .reduce((first, second) -> second)
                .map(lastUserTurn -> classify(lastUserTurn.getContent()))
                .filter(role -> role != ChatRole.OUT_OF_SCOPE)
                .orElse(current);
    }

    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) return true;
        }
        return false;
    }

    private String normalize(String text) {
        if (text == null) return "";
        return Normalizer.normalize(text, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replace('đ', 'd')
                .replaceAll("[^a-z0-9 ]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }
}
