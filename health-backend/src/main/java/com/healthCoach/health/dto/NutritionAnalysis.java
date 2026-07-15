package com.healthCoach.health.dto;

import java.util.List;

public record NutritionAnalysis(
        String foodName,
        double estimatedCalories,
        double proteinGrams,
        double carbsGrams,
        double fatGrams,
        String healthRating, // e.g., "Excellent", "Moderate"
        List<String> keyNutrients,
        String dietaryNotes
) {}