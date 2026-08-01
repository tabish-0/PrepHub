package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
public class InterviewSessionDetailResponse {
    private Long sessionId;
    private String targetRole;
    private LocalDateTime createdAt;
    private List<QuestionDetail> questions;

    @Data
    @AllArgsConstructor
    public static class QuestionDetail {
        private Long questionId;
        private String questionText;
        private String answerText;
        private String aiFeedback;
        private Integer questionOrder;
    }
}