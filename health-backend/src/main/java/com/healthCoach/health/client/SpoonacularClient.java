package com.healthCoach.health.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;

@Component
public class SpoonacularClient {

    private static final Logger log = LoggerFactory.getLogger(SpoonacularClient.class);
    private static final String PLACEHOLDER_IMAGE =
            "https://spoonacular.com/recipeImages/placeholder.jpg";
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final RestClient restClient;
    private final String apiKey;

    public SpoonacularClient(RestClient.Builder builder,
                             @Value("${spoonacular.api.key:}") String apiKey) {
        this.apiKey = apiKey;
        this.restClient = builder
                .baseUrl("https://api.spoonacular.com")
                .build();
    }

    /**
     * Searches Spoonacular for recipes matching a meal description.
     * Never throws — returns an empty list on missing key, API failure,
     * rate limiting, or parse errors, so a Spoonacular outage never
     * breaks meal plan generation.
     */
    public List<RecipeSuggestion> searchRecipes(String query, String diet, String intolerances, int number) {

        if (apiKey == null || apiKey.isBlank()) {
            log.warn("Spoonacular API key not configured — skipping recipe lookup for '{}'", query);
            return List.of();
        }

        try {
            String rawJson = restClient.get()
                    .uri(uriBuilder -> {
                        uriBuilder.path("/recipes/complexSearch")
                                .queryParam("query", query)
                                .queryParam("number", number)
                                .queryParam("apiKey", apiKey)
                                .queryParam("addRecipeInformation", true)
                                .queryParam("addRecipeNutrition", true)
                                .queryParam("sort", "popularity");
                        if (diet != null && !diet.isBlank()) {
                            uriBuilder.queryParam("diet", diet);
                        }
                        if (intolerances != null && !intolerances.isBlank()) {
                            uriBuilder.queryParam("intolerances", intolerances);
                        }
                        return uriBuilder.build();
                    })
                    .retrieve()
                    .body(String.class);

            return parseResults(rawJson);

        } catch (Exception e) {
            log.warn("Spoonacular lookup failed for query '{}': {}", query, e.getMessage());
            return List.of();
        }
    }

    /**
     * Calories live under nutrition.nutrients[] as a named entry, not as a
     * flat field, so we parse the tree manually rather than relying on a
     * direct record mapping.
     */
    private List<RecipeSuggestion> parseResults(String json) {
        List<RecipeSuggestion> list = new ArrayList<>();
        try {
            JsonNode root = MAPPER.readTree(json);
            JsonNode results = root.path("results");

            for (JsonNode node : results) {
                Double calories = null;
                for (JsonNode nutrient : node.path("nutrition").path("nutrients")) {
                    if ("Calories".equalsIgnoreCase(nutrient.path("name").asText())) {
                        calories = nutrient.path("amount").asDouble();
                        break;
                    }
                }

                String image = node.path("image").asText(null);
                if (image == null || image.isBlank()) {
                    image = PLACEHOLDER_IMAGE;
                }

                list.add(new RecipeSuggestion(
                        node.path("id").asLong(),
                        node.path("title").asText(null),
                        image,
                        node.path("sourceUrl").asText(null),
                        node.hasNonNull("readyInMinutes") ? node.path("readyInMinutes").asInt() : null,
                        calories
                ));
            }
        } catch (Exception e) {
            log.warn("Failed to parse Spoonacular response: {}", e.getMessage());
        }
        return list;
    }

    public record RecipeSuggestion(
            long id,
            String title,
            String image,
            String sourceUrl,
            Integer readyInMinutes,
            Double calories
    ) {}
}