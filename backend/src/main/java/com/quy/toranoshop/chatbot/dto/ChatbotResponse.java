package com.quy.toranoshop.chatbot.dto;

import com.quy.toranoshop.chatbot.model.ChatRole;

public record ChatbotResponse(String message, ChatRole role, boolean loginRequired, String contactUrl) {
    public ChatbotResponse(String message, ChatRole role, boolean loginRequired) {
        this(message, role, loginRequired, null);
    }
}
