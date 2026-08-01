package com.placementhub.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class AiInterviewService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public AiInterviewService(WebClient webClient) {
        this.webClient = webClient;
    }

    /**
     * Asks Gemini to generate 5 interview questions for a given target role.
     * Returns a plain list of question strings.
     */
    public List<String> generateQuestions(String targetRole, String resumeText, List<String> previousQuestions) {

    String resumeSection = (resumeText != null && !resumeText.isBlank())
            ? """

              Candidate's resume content (use this to ask specific, personalized questions about their real projects, experience, and technologies used):
              ---
              %s
              ---
              """.formatted(resumeText)
            : "";

    String avoidSection = (previousQuestions != null && !previousQuestions.isEmpty())
            ? """

              The candidate has already been asked these questions before. Do NOT repeat any of them,
              and do NOT ask close rephrasings of them. Generate genuinely new questions:
              ---
              %s
              ---
              """.formatted(String.join("\n", previousQuestions))
            : "";

    String prompt = """
            You are an experienced technical interviewer.
            Generate exactly 5 interview questions for a candidate applying for the role: "%s".
            %s
            %s
            Rules:
            - If resume content is provided above, base most questions on the candidate's actual
              projects, experience, and listed technologies rather than generic role questions.
            - Mix of technical and behavioral questions relevant to this role.
            - Keep each question concise (1-2 sentences).
            - Return ONLY a valid JSON array of 5 strings, nothing else.
            - Do not include numbering, markdown, or any extra text.

            Example format:
            ["Question 1 text", "Question 2 text", "Question 3 text", "Question 4 text", "Question 5 text"]
            """.formatted(targetRole, resumeSection, avoidSection);

    String rawResponse = callGemini(prompt);
    return parseQuestionArray(rawResponse);
}

    /**
     * Asks Gemini to evaluate a candidate's answer and give constructive feedback.
     */
    public String generateFeedback(String targetRole, String questionText, String answerText) {
        String prompt = """
                You are an experienced technical interviewer evaluating a candidate for the role: "%s".

                Question asked: "%s"
                Candidate's answer: "%s"

                Give constructive, specific feedback on this answer in 3-5 sentences.
                Mention what was good, what could be improved, and one concrete suggestion.
                Be encouraging but honest. Return ONLY the feedback text, no markdown, no headers.
                """.formatted(targetRole, questionText, answerText);

        return callGemini(prompt).trim();
    }

    /**
     * Makes the actual HTTP call to Gemini's generateContent endpoint.
     */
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
        throw new RuntimeException("Failed to get response from Gemini: " + e.getMessage());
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
            throw new RuntimeException("Failed to parse Gemini response: " + e.getMessage());
        }
    }

    /**
     * Parses the JSON array of questions Gemini returns.
     * Falls back to a simple split if Gemini doesn't return perfectly clean JSON.
     */
    private List<String> parseQuestionArray(String text) {
        List<String> questions = new ArrayList<>();

        String cleaned = text.trim();
        // Remove markdown code fences if Gemini adds them despite instructions
        cleaned = cleaned.replaceAll("```json", "").replaceAll("```", "").trim();

        try {
            JsonNode array = objectMapper.readTree(cleaned);
            if (array.isArray()) {
                for (JsonNode node : array) {
                    questions.add(node.asText());
                }
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse questions from AI response: " + e.getMessage());
        }

        if (questions.isEmpty()) {
            throw new RuntimeException("AI did not return any valid questions");
        }

        return questions;
    }
}