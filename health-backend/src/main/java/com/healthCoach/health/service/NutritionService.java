package com.healthCoach.health.service;

import com.healthCoach.health.dto.NutritionAnalysis;
import com.healthCoach.health.dto.StructuredRecipe;
import org.springframework.web.multipart.MultipartFile;

public interface NutritionService {
    // /v1/nutrition
    NutritionAnalysis analyzeTextNutrition(String foodDescription);

    // /v1/imagetextnutrition
    NutritionAnalysis analyzeImageNutrition(MultipartFile image, String userNotes);

    // /v1/recipe
    StructuredRecipe generateRecipe(String promptRequest);
}