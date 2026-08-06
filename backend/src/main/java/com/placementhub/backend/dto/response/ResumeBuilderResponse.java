package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class ResumeBuilderResponse {
    private String fullName;
    private String contactLine; // email | phone
    private String targetRole;
    private String summary;
    private String educationFormatted;
    private String skillsFormatted;
    private List<ProjectOutput> projects;
    private List<ExperienceOutput> experience;
    private List<String> achievements;

    @Data
    @AllArgsConstructor
    public static class ProjectOutput {
        private String name;
        private List<String> bullets;
    }

    @Data
    @AllArgsConstructor
    public static class ExperienceOutput {
        private String role;
        private String company;
        private String duration;
        private List<String> bullets;
    }
}