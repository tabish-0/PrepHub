package com.placementhub.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RubricScoreRequest {

    @NotNull(message = "Resume ID is required")
    private Long resumeId;

    // Optional — if provided, scoring considers fit against this specific JD
    private String jobDescription;
}