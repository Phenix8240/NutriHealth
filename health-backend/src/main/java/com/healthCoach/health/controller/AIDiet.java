package com.healthCoach.health.controller;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIDiet {

    private final ChatClient chatClient;

    public AIDiet(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @PostMapping("/chat")
    public Map<String, String> chat(@RequestBody Map<String, String> body) {

        String prompt = body.get("prompt");

        String response = chatClient.prompt()
                .user(prompt)
                .call()
                .content();

        return Map.of(
                "prompt", prompt,
                "response", response
        );
    }
}