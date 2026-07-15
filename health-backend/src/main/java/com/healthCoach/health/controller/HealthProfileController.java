package com.healthCoach.health.controller;

import com.healthCoach.health.entity.HealthProfile;
import com.healthCoach.health.service.HealthProfileService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/health-profile")
@CrossOrigin(origins = "*")
public class HealthProfileController {

    private final HealthProfileService healthProfileService;

    public HealthProfileController(HealthProfileService healthProfileService) {
        this.healthProfileService = healthProfileService;
    }

    // Create Health Profile
    @PostMapping
    public ResponseEntity<HealthProfile> createProfile(
            @RequestBody HealthProfile profile) {

        return new ResponseEntity<>(
                healthProfileService.saveProfile(profile),
                HttpStatus.CREATED
        );
    }

    // Get All Profiles
    @GetMapping
    public ResponseEntity<List<HealthProfile>> getAllProfiles() {

        return ResponseEntity.ok(
                healthProfileService.getAllProfiles()
        );
    }

    // Get Profile By ID
    @GetMapping("/{id}")
    public ResponseEntity<HealthProfile> getProfileById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                healthProfileService.getProfileById(id)
        );
    }

    // Get Profile By User ID
    @GetMapping("/user/{userId}")
    public ResponseEntity<HealthProfile> getProfileByUserId(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                healthProfileService.getProfileByUserId(userId)
        );
    }

    // Update Profile
    @PutMapping("/{id}")
    public ResponseEntity<HealthProfile> updateProfile(
            @PathVariable Long id,
            @RequestBody HealthProfile profile) {

        return ResponseEntity.ok(
                healthProfileService.updateProfile(id, profile)
        );
    }

    // Delete Profile
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteProfile(
            @PathVariable Long id) {

        healthProfileService.deleteProfile(id);

        return ResponseEntity.ok("Health Profile Deleted Successfully");
    }

}