package com.quy.toranoshop.chatbot.controller;

import com.quy.toranoshop.chatbot.dto.ChatbotRequest;
import com.quy.toranoshop.chatbot.dto.ChatbotResponse;
import com.quy.toranoshop.chatbot.service.ChatbotService;
import com.quy.toranoshop.common.dto.ApiResponse;
import com.quy.toranoshop.taikhoan.entity.TaiKhoan;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/message")
    public ApiResponse<ChatbotResponse> sendMessage(
            @RequestBody ChatbotRequest request,
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        return ApiResponse.success(chatbotService.reply(request, bearerToken(authorization)));
    }

    private String bearerToken(String authorization) {
        if (authorization == null || !authorization.regionMatches(true, 0, "Bearer ", 0, 7)) return null;
        return authorization.substring(7).trim();
    }
}
