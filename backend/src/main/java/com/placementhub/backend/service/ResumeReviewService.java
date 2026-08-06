package com.placementhub.backend.service;
import com.placementhub.backend.entity.ResumeReview;
import com.placementhub.backend.entity.User;
import com.placementhub.backend.repository.ResumeReviewRepository;
import com.placementhub.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.placementhub.backend.dto.request.RubricScoreRequest;
import com.placementhub.backend.dto.response.RubricScoreResponse;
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
public class ResumeReviewService {

    private final ResumeRepository resumeRepository;
    private final PdfParserService pdfParserService;
    private final ResumeReviewRepository resumeReviewRepository;
private final UserRepository userRepository;
    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public RubricScoreResponse reviewResume(RubricScoreRequest request) {
        String email = getCurrentUserEmail();

        Resume resume = resumeRepository.findByIdAndUserEmail(request.getResumeId(), email)
                .orElseThrow(() -> new RuntimeException("Resume not found or does not belong to you"));

        String resumeText = pdfParserService.extractTextFromUrl(resume.getFileUrl());

        String prompt = buildPrompt(resumeText, request.getJobDescription());
        String rawResponse = callGemini(prompt);

        RubricScoreResponse result = parseRubricResponse(rawResponse);

        saveReviewRecord(email, resume, result);

        return result;
    }

    private void saveReviewRecord(String email, Resume resume, RubricScoreResponse result) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ResumeReview review = ResumeReview.builder()
                .user(user)
                .resume(resume)
                .skillsScore(result.getSkills().getScore())
                .projectsScore(result.getProjects().getScore())
                .experienceScore(result.getExperience().getScore())
                .formattingScore(result.getFormatting().getScore())
                .educationScore(result.getEducation().getScore())
                .grammarScore(result.getGrammar().getScore())
                .totalScore(result.getTotalScore())
                .missingSkillsJson(String.join(",", result.getMissingSkills()))
                .build();

        resumeReviewRepository.save(review);
    }

    private String buildPrompt(String resumeText, String jobDescription) {
        String jdSection = (jobDescription != null && !jobDescription.isBlank())
                ? """

                  Also evaluate fit against this specific job description:
                  ---
                  %s
                  ---
                  """.formatted(jobDescription)
                : "";

        return """
                You are an expert resume reviewer and ATS specialist. Evaluate the following resume
                across these exact categories, each with a maximum score:
                - skills (max 40)
                - projects (max 20)
                - experience (max 20)
                - formatting (max 10)
                - education (max 10)
                - grammar (max 10)
                %s
                Resume content:
                ---
                %s
                ---

                Return ONLY valid JSON in exactly this structure, nothing else, no markdown fences:
                {
                  "skills": {"score": <int>, "max": 40, "comment": "<one sentence>"},
                  "projects": {"score": <int>, "max": 20, "comment": "<one sentence>"},
                  "experience": {"score": <int>, "max": 20, "comment": "<one sentence>"},
                  "formatting": {"score": <int>, "max": 10, "comment": "<one sentence>"},
                  "education": {"score": <int>, "max": 10, "comment": "<one sentence>"},
                  "grammar": {"score": <int>, "max": 10, "comment": "<one sentence>"},
                  "missingSkills": ["skill1", "skill2"],
                  "suggestions": ["actionable suggestion 1", "actionable suggestion 2", "actionable suggestion 3"]
                }

                Be honest and specific — reference actual resume content in comments. Missing skills should
                be real, in-demand technologies relevant to the resume's field that aren't mentioned.
                Suggestions should be concrete and actionable (e.g. "Add measurable outcomes to the KaamWala project bullet points"),
                not generic advice.
                """.formatted(jdSection, resumeText);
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

    private RubricScoreResponse parseRubricResponse(String rawText) {
        try {
            String cleaned = rawText.trim()
                    .replaceAll("```json", "")
                    .replaceAll("```", "")
                    .trim();

            JsonNode root = objectMapper.readTree(cleaned);

            RubricScoreResponse.CategoryScore skills = parseCategory(root.path("skills"));
            RubricScoreResponse.CategoryScore projects = parseCategory(root.path("projects"));
            RubricScoreResponse.CategoryScore experience = parseCategory(root.path("experience"));
            RubricScoreResponse.CategoryScore formatting = parseCategory(root.path("formatting"));
            RubricScoreResponse.CategoryScore education = parseCategory(root.path("education"));
            RubricScoreResponse.CategoryScore grammar = parseCategory(root.path("grammar"));

            int total = skills.getScore() + projects.getScore() + experience.getScore()
                    + formatting.getScore() + education.getScore() + grammar.getScore();

            List<String> missingSkills = new ArrayList<>();
            root.path("missingSkills").forEach(n -> missingSkills.add(n.asText()));

            List<String> suggestions = new ArrayList<>();
            root.path("suggestions").forEach(n -> suggestions.add(n.asText()));

            return new RubricScoreResponse(
                    skills, projects, experience, formatting, education, grammar,
                    total, missingSkills, suggestions
            );

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI review response: " + e.getMessage());
        }
    }

    private RubricScoreResponse.CategoryScore parseCategory(JsonNode node) {
        return new RubricScoreResponse.CategoryScore(
                node.path("score").asInt(0),
                node.path("max").asInt(0),
                node.path("comment").asText("")
        );
    }
}