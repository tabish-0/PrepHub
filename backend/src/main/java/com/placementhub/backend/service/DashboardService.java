package com.placementhub.backend.service;

import com.placementhub.backend.dto.response.DashboardAnalyticsResponse;
import com.placementhub.backend.entity.ResumeReview;
import com.placementhub.backend.repository.InterviewSessionRepository;
import com.placementhub.backend.repository.ResumeRepository;
import com.placementhub.backend.repository.ResumeReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ResumeReviewRepository resumeReviewRepository;
    private final ResumeRepository resumeRepository;
    private final InterviewSessionRepository interviewSessionRepository;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public DashboardAnalyticsResponse getAnalytics() {
        String email = getCurrentUserEmail();

        List<ResumeReview> reviews = resumeReviewRepository.findByUserEmailOrderByCreatedAtAsc(email);
        int resumeCount = resumeRepository.findByUserEmailOrderByUploadedAtDesc(email).size();
        int interviewCount = interviewSessionRepository.findByUserEmailOrderByCreatedAtDesc(email).size();

        if (reviews.isEmpty()) {
            return new DashboardAnalyticsResponse(
                    null, null, null, List.of(), List.of(), List.of(),
                    resumeCount, interviewCount, 0
            );
        }

        ResumeReview latest = reviews.get(reviews.size() - 1);

        Map<String, Integer> categoryScores = new LinkedHashMap<>();
        categoryScores.put("Skills", latest.getSkillsScore());
        categoryScores.put("Projects", latest.getProjectsScore());
        categoryScores.put("Experience", latest.getExperienceScore());
        categoryScores.put("Formatting", latest.getFormattingScore());
        categoryScores.put("Education", latest.getEducationScore());
        categoryScores.put("Grammar", latest.getGrammarScore());

        Map<String, Integer> maxPoints = Map.of(
                "Skills", 40, "Projects", 20, "Experience", 20,
                "Formatting", 10, "Education", 10, "Grammar", 10
        );

        String weakestName = categoryScores.entrySet().stream()
                .min(Comparator.comparingDouble(e -> (double) e.getValue() / maxPoints.get(e.getKey())))
                .map(Map.Entry::getKey)
                .orElse(null);

        Integer weakestScore = weakestName != null ? categoryScores.get(weakestName) : null;

        List<String> topMissingSkills = Arrays.stream(latest.getMissingSkillsJson().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .limit(5)
                .collect(Collectors.toList());

        List<DashboardAnalyticsResponse.ScorePoint> trend = reviews.stream()
                .map(r -> new DashboardAnalyticsResponse.ScorePoint(r.getCreatedAt(), r.getTotalScore()))
                .collect(Collectors.toList());

        List<DashboardAnalyticsResponse.CategoryBreakdown> breakdown = categoryScores.entrySet().stream()
                .map(e -> new DashboardAnalyticsResponse.CategoryBreakdown(
                        e.getKey(), e.getValue(), maxPoints.get(e.getKey())
                ))
                .collect(Collectors.toList());

        return new DashboardAnalyticsResponse(
                latest.getTotalScore(), weakestScore, weakestName, topMissingSkills,
                trend, breakdown, resumeCount, interviewCount, reviews.size()
        );
    }
}