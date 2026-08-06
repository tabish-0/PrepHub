package com.placementhub.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class ResumeBuilderRequest {

    @NotBlank(message = "Target role is required")
    private String targetRole;

    @NotBlank(message = "Full name is required")
    private String fullName;

    private String email;
    private String phone;

    @NotBlank(message = "Education is required")
    private String education; // free text: degree, institution, years

    @NotBlank(message = "Skills are required")
    private String skills; // comma-separated

    private List<ProjectInput> projects;
    private List<ExperienceInput> experience;

    private String achievements; // free text, one per line

    @Data
    public static class ProjectInput {
        private String name;
        private String description; // what it does, tech used, your role
    }

    @Data
    public static class ExperienceInput {
        private String role;
        private String company;
        private String duration;
        private String description;
    }
}