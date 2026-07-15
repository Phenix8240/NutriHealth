package com.healthCoach.health.dto;

import java.util.List;

public record StructuredRecipe(
        String title,
        int readyInMinutes,
        int servings,
        double caloriesPerServing,
        List<String> ingredients,
        List<String> instructions,
        List<String> dietaryLabels // e.g., ["Gluten-Free", "High-Protein"]
) {}