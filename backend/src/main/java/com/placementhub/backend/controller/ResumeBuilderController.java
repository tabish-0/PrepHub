package com.placementhub.backend.controller;

import com.placementhub.backend.dto.request.ResumeBuilderRequest;
import com.placementhub.backend.dto.response.ResumeBuilderResponse;
import com.placementhub.backend.service.ResumeBuilderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/builder")
@RequiredArgsConstructor
public class ResumeBuilderController {

    private final ResumeBuilderService resumeBuilderService;

    @PostMapping("/generate")
    public ResponseEntity<ResumeBuilderResponse> generate(@Valid @RequestBody ResumeBuilderRequest request) {
        return ResponseEntity.ok(resumeBuilderService.generateResume(request));
    }
}