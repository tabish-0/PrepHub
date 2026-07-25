package com.placementhub.backend.service;

import com.placementhub.backend.dto.response.AtsScoreResponse;
import com.placementhub.backend.util.SkillMatcher;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AtsAnalyzerService {

    private final SkillsDictionaryService skillsDictionaryService;

    public AtsScoreResponse analyze(String resumeText, String jobDescriptionText) {

        List<String> dictionary = skillsDictionaryService.getSkills();

        Set<String> resumeSkills = SkillMatcher.findSkillsInText(resumeText, dictionary);
        Set<String> jdSkills = SkillMatcher.findSkillsInText(jobDescriptionText, dictionary);

        if (jdSkills.isEmpty()) {
            throw new RuntimeException("No recognizable skills found in the job description");
        }

        Set<String> matchedSkills = new HashSet<>(jdSkills);
        matchedSkills.retainAll(resumeSkills);

        Set<String> missingSkills = new HashSet<>(jdSkills);
        missingSkills.removeAll(resumeSkills);

        double matchPercentage = ((double) matchedSkills.size() / jdSkills.size()) * 100;
        matchPercentage = Math.round(matchPercentage * 100.0) / 100.0;

        List<String> matchedList = matchedSkills.stream().sorted().collect(Collectors.toList());
        List<String> missingList = missingSkills.stream().sorted().collect(Collectors.toList());

        return new AtsScoreResponse(matchPercentage, matchedList, missingList);
    }
}   