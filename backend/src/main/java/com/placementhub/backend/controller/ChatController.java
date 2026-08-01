package com.placementhub.backend.controller;

import com.placementhub.backend.dto.request.ChatMessageRequest;
import com.placementhub.backend.dto.response.ChatMessageResponse;
import com.placementhub.backend.service.ResumeChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ResumeChatService resumeChatService;

    @PostMapping
    public ResponseEntity<ChatMessageResponse> chat(@Valid @RequestBody ChatMessageRequest request) {
        return ResponseEntity.ok(resumeChatService.chat(request));
    }
}