package com.placementhub.backend.controller;

import com.placementhub.backend.dto.request.AnswerSubmitRequest;
import com.placementhub.backend.dto.request.StartInterviewRequest;
import com.placementhub.backend.dto.response.InterviewFeedbackResponse;
import com.placementhub.backend.dto.response.InterviewSessionDetailResponse;
import com.placementhub.backend.dto.response.InterviewSessionSummaryResponse;
import com.placementhub.backend.dto.response.StartInterviewResponse;
import com.placementhub.backend.service.InterviewSessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.placementhub.backend.dto.response.InterviewSessionDetailResponse;
import com.placementhub.backend.dto.response.InterviewSessionSummaryResponse;
import java.util.List;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
public class InterviewController {

    private final InterviewSessionService interviewSessionService;

    @PostMapping("/start")
    public ResponseEntity<StartInterviewResponse> startInterview(@Valid @RequestBody StartInterviewRequest request) {
        return ResponseEntity.ok(interviewSessionService.startInterview(request));
    }

    @PostMapping("/answer")
    public ResponseEntity<InterviewFeedbackResponse> submitAnswer(@Valid @RequestBody AnswerSubmitRequest request) {
        return ResponseEntity.ok(interviewSessionService.submitAnswer(request));
    }

    @GetMapping("/history")
public ResponseEntity<List<InterviewSessionSummaryResponse>> getHistory() {
    return ResponseEntity.ok(interviewSessionService.getMyInterviewHistory());
}

@GetMapping("/session/{sessionId}")
public ResponseEntity<InterviewSessionDetailResponse> getSessionDetail(@PathVariable Long sessionId) {
    return ResponseEntity.ok(interviewSessionService.getSessionDetail(sessionId));
}
}