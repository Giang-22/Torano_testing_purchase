package com.quy.toranoshop.chatbot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.quy.toranoshop.chatbot.model.ChatRole;
import org.junit.jupiter.api.Test;

class ChatIntentClassifierTest {

    private final ChatIntentClassifier classifier = new ChatIntentClassifier();

    @Test
    void routesOutfitQuestionsToStylingRole() {
        assertEquals(ChatRole.STYLING, classifier.classify("phối đồ đi tiệc với áo polo"));
    }

    @Test
    void routesOccasionBasedClothingQuestionsToStylingRole() {
        assertEquals(ChatRole.STYLING, classifier.classify("đi làm mặc gì cho lịch sự"));
        assertEquals(ChatRole.STYLING, classifier.classify("tìm cho t 1 bộ đồ đi chơi đi"));
    }

    @Test
    void routesDiscountQuestionsToPromotionRole() {
        assertEquals(ChatRole.PROMOTION, classifier.classify("shop có mã giảm giá nào không"));
    }

    @Test
    void routesOrderTrackingQuestionsToOrderRole() {
        assertEquals(ChatRole.ORDER, classifier.classify("tra cứu trạng thái đơn hàng của tôi"));
    }

    @Test
    void routesCatalogQuestionsToProductRole() {
        assertEquals(ChatRole.PRODUCT, classifier.classify("áo này còn size L và giá bao nhiêu"));
    }

    @Test
    void routesCheapestProductFollowUpsToProductRole() {
        assertEquals(ChatRole.PRODUCT, classifier.classify("1 cái rẻ nhất"));
    }

    @Test
    void marksUnrelatedQuestionsOutOfScope() {
        assertEquals(ChatRole.OUT_OF_SCOPE, classifier.classify("thời tiết ngày mai thế nào"));
    }
}
