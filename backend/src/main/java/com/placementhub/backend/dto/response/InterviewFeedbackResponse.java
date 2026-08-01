package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class InterviewFeedbackResponse {
    private Long questionId;
    private String feedback;
}