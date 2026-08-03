package com.placementhub.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ImprovementRequest {

    @NotNull(message = "Resume ID is required")
    private Long resumeId;
}