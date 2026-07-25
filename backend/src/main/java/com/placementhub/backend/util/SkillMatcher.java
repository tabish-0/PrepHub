package com.placementhub.backend.util;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class SkillMatcher {

    /**
     * Normalizes text: lowercase, collapse whitespace, keep characters
     * relevant to tech terms (letters, digits, +, #, ., /, -, spaces).
     */
    public static String normalize(String text) {
        if (text == null) return "";
        String lower = text.toLowerCase();
        String cleaned = lower.replaceAll("[^a-z0-9+#./\\-\\s]", " ");
        return cleaned.replaceAll("\\s+", " ").trim();
    }

    /**
     * Finds which skills from the dictionary actually appear in the given text,
     * using word-boundary matching so "java" doesn't match inside "javascript".
     */
    public static Set<String> findSkillsInText(String text, List<String> skillDictionary) {
        String normalizedText = normalize(text);
        Set<String> found = new LinkedHashSet<>();

        for (String skill : skillDictionary) {
            String normalizedSkill = normalize(skill);
            if (normalizedSkill.isEmpty()) continue;

            String escapedSkill = Pattern.quote(normalizedSkill);
            // \b word boundary works fine here since we've normalized to a safe charset
            Pattern pattern = Pattern.compile("(?<![a-z0-9])" + escapedSkill + "(?![a-z0-9])");
            Matcher matcher = pattern.matcher(normalizedText);

            if (matcher.find()) {
                found.add(normalizedSkill);
            }
        }

        return found;
    }
}