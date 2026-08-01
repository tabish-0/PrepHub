package com.placementhub.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class ChatMessageRequest {

    @NotNull(message = "Resume ID is required")
    private Long resumeId;

    @NotBlank(message = "Message is required")
    private String message;

    // Previous turns in this chat, sent by frontend to maintain conversation context
    private List<ChatTurn> history;

    @Data
    public static class ChatTurn {
        private String role; // "user" or "ai"
        private String text;
    }
}