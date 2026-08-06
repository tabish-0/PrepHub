package com.placementhub.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.placementhub.backend.dto.request.ResumeBuilderRequest;
import com.placementhub.backend.dto.response.ResumeBuilderResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResumeBuilderService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public ResumeBuilderResponse generateResume(ResumeBuilderRequest request) {
        String prompt = buildPrompt(request);
        String rawResponse = callGemini(prompt);
        ResumeBuilderResponse response = parseResponse(rawResponse, request);
        return response;
    }

    private String buildPrompt(ResumeBuilderRequest request) {
        String projectsBlock = request.getProjects() == null ? "" : request.getProjects().stream()
                .map(p -> "- " + p.getName() + ": " + p.getDescription())
                .collect(Collectors.joining("\n"));

        String experienceBlock = request.getExperience() == null ? "" : request.getExperience().stream()
                .map(e -> "- " + e.getRole() + " at " + e.getCompany() + " (" + e.getDuration() + "): " + e.getDescription())
                .collect(Collectors.joining("\n"));

        return """
                You are an expert resume writer. Write a complete, polished, professional resume
                for a candidate targeting the role: "%s".

                Raw information provided by the candidate:

                Education: %s

                Skills: %s

                Projects:
                %s

                Experience:
                %s

                Achievements: %s

                Using ONLY the facts given above (do not invent new companies, numbers, or claims),
                write a strong, well-organized resume. Expand each project and experience entry into
                2-3 concise, impactful bullet points using strong action verbs and measurable outcomes
                where reasonably implied. Organize the skills into a clean single line grouped logically.
                Write a compelling 2-3 sentence professional summary tailored to the target role.

                Return ONLY valid JSON in exactly this structure, nothing else, no markdown fences:
                {
                  "summary": "<professional summary>",
                  "educationFormatted": "<cleaned up education, one line per entry, separated by \\n>",
                  "skillsFormatted": "<organized skills as a single readable string>",
                  "projects": [
                    {"name": "<project name>", "bullets": ["<bullet 1>", "<bullet 2>"]}
                  ],
                  "experience": [
                    {"role": "<role>", "company": "<company>", "duration": "<duration>", "bullets": ["<bullet 1>", "<bullet 2>"]}
                  ],
                  "achievements": ["<achievement 1>", "<achievement 2>"]
                }

                Include every project and experience entry given, in the same order. If achievements
                text has multiple lines, split them into separate array items.
                """.formatted(
                request.getTargetRole(),
                request.getEducation(),
                request.getSkills(),
                projectsBlock,
                experienceBlock,
                request.getAchievements() != null ? request.getAchievements() : ""
        );
    }

    private String callGemini(String prompt) {
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        int maxRetries = 3;
        Exception lastError = null;

        for (int attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                String response = webClient.post()
                        .uri(apiUrl)
                        .header("Content-Type", "application/json")
                        .header("x-goog-api-key", apiKey)
                        .bodyValue(requestBody)
                        .retrieve()
                        .bodyToMono(String.class)
                        .block();

                return extractTextFromGeminiResponse(response);

            } catch (Exception e) {
                lastError = e;
                if (e.getMessage() != null && e.getMessage().contains("503") && attempt < maxRetries) {
                    try {
                        Thread.sleep(1500L * attempt);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                    }
                    continue;
                }
                break;
            }
        }

        throw new RuntimeException("Failed to get response from AI: " + lastError.getMessage());
    }

    private String extractTextFromGeminiResponse(String rawJson) {
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            return root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI response: " + e.getMessage());
        }
    }

    private ResumeBuilderResponse parseResponse(String rawText, ResumeBuilderRequest request) {
        try {
            String cleaned = rawText.trim().replaceAll("```json", "").replaceAll("```", "").trim();
            JsonNode root = objectMapper.readTree(cleaned);

            String summary = root.path("summary").asText("");
            String educationFormatted = root.path("educationFormatted").asText("");
            String skillsFormatted = root.path("skillsFormatted").asText("");

            List<ResumeBuilderResponse.ProjectOutput> projects = new ArrayList<>();
            for (JsonNode p : root.path("projects")) {
                List<String> bullets = new ArrayList<>();
                p.path("bullets").forEach(b -> bullets.add(b.asText()));
                projects.add(new ResumeBuilderResponse.ProjectOutput(p.path("name").asText(""), bullets));
            }

            List<ResumeBuilderResponse.ExperienceOutput> experience = new ArrayList<>();
            for (JsonNode e : root.path("experience")) {
                List<String> bullets = new ArrayList<>();
                e.path("bullets").forEach(b -> bullets.add(b.asText()));
                experience.add(new ResumeBuilderResponse.ExperienceOutput(
                        e.path("role").asText(""), e.path("company").asText(""),
                        e.path("duration").asText(""), bullets
                ));
            }

            List<String> achievements = new ArrayList<>();
            root.path("achievements").forEach(a -> achievements.add(a.asText()));

            List<String> contactParts = new ArrayList<>();
            if (request.getEmail() != null && !request.getEmail().isBlank()) {
                contactParts.add(request.getEmail());
            }
            if (request.getPhone() != null && !request.getPhone().isBlank()) {
                contactParts.add(request.getPhone());
            }
            String contactLine = String.join(" | ", contactParts);

            return new ResumeBuilderResponse(
                    request.getFullName(), contactLine, request.getTargetRole(),
                    summary, educationFormatted, skillsFormatted,
                    projects, experience, achievements
            );

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI resume response: " + e.getMessage());
        }
    }
}