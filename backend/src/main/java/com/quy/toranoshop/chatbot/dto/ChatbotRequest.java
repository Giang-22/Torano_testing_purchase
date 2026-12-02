package com.quy.toranoshop.chatbot.dto;

import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ChatbotRequest {
    private String message;
    private List<ChatTurn> history;

    @Getter
    @Setter
    public static class ChatTurn {
        private String role;
        private String content;
    }
}
