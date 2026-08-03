package com.placementhub.backend.controller;

import com.placementhub.backend.dto.request.ImprovementRequest;
import com.placementhub.backend.dto.response.ResumeImprovementResponse;
import com.placementhub.backend.service.ResumeImprovementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/improve")
@RequiredArgsConstructor
public class ResumeImprovementController {

    private final ResumeImprovementService resumeImprovementService;

    @PostMapping
    public ResponseEntity<ResumeImprovementResponse> improve(@Valid @RequestBody ImprovementRequest request) {
        return ResponseEntity.ok(resumeImprovementService.improveResume(request));
    }
}