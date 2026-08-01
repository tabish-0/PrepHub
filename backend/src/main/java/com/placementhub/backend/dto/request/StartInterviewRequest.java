package com.placementhub.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class StartInterviewRequest {

    @NotBlank(message = "Target role is required")
    private String targetRole;
}