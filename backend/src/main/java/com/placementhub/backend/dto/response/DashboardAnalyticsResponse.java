package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
public class DashboardAnalyticsResponse {
    private Integer latestScore;
    private Integer weakestCategoryScore;
    private String weakestCategoryName;
    private List<String> topMissingSkills;
    private List<ScorePoint> trend;
    private List<CategoryBreakdown> latestBreakdown;
    private int resumeCount;
    private int interviewCount;
    private int reviewCount;

    @Data
    @AllArgsConstructor
    public static class ScorePoint {
        private LocalDateTime date;
        private int score;
    }

    @Data
    @AllArgsConstructor
    public static class CategoryBreakdown {
        private String name;
        private int score;
        private int max;
    }
}