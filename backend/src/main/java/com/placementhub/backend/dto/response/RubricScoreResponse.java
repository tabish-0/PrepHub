package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class RubricScoreResponse {
    private CategoryScore skills;
    private CategoryScore projects;
    private CategoryScore experience;
    private CategoryScore formatting;
    private CategoryScore education;
    private CategoryScore grammar;
    private int totalScore; // sum out of 100
    private List<String> missingSkills;
    private List<String> suggestions;

    @Data
    @AllArgsConstructor
    public static class CategoryScore {
        private int score;
        private int max;
        private String comment;
    }
}