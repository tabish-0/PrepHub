package com.placementhub.backend.service;

import com.placementhub.backend.dto.request.AnswerSubmitRequest;
import com.placementhub.backend.dto.request.StartInterviewRequest;
import com.placementhub.backend.dto.response.InterviewFeedbackResponse;
import com.placementhub.backend.dto.response.InterviewQuestionResponse;
import com.placementhub.backend.dto.response.StartInterviewResponse;
import com.placementhub.backend.entity.InterviewQuestion;
import com.placementhub.backend.entity.InterviewSession;
import com.placementhub.backend.entity.User;
import com.placementhub.backend.repository.InterviewQuestionRepository;
import com.placementhub.backend.repository.InterviewSessionRepository;
import com.placementhub.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewSessionService {

    private final InterviewSessionRepository interviewSessionRepository;
    private final InterviewQuestionRepository interviewQuestionRepository;
    private final UserRepository userRepository;
    private final AiInterviewService aiInterviewService;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public StartInterviewResponse startInterview(StartInterviewRequest request) {
        String email = getCurrentUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<String> questionTexts = aiInterviewService.generateQuestions(request.getTargetRole());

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

        // Security check: make sure this question belongs to a session owned by the logged-in user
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
}