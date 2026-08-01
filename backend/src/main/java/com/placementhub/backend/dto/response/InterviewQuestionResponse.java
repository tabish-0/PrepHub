package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class InterviewQuestionResponse {
    private Long questionId;
    private String questionText;
    private Integer questionOrder;
}