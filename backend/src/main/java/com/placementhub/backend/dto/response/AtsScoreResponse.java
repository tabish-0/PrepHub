package com.placementhub.backend.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.List;

@Data
@AllArgsConstructor
public class AtsScoreResponse {
    private double matchPercentage;
    private List<String> matchedKeywords;
    private List<String> missingKeywords;
}