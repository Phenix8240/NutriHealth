package com.healthCoach.health.dto;

import com.healthCoach.health.client.SpoonacularClient.RecipeSuggestion;
import com.healthCoach.health.entity.MealPlan;

import java.util.List;
import java.util.Map;

public record MealPlanResult(
        MealPlan mealPlan,
        Map<String, List<RecipeSuggestion>> recipeSuggestions
) {}