package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class InterviewSessionSummaryResponse {
    private Long sessionId;
    private String targetRole;
    private LocalDateTime createdAt;
    private int totalQuestions;
    private int answeredQuestions;
}