package com.placementhub.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.placementhub.backend.dto.request.ImprovementRequest;
import com.placementhub.backend.dto.response.ResumeImprovementResponse;
import com.placementhub.backend.entity.Resume;
import com.placementhub.backend.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ResumeImprovementService {

    private final ResumeRepository resumeRepository;
    private final PdfParserService pdfParserService;
    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public ResumeImprovementResponse improveResume(ImprovementRequest request) {
        String email = getCurrentUserEmail();

        Resume resume = resumeRepository.findByIdAndUserEmail(request.getResumeId(), email)
                .orElseThrow(() -> new RuntimeException("Resume not found or does not belong to you"));

        String resumeText = pdfParserService.extractTextFromUrl(resume.getFileUrl());

        String prompt = buildPrompt(resumeText);
        String rawResponse = callGemini(prompt);

        return parseImprovementResponse(rawResponse);
    }

    private String buildPrompt(String resumeText) {
        return """
                You are an expert resume writer. Rewrite the following resume's content to be stronger,
                more specific, and more impactful — use measurable outcomes, strong action verbs, and
                concise phrasing. Keep every rewrite grounded in the SAME real projects, companies, and
                facts already in the resume — do not invent new experience or numbers that aren't
                reasonably implied by the original.

                Resume content:
                ---
                %s
                ---

                Return ONLY valid JSON in exactly this structure, nothing else, no markdown fences:
                {
                  "improvedSummary": "<rewritten 2-3 sentence professional summary>",
                  "projects": [
                    {"projectName": "<name from resume>", "improvedBullets": ["<rewritten bullet 1>", "<rewritten bullet 2>"]}
                  ],
                  "experience": [
                    {"companyOrRole": "<role - company from resume>", "improvedBullets": ["<rewritten bullet 1>", "<rewritten bullet 2>"]}
                  ],
                  "improvedSkillsSection": "<reorganized, cleaned up skills list as a single readable string, grouped logically>"
                }

                Include every project and experience entry found in the original resume, each with its
                own rewritten bullets. Do not skip any.
                """.formatted(resumeText);
    }

    private String callGemini(String prompt) {
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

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
            throw new RuntimeException("Failed to get response from AI: " + e.getMessage());
        }
    }

    private String extractTextFromGeminiResponse(String rawJson) {
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            return root
                    .path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI response: " + e.getMessage());
        }
    }

    private ResumeImprovementResponse parseImprovementResponse(String rawText) {
        try {
            String cleaned = rawText.trim()
                    .replaceAll("```json", "")
                    .replaceAll("```", "")
                    .trim();

            JsonNode root = objectMapper.readTree(cleaned);

            String improvedSummary = root.path("improvedSummary").asText("");

            List<ResumeImprovementResponse.ProjectRewrite> projects = new ArrayList<>();
            for (JsonNode p : root.path("projects")) {
                List<String> bullets = new ArrayList<>();
                p.path("improvedBullets").forEach(b -> bullets.add(b.asText()));
                projects.add(new ResumeImprovementResponse.ProjectRewrite(
                        p.path("projectName").asText(""), bullets
                ));
            }

            List<ResumeImprovementResponse.ExperienceRewrite> experience = new ArrayList<>();
            for (JsonNode e : root.path("experience")) {
                List<String> bullets = new ArrayList<>();
                e.path("improvedBullets").forEach(b -> bullets.add(b.asText()));
                experience.add(new ResumeImprovementResponse.ExperienceRewrite(
                        e.path("companyOrRole").asText(""), bullets
                ));
            }

            String improvedSkills = root.path("improvedSkillsSection").asText("");

            return new ResumeImprovementResponse(improvedSummary, projects, experience, improvedSkills);

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI improvement response: " + e.getMessage());
        }
    }
}