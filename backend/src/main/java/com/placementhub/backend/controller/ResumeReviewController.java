package com.placementhub.backend.controller;

import com.placementhub.backend.dto.request.RubricScoreRequest;
import com.placementhub.backend.dto.response.RubricScoreResponse;
import com.placementhub.backend.service.ResumeReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/review")
@RequiredArgsConstructor
public class ResumeReviewController {

    private final ResumeReviewService resumeReviewService;

    @PostMapping
    public ResponseEntity<RubricScoreResponse> reviewResume(@Valid @RequestBody RubricScoreRequest request) {
        return ResponseEntity.ok(resumeReviewService.reviewResume(request));
    }
}