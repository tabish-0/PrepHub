package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class StartInterviewResponse {
    private Long sessionId;
    private String targetRole;
    private List<InterviewQuestionResponse> questions;
}