package com.healthCoach.health.service;

import com.healthCoach.health.dto.MealPlanResult;
import com.healthCoach.health.entity.MealPlan;

import java.util.List;

public interface MealService {

    MealPlanResult generateMealPlan(Long healthProfileId);

    MealPlan getMealPlan(Long healthProfileId);

    List<MealPlan> getAllMealPlans();

    MealPlanResult regenerateMealPlan(Long healthProfileId);

    void deleteMealPlan(Long healthProfileId);
}