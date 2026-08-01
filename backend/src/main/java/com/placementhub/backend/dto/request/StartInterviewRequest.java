package com.placementhub.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class StartInterviewRequest {

    @NotBlank(message = "Target role is required")
    private String targetRole;

    // Optional: if provided, questions are tailored to this resume's content
    private Long resumeId;
}