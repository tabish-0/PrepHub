package com.placementhub.backend.util;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

public class KeywordExtractor {

    private static final Set<String> STOPWORDS = new HashSet<>(Arrays.asList(
            // grammar stopwords
            "a", "an", "the", "and", "or", "but", "is", "are", "was", "were",
            "be", "been", "being", "have", "has", "had", "do", "does", "did",
            "will", "would", "shall", "should", "may", "might", "must", "can",
            "could", "of", "in", "on", "at", "to", "for", "with", "by", "from",
            "as", "into", "about", "than", "then", "so", "if", "we", "you",
            "your", "our", "their", "his", "her", "its", "it", "this", "that",
            "these", "those", "i", "he", "she", "they", "them", "us", "not",
            "no", "yes", "also", "such", "each", "any", "all", "some", "more",
            "most", "other", "which", "who", "whom", "what", "when", "where",
            "why", "how", "there", "here", "up", "down", "out", "over", "under",
            "again", "further", "once", "only", "own", "same", "too", "very",
            "just", "etc", "per", "via", "including",

            // job-posting meta words (not actual skills)
            "job", "role", "roles", "team", "work", "working", "years", "year",
            "time", "times", "type", "use", "using", "used", "state", "states",
            "key", "keyword", "keywords", "resume", "resumes", "candidate",
            "candidates", "requirement", "requirements", "responsibility",
            "responsibilities", "skill", "skills", "experience", "experiences",
            "seeking", "seekers", "recruiter", "recruiters", "location",
            "about", "bonus", "point", "points", "strong", "based", "build",
            "building", "create", "creating", "deliver", "delivering",
            "manage", "managing", "management", "maintain", "maintaining",
            "featuring", "context", "large", "smooth", "custom", "personal",
            "site", "end", "full", "gap", "score", "scoring", "checking",
            "compatibility", "material", "meters", "structured", "structure",
            "suggestion", "response", "processing", "storage", "platform",
            "toolkit", "user", "users", "costs", "cost", "expertise",
            "evaluate", "evaluation", "extract", "integrate", "integration",
            "implement", "implementation", "optimize", "optimization",
            "hybrid", "remote", "onsite", "background"
    ));

    public static Set<String> extractKeywords(String text) {
        if (text == null || text.isBlank()) {
            return new HashSet<>();
        }

        String cleaned = text
                .toLowerCase()
                .replaceAll("[^a-zA-Z0-9+#.\\s]", " ");

        String[] tokens = cleaned.split("\\s+");

        return Arrays.stream(tokens)
                .map(KeywordExtractor::stripEdgePunctuation)
                .filter(word -> !word.isEmpty())
                .filter(word -> word.length() > 2)
                .filter(word -> !STOPWORDS.contains(word))
                .filter(word -> !word.matches("\\d+"))
                .map(KeywordExtractor::normalizePlural)
                .collect(Collectors.toSet());
    }

    /**
     * Removes leading/trailing dots that aren't part of a real token
     * (e.g. "feedback." -> "feedback"), but keeps internal dots
     * for things like "node.js".
     */
    private static String stripEdgePunctuation(String word) {
        word = word.trim();
        // strip trailing dot(s) unless it's something like "node.js" (dot followed by letters)
        while (word.endsWith(".")) {
            word = word.substring(0, word.length() - 1);
        }
        while (word.startsWith(".")) {
            word = word.substring(1);
        }
        return word;
    }

    /**
     * Very lightweight plural normalizer so "database"/"databases",
     * "framework"/"frameworks" etc. are treated as the same keyword.
     * Skips short words and words ending in common non-plural "s" patterns.
     */
    private static String normalizePlural(String word) {
        if (word.length() > 4 && word.endsWith("ies")) {
            return word.substring(0, word.length() - 3) + "y";
        }
        if (word.length() > 4 && word.endsWith("es")
                && !word.endsWith("ses") && !word.endsWith("xes")) {
            return word.substring(0, word.length() - 2);
        }
        if (word.length() > 4 && word.endsWith("s") && !word.endsWith("ss")) {
            return word.substring(0, word.length() - 1);
        }
        return word;
    }
}