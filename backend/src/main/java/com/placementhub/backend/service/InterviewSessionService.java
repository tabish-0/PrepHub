package com.placementhub.backend.service;

import com.placementhub.backend.dto.request.AnswerSubmitRequest;
import com.placementhub.backend.dto.request.StartInterviewRequest;
import com.placementhub.backend.dto.response.*;
import com.placementhub.backend.entity.InterviewQuestion;
import com.placementhub.backend.entity.InterviewSession;
import com.placementhub.backend.entity.Resume;
import com.placementhub.backend.entity.User;
import com.placementhub.backend.repository.InterviewQuestionRepository;
import com.placementhub.backend.repository.InterviewSessionRepository;
import com.placementhub.backend.repository.ResumeRepository;
import com.placementhub.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InterviewSessionService {

    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewQuestionRepository interviewQuestionRepository;
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final AiInterviewService aiInterviewService;
    private final PdfParserService pdfParserService;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public StartInterviewResponse startInterview(StartInterviewRequest request) {
        String email = getCurrentUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String resumeText = null;
        if (request.getResumeId() != null) {
            Resume resume = resumeRepository.findByIdAndUserEmail(request.getResumeId(), email)
                    .orElseThrow(() -> new RuntimeException("Resume not found or does not belong to you"));
            resumeText = pdfParserService.extractTextFromUrl(resume.getFileUrl());
        }

        List<String> previousQuestions = interviewQuestionRepository.findAllQuestionTextsByUserEmail(email);

        List<String> questionTexts = aiInterviewService.generateQuestions(
                request.getTargetRole(), resumeText, previousQuestions
        );

        InterviewSession session = InterviewSession.builder()
                .user(user)
                .targetRole(request.getTargetRole())
                .build();

        InterviewSession savedSession = interviewSessionRepository.save(session);

        List<InterviewQuestionResponse> questionResponses = new ArrayList<>();
        int order = 1;

        for (String qText : questionTexts) {
            InterviewQuestion question = InterviewQuestion.builder()
                    .session(savedSession)
                    .questionText(qText)
                    .questionOrder(order)
                    .build();

            InterviewQuestion savedQuestion = interviewQuestionRepository.save(question);

            questionResponses.add(new InterviewQuestionResponse(
                    savedQuestion.getId(),
                    savedQuestion.getQuestionText(),
                    savedQuestion.getQuestionOrder()
            ));

            order++;
        }

        return new StartInterviewResponse(
                savedSession.getId(),
                savedSession.getTargetRole(),
                questionResponses
        );
    }

    public InterviewFeedbackResponse submitAnswer(AnswerSubmitRequest request) {
        String email = getCurrentUserEmail();

        InterviewQuestion question = interviewQuestionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found"));

        if (!question.getSession().getUser().getEmail().equals(email)) {
            throw new RuntimeException("You are not authorized to answer this question");
        }

        String feedback = aiInterviewService.generateFeedback(
                question.getSession().getTargetRole(),
                question.getQuestionText(),
                request.getAnswerText()
        );

        question.setAnswerText(request.getAnswerText());
        question.setAiFeedback(feedback);
        interviewQuestionRepository.save(question);

        return new InterviewFeedbackResponse(question.getId(), feedback);
    }

    public List<InterviewSessionSummaryResponse> getMyInterviewHistory() {
        String email = getCurrentUserEmail();

        List<InterviewSession> sessions = interviewSessionRepository.findByUserEmailOrderByCreatedAtDesc(email);

        return sessions.stream()
                .map(s -> {
                    int total = s.getQuestions().size();
                    int answered = (int) s.getQuestions().stream()
                            .filter(q -> q.getAnswerText() != null && !q.getAnswerText().isBlank())
                            .count();
                    return new InterviewSessionSummaryResponse(
                            s.getId(), s.getTargetRole(), s.getCreatedAt(), total, answered
                    );
                })
                .collect(Collectors.toList());
    }

    public InterviewSessionDetailResponse getSessionDetail(Long sessionId) {
        String email = getCurrentUserEmail();

        InterviewSession session = interviewSessionRepository.findByIdAndUserEmail(sessionId, email)
                .orElseThrow(() -> new RuntimeException("Session not found or does not belong to you"));

        List<InterviewSessionDetailResponse.QuestionDetail> questionDetails = session.getQuestions().stream()
                .sorted((a, b) -> a.getQuestionOrder().compareTo(b.getQuestionOrder()))
                .map(q -> new InterviewSessionDetailResponse.QuestionDetail(
                        q.getId(), q.getQuestionText(), q.getAnswerText(), q.getAiFeedback(), q.getQuestionOrder()
                ))
                .collect(Collectors.toList());

        return new InterviewSessionDetailResponse(
                session.getId(), session.getTargetRole(), session.getCreatedAt(), questionDetails
        );
    }
}