package com.healthCoach.health.service.impl;


import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthCoach.health.dto.NutritionAnalysis;
import com.healthCoach.health.dto.StructuredRecipe;
import com.healthCoach.health.service.NutritionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.content.Media;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.util.MimeTypeUtils;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class NutritionServiceImpl implements NutritionService {

    private static final Logger log = LoggerFactory.getLogger(NutritionServiceImpl.class);
    private final ChatClient chatClient;
    private final ObjectMapper objectMapper;

    public NutritionServiceImpl(ChatClient.Builder builder, ObjectMapper objectMapper) {
        this.chatClient = builder.build();
        this.objectMapper = objectMapper;
    }

    @Override
    public NutritionAnalysis analyzeTextNutrition(String foodDescription) {
        String systemPrompt = """
            You are an expert dietician. Analyze the text description of the food item provided.
            Provide an accurate estimation of its nutritional breakdown.
            Return ONLY valid JSON matching this schema:
            {
              "foodName": "string",
              "estimatedCalories": 0.0,
              "proteinGrams": 0.0,
              "carbsGrams": 0.0,
              "fatGrams": 0.0,
              "healthRating": "string",
              "keyNutrients": ["string"],
              "dietaryNotes": "string"
            }
            Do NOT return markdown blocks. Return raw JSON.
            """;

        String response = chatClient.prompt()
                .system(systemPrompt)
                .user("Analyze this food text: " + foodDescription)
                .call()
                .content();

        return parseJson(response, NutritionAnalysis.class);
    }

    @Override
    public NutritionAnalysis analyzeImageNutrition(MultipartFile image, String userNotes) {
        if (image.isEmpty()) {
            throw new IllegalArgumentException("Uploaded image cannot be empty.");
        }

        String systemPrompt = """
        You are a computer-vision powered nutritional AI. 
        Analyze the provided image of food. Use the additional user notes if provided to help confirm portions or ingredients.
        Estimate the overall macro and micro nutritional contents accurately.
        Return ONLY valid JSON matching this exact structure:
        {
          "foodName": "Identified Food Title",
          "estimatedCalories": 0.0,
          "proteinGrams": 0.0,
          "carbsGrams": 0.0,
          "fatGrams": 0.0,
          "healthRating": "Good/Moderate/Poor",
          "keyNutrients": ["Vitamin C", "Fiber"],
          "dietaryNotes": "Explanation of portion size"
        }
        Return raw JSON. No markdown backticks.
        """;

        try {
            // Convert MultipartFile to a Spring Resource container
            ByteArrayResource imageResource = new ByteArrayResource(image.getBytes());

            // Grab content type string defensively
            String contentType = image.getContentType() != null ? image.getContentType() : MimeTypeUtils.IMAGE_JPEG_VALUE;

            // Build the correct Media reference object safely
            Media mediaData = new Media(MimeTypeUtils.parseMimeType(contentType), imageResource);

            // Supply the media payload object directly to the UserMessage argument array
            UserMessage userMessage = new UserMessage(
                    "Analyze the food in this image. Additional context notes: " + (userNotes != null ? userNotes : "None")
            );

            String response = chatClient.prompt(new Prompt(List.of(userMessage)))
                    .system(systemPrompt)
                    .call()
                    .content();

            return parseJson(response, NutritionAnalysis.class);

        } catch (Exception e) {
            log.error("Failed to process multimodal image analysis request", e);
            throw new RuntimeException("Error processing food image analysis: " + e.getMessage(), e);
        }
    }

    @Override
    public StructuredRecipe generateRecipe(String promptRequest) {
        String systemPrompt = """
            You are an elite culinary chef. Generate a clean, healthy, structured recipe based on the user's constraints.
            Return ONLY valid JSON matching this schema:
            {
              "title": "Recipe Title",
              "readyInMinutes": 30,
              "servings": 2,
              "caloriesPerServing": 450.0,
              "ingredients": ["1 unit item"],
              "instructions": ["Step 1 description"],
              "dietaryLabels": ["Vegan", "Low-Carb"]
            }
            Return raw JSON. No markdown backticks.
            """;

        String response = chatClient.prompt()
                .system(systemPrompt)
                .user("Generate a recipe matching: " + promptRequest)
                .call()
                .content();

        return parseJson(response, StructuredRecipe.class);
    }

    // Defensive parsing helper similar to your cleanJson implementation
    private <T> T parseJson(String rawResponse, Class<T> targetClass) {
        log.debug("Raw AI response received: {}", rawResponse);
        String trimmed = rawResponse.trim();
        if (trimmed.startsWith("```")) {
            trimmed = trimmed.replaceAll("(?s)^```json\\s*", "")
                    .replaceAll("(?s)^```\\s*", "")
                    .replaceAll("(?s)```\\s*$", "");
        }
        try {
            return objectMapper.readValue(trimmed.trim(), targetClass);
        } catch (Exception e) {
            throw new RuntimeException("Failed parsing structured AI data into target class: " + targetClass.getSimpleName(), e);
        }
    }
}