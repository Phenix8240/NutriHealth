package com.healthCoach.health.controller;

import com.healthCoach.health.dto.MealPlanResult;
import com.healthCoach.health.entity.MealPlan;
import com.healthCoach.health.service.MealService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meal-plan")
@CrossOrigin(origins = "*")
public class MealController {

    private final MealService mealService;

    public MealController(MealService mealService) {
        this.mealService = mealService;
    }

    /**
     * Generate Meal Plan using Gemini + enrich with Spoonacular recipes
     */
    @PostMapping("/generate/{healthProfileId}")
    public ResponseEntity<?> generateMealPlan(@PathVariable Long healthProfileId) {
        try {
            MealPlanResult result = mealService.generateMealPlan(healthProfileId);
            return new ResponseEntity<>(result, HttpStatus.CREATED);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
    /**
     * Get Meal Plan (no recipe suggestions — those are only produced at
     * generate/regenerate time; adjust if you persist them)
     */
    @GetMapping("/{healthProfileId}")
    public ResponseEntity<MealPlan> getMealPlan(
            @PathVariable Long healthProfileId) {

        try {
            return ResponseEntity.ok(mealService.getMealPlan(healthProfileId));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    /**
     * Get All Meal Plans
     */
    @GetMapping
    public ResponseEntity<List<MealPlan>> getAllMealPlans() {
        return ResponseEntity.ok(mealService.getAllMealPlans());
    }

    /**
     * Regenerate Meal Plan
     */
    @PutMapping("/regenerate/{healthProfileId}")
    public ResponseEntity<MealPlanResult> regenerateMealPlan(
            @PathVariable Long healthProfileId) {

        MealPlanResult result = mealService.regenerateMealPlan(healthProfileId);
        return ResponseEntity.ok(result);
    }

    /**
     * Delete Meal Plan
     */
    @DeleteMapping("/{healthProfileId}")
    public ResponseEntity<String> deleteMealPlan(
            @PathVariable Long healthProfileId) {

        try {
            mealService.deleteMealPlan(healthProfileId);
            return ResponseEntity.ok("Meal Plan Deleted Successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
}