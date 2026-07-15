package com.healthCoach.health.controller;

import com.healthCoach.health.dto.NutritionAnalysis;
import com.healthCoach.health.dto.StructuredRecipe;
import com.healthCoach.health.service.NutritionService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/v1")
@CrossOrigin(origins = "*")
public class NutritionController {

    private final NutritionService nutritionService;

    public NutritionController(NutritionService nutritionService) {
        this.nutritionService = nutritionService;
    }

    /**
     * Parse food items from a textual description string
     */
    @PostMapping("/nutrition")
    public ResponseEntity<NutritionAnalysis> getNutritionFromText(@RequestBody String foodDescription) {
        NutritionAnalysis analysis = nutritionService.analyzeTextNutrition(foodDescription);
        return ResponseEntity.ok(analysis);
    }

    /**
     * Upload an image file along with text notes to run multimodal visual calculations
     */
    @PostMapping(value = "/imagetextnutrition", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<NutritionAnalysis> getNutritionFromImage(
            @RequestPart("image") MultipartFile image,
            @RequestPart(value = "notes", required = false) String userNotes) {

        NutritionAnalysis analysis = nutritionService.analyzeImageNutrition(image, userNotes);
        return ResponseEntity.ok(analysis);
    }

    /**
     * Generate custom recipes on-demand from flexible user criteria
     */
    @PostMapping("/recipe")
    public ResponseEntity<StructuredRecipe> getStructuredRecipe(@RequestBody String promptRequest) {
        StructuredRecipe recipe = nutritionService.generateRecipe(promptRequest);
        return ResponseEntity.ok(recipe);
    }
}