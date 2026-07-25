package com.placementhub.backend.service;

import jakarta.annotation.PostConstruct;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class SkillsDictionaryService {

    private List<String> skills = new ArrayList<>();

    @PostConstruct
    public void loadSkills() {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(new ClassPathResource("skills-list.txt").getInputStream(), StandardCharsets.UTF_8))) {

            String line;
            while ((line = reader.readLine()) != null) {
                String trimmed = line.trim().toLowerCase();
                if (!trimmed.isEmpty()) {
                    skills.add(trimmed);
                }
            }

            // Longest phrases first, so "rest api" is matched before "api" alone
            skills.sort(Comparator.comparingInt(String::length).reversed());

        } catch (IOException e) {
            throw new RuntimeException("Failed to load skills dictionary: " + e.getMessage());
        }
    }

    public List<String> getSkills() {
        return skills;
    }
}