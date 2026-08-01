package com.placementhub.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.placementhub.backend.dto.request.ChatMessageRequest;
import com.placementhub.backend.dto.response.ChatMessageResponse;
import com.placementhub.backend.entity.Resume;
import com.placementhub.backend.entity.User;
import com.placementhub.backend.repository.ResumeRepository;
import com.placementhub.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ResumeChatService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final PdfParserService pdfParserService;
    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public ChatMessageResponse chat(ChatMessageRequest request) {
        String email = getCurrentUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Resume resume = resumeRepository.findByIdAndUserEmail(request.getResumeId(), email)
                .orElseThrow(() -> new RuntimeException("Resume not found or does not belong to you"));

        String resumeText = pdfParserService.extractTextFromUrl(resume.getFileUrl());

        String prompt = buildPrompt(resumeText, request.getHistory(), request.getMessage());
        String reply = callGemini(prompt);

        return new ChatMessageResponse(reply.trim());
    }

    private String buildPrompt(String resumeText, List<ChatMessageRequest.ChatTurn> history, String newMessage) {
        StringBuilder historyBlock = new StringBuilder();
        if (history != null) {
            for (ChatMessageRequest.ChatTurn turn : history) {
                String speaker = "user".equals(turn.getRole()) ? "Candidate" : "You (career advisor)";
                historyBlock.append(speaker).append(": ").append(turn.getText()).append("\n");
            }
        }

        return """
                You are a friendly, knowledgeable career advisor and resume expert helping a candidate
                understand and improve their resume. You have read their full resume below.

                Resume content:
                ---
                %s
                ---

                Conversation so far:
                %s

                Candidate's new question: "%s"

                Answer directly and specifically, referencing actual content from their resume where relevant
                (real project names, technologies, experience). Keep the answer focused and practical,
                3-6 sentences unless the question genuinely needs a list. Do not use markdown headers.
                """.formatted(resumeText, historyBlock, newMessage);
    }

    private String callGemini(String prompt) {
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        try {
            String response = webClient.post()
                    .uri(apiUrl)
                    .header("Content-Type", "application/json")
                    .header("x-goog-api-key", apiKey)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return extractTextFromGeminiResponse(response);

        } catch (Exception e) {
            throw new RuntimeException("Failed to get response from AI: " + e.getMessage());
        }
    }

    private String extractTextFromGeminiResponse(String rawJson) {
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            return root
                    .path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI response: " + e.getMessage());
        }
    }
}