package com.healthCoach.health.controller;

import com.healthCoach.health.config.MlServiceClient;
import com.healthCoach.health.dto.FitnessRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/fitness")
@CrossOrigin(origins = "*")
public class FitnessController {

    private final MlServiceClient mlServiceClient;

    public FitnessController(MlServiceClient mlServiceClient) {
        this.mlServiceClient = mlServiceClient;
    }

    /**
     * Generate a weekly fitness plan by proxying to the Python ML service's
     * /predict-fitness endpoint.
     */
    @PostMapping("/predict")
    public ResponseEntity<?> predictFitness(@RequestBody FitnessRequest request) {
        try {
            Map result = mlServiceClient.getFitnessPlan(request).block();
            return new ResponseEntity<>(result, HttpStatus.OK);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body("Failed to generate fitness plan: " + e.getMessage());
        }
    }
}