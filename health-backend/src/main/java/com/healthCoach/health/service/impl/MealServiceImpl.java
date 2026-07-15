package com.healthCoach.health.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthCoach.health.client.SpoonacularClient;
import com.healthCoach.health.client.SpoonacularClient.RecipeSuggestion;
import com.healthCoach.health.dto.MealPlanResult;
import com.healthCoach.health.entity.HealthProfile;
import com.healthCoach.health.entity.MealPlan;
import com.healthCoach.health.repository.HealthProfileRepository;
import com.healthCoach.health.repository.MealRepository;
import com.healthCoach.health.service.MealService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MealServiceImpl implements MealService {

    private static final Logger log = LoggerFactory.getLogger(MealServiceImpl.class);

    private static final Set<String> SUPPORTED_DIETS = Set.of(
            "gluten free", "ketogenic", "vegetarian", "lacto-vegetarian",
            "ovo-vegetarian", "vegan", "pescetarian", "paleo", "primal", "whole30"
    );

    private static final Set<String> SUPPORTED_INTOLERANCES = Set.of(
            "dairy", "egg", "gluten", "grain", "peanut", "seafood",
            "sesame", "shellfish", "soy", "sulfite", "tree nut", "wheat"
    );

    private final MealRepository mealRepository;
    private final HealthProfileRepository healthProfileRepository;
    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;
    private final SpoonacularClient spoonacularClient;

    public MealServiceImpl(
            MealRepository mealRepository,
            HealthProfileRepository healthProfileRepository,
            ChatClient.Builder builder,
            ObjectMapper objectMapper,
            SpoonacularClient spoonacularClient) {

        this.mealRepository = mealRepository;
        this.healthProfileRepository = healthProfileRepository;
        this.chatClient = builder.build();
        this.objectMapper = objectMapper;
        this.spoonacularClient = spoonacularClient;
    }

    @Override
    public MealPlanResult generateMealPlan(Long healthProfileId) {

        HealthProfile profile = healthProfileRepository
                .findById(healthProfileId)
                .orElseThrow(() -> new RuntimeException("Health Profile Not Found"));

        // Guard: don't allow a second insert for the same profile.
        if (mealRepository.findByHealthProfile_Id(healthProfileId).isPresent()) {
            throw new IllegalStateException(
                    "A meal plan already exists for Health Profile ID : " + healthProfileId
                            + ". Use the regenerate endpoint instead.");
        }

        String prompt = buildPrompt(profile);

        String aiResponse = chatClient.prompt()
                .user(prompt)
                .call()
                .content();

        log.debug("Gemini raw response: {}", aiResponse);

        MealPlan mealPlan;
        try {
            String cleaned = cleanJson(aiResponse);
            mealPlan = objectMapper.readValue(cleaned, MealPlan.class);
        } catch (Exception e) {
            // Only JSON parsing failures land here now.
            throw new RuntimeException(
                    "Failed to parse Gemini JSON Response.\n\nResponse:\n" + aiResponse, e);
        }

        mealPlan.setHealthProfile(profile);
        mealPlan = mealRepository.save(mealPlan); // DB errors surface with their real cause now

        Map<String, List<RecipeSuggestion>> suggestions = enrichWithRecipes(mealPlan, profile);

        return new MealPlanResult(mealPlan, suggestions);
    }

    /**
     * Some models occasionally wrap JSON in markdown fences despite instructions
     * not to. Strip that defensively rather than trusting the prompt alone.
     */
    private String cleanJson(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            trimmed = trimmed.replaceAll("(?s)^```json\\s*", "")
                    .replaceAll("(?s)^```\\s*", "")
                    .replaceAll("(?s)```\\s*$", "");
        }
        return trimmed.trim();
    }

    /**
     * Looks up real recipes on Spoonacular for each meal slot so the user
     * gets actual recipes/images, not just AI-generated text.
     */
    private Map<String, List<RecipeSuggestion>> enrichWithRecipes(MealPlan mealPlan, HealthProfile profile) {

        String diet = mapDiet(profile.getDietPreference());
        String intolerances = mapIntolerances(profile.getAllergies());

        Map<String, String> mealsBySlot = new LinkedHashMap<>();
        mealsBySlot.put("breakfast", mealPlan.getBreakfast());
        mealsBySlot.put("lunch", mealPlan.getLunch());
        mealsBySlot.put("dinner", mealPlan.getDinner());
        mealsBySlot.put("snacks", mealPlan.getSnacks());

        Map<String, List<RecipeSuggestion>> results = new LinkedHashMap<>();

        mealsBySlot.forEach((slot, description) -> {
            if (description == null || description.isBlank()) {
                results.put(slot, List.of());
                return;
            }
            String query = shortenForSearch(description);
            results.put(slot, spoonacularClient.searchRecipes(query, diet, intolerances, 3));
        });

        return results;
    }

    /**
     * Spoonacular's complexSearch works best with short keyword queries,
     * not full sentences, so trim the AI's free-text description down.
     */
    private String shortenForSearch(String description) {
        String[] words = description.split("\\s+");
        int limit = Math.min(6, words.length);
        return String.join(" ", List.of(words).subList(0, limit));
    }

    private String mapDiet(String dietPreference) {
        if (dietPreference == null) return null;
        String normalized = dietPreference.trim().toLowerCase();
        return SUPPORTED_DIETS.contains(normalized) ? normalized : null;
    }

    private String mapIntolerances(String allergies) {
        if (allergies == null || allergies.isBlank()) return null;
        return java.util.Arrays.stream(allergies.split(","))
                .map(String::trim)
                .map(String::toLowerCase)
                .filter(SUPPORTED_INTOLERANCES::contains)
                .collect(Collectors.joining(","));
    }

    private String buildPrompt(HealthProfile profile) {
        return """
You are an expert AI Nutritionist and Dietitian.

Based on the following user health profile,
generate a healthy ONE DAY meal plan.

User Details

Height : %.1f cm
Weight : %.1f kg
BMI : %.2f
BMR : %.2f kcal/day
TDEE : %.2f kcal/day

Goal : %s

Activity Level : %s

Diet Preference : %s

Allergies : %s

Medical Conditions : %s

Rules

1. Meal must match the user's goal.
2. Total calories should be close to TDEE.
3. Include breakfast.
4. Include lunch.
5. Include dinner.
6. Include healthy snacks.
7. Give one nutrition suggestion.

Return ONLY valid JSON.

{
  "breakfast":"...",
  "lunch":"...",
  "dinner":"...",
  "snacks":"...",
  "totalCalories":2200,
  "aiSuggestion":"..."
}

Do NOT return markdown.
Do NOT use ```json.
Do NOT explain anything.
Return ONLY JSON.
"""
                .formatted(
                        profile.getHeight(),
                        profile.getWeight(),
                        profile.getBmi(),
                        profile.getBmr(),
                        profile.getTdee(),
                        profile.getGoal(),
                        profile.getActivityLevel(),
                        profile.getDietPreference(),
                        profile.getAllergies(),
                        profile.getMedicalConditions()
                );
    }

    @Override
    public MealPlan getMealPlan(Long healthProfileId) {
        return mealRepository.findByHealthProfile_Id(healthProfileId)
                .orElseThrow(() -> new RuntimeException(
                        "Meal Plan not found for Health Profile ID : " + healthProfileId));
    }

    @Override
    public List<MealPlan> getAllMealPlans() {
        return mealRepository.findAll();
    }

    @Override
    public MealPlanResult regenerateMealPlan(Long healthProfileId) {
        mealRepository.findByHealthProfile_Id(healthProfileId)
                .ifPresent(mealRepository::delete);
        return generateMealPlan(healthProfileId);
    }

    @Override
    public void deleteMealPlan(Long healthProfileId) {
        MealPlan mealPlan = mealRepository
                .findByHealthProfile_Id(healthProfileId)
                .orElseThrow(() -> new RuntimeException(
                        "Meal Plan not found for Health Profile ID : " + healthProfileId));
        mealRepository.delete(mealPlan);
    }
}