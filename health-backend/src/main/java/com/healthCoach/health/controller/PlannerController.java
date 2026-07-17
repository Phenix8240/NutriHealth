package com.healthCoach.health.controller;

import com.healthCoach.health.config.MlServiceClient;
import com.healthCoach.health.dto.DietRequest;
import com.healthCoach.health.dto.FitnessRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173") // your React dev URL; add deployed URL too
public class PlannerController {

    private final MlServiceClient mlServiceClient;

    public PlannerController(MlServiceClient mlServiceClient) {
        this.mlServiceClient = mlServiceClient;
    }

    @PostMapping("/diet-plan")
    public Mono<ResponseEntity<Map>> getDietPlan(@RequestBody DietRequest request) {
        return mlServiceClient.getDietPlan(request)
                .map(ResponseEntity::ok)
                .onErrorResume(e -> Mono.just(
                        ResponseEntity.status(502).body(Map.of(
                                "error", "Could not reach ML service",
                                "details", e.getMessage()
                        ))
                ));
    }

    @PostMapping("/fitness-plan")
    public Mono<ResponseEntity<Map>> getFitnessPlan(@RequestBody FitnessRequest request) {
        return mlServiceClient.getFitnessPlan(request)
                .map(ResponseEntity::ok)
                .onErrorResume(e -> Mono.just(
                        ResponseEntity.status(502).body(Map.of(
                                "error", "Could not reach ML service",
                                "details", e.getMessage()
                        ))
                ));
    }
}