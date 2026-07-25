package com.placementhub.backend.controller;

import com.placementhub.backend.dto.request.JdAnalysisRequest;
import com.placementhub.backend.dto.response.AtsScoreResponse;
import com.placementhub.backend.entity.Resume;
import com.placementhub.backend.repository.ResumeRepository;
import com.placementhub.backend.service.AtsAnalyzerService;
import com.placementhub.backend.service.PdfParserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analyzer")
@RequiredArgsConstructor
public class AnalyzerController {

    private final ResumeRepository resumeRepository;
    private final PdfParserService pdfParserService;
    private final AtsAnalyzerService atsAnalyzerService;

    @PostMapping("/score")
    public ResponseEntity<AtsScoreResponse> analyzeResume(@Valid @RequestBody JdAnalysisRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();

        Resume resume = resumeRepository.findByIdAndUserEmail(request.getResumeId(), email)
                .orElseThrow(() -> new RuntimeException("Resume not found or does not belong to you"));

        String resumeText = pdfParserService.extractTextFromUrl(resume.getFileUrl());

        AtsScoreResponse response = atsAnalyzerService.analyze(resumeText, request.getJobDescription());

        return ResponseEntity.ok(response);
    }
}