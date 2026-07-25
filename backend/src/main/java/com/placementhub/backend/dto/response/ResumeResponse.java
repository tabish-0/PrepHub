package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class ResumeResponse {
    private Long id;
    private String fileUrl;
    private String fileName;
    private LocalDateTime uploadedAt;
}