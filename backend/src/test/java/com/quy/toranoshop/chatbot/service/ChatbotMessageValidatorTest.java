package com.quy.toranoshop.chatbot.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.quy.toranoshop.common.exception.AppException;
import org.junit.jupiter.api.Test;

class ChatbotMessageValidatorTest {

    @Test
    void trimsValidMessages() {
        assertEquals("Tư vấn áo polo", ChatbotMessageValidator.validate("  Tư vấn áo polo  "));
    }

    @Test
    void rejectsBlankMessages() {
        assertThrows(AppException.class, () -> ChatbotMessageValidator.validate("   "));
    }

    @Test
    void rejectsMessagesLongerThanFiveHundredCharacters() {
        assertThrows(AppException.class,
                () -> ChatbotMessageValidator.validate("x".repeat(501)));
    }
}
