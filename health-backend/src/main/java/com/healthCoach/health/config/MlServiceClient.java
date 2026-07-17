package com.healthCoach.health.config;

import com.healthCoach.health.dto.DietRequest;
import com.healthCoach.health.dto.FitnessRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Component
public class MlServiceClient {

    private final WebClient webClient;

    public MlServiceClient(WebClient mlServiceWebClient) {
        this.webClient = mlServiceWebClient;
    }

    public Mono<Map> getDietPlan(DietRequest request) {
        return webClient.post()
                .uri("/predict-diet")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(Map.class);
    }

    public Mono<Map> getFitnessPlan(FitnessRequest request) {
        return webClient.post()
                .uri("/predict-fitness")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(Map.class);
    }
}