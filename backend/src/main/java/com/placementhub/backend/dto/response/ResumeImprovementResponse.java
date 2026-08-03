package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ResumeImprovementResponse {
    private String improvedSummary;
    private List<ProjectRewrite> projects;
    private List<ExperienceRewrite> experience;
    private String improvedSkillsSection;

    @Data
    @AllArgsConstructor
    public static class ProjectRewrite {
        private String projectName;
        private List<String> improvedBullets;
    }

    @Data
    @AllArgsConstructor
    public static class ExperienceRewrite {
        private String companyOrRole;
        private List<String> improvedBullets;
    }
}