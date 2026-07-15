package com.healthCoach.health.controller;

import com.healthCoach.health.entity.HealthLog;
import com.healthCoach.health.service.HealthLogService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/health-log")
@CrossOrigin(origins = "*")
public class HealthLogController {

    private final HealthLogService healthLogService;

    public HealthLogController(HealthLogService healthLogService) {
        this.healthLogService = healthLogService;
    }

    // Create Health Log
    @PostMapping
    public ResponseEntity<HealthLog> createHealthLog(
            @RequestBody HealthLog healthLog) {

        return new ResponseEntity<>(
                healthLogService.saveHealthLog(healthLog),
                HttpStatus.CREATED
        );
    }

    // Get All Health Logs
    @GetMapping
    public ResponseEntity<List<HealthLog>> getAllHealthLogs() {

        return ResponseEntity.ok(
                healthLogService.getAllHealthLogs()
        );
    }

    // Get Health Log By ID
    @GetMapping("/{id}")
    public ResponseEntity<HealthLog> getHealthLogById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                healthLogService.getHealthLogById(id)
        );
    }

    // Get Health Logs By User
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<HealthLog>> getLogsByUser(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                healthLogService.getHealthLogsByUser(userId)
        );
    }

    // Get Logs Between Dates
    @GetMapping("/user/{userId}/between")
    public ResponseEntity<List<HealthLog>> getLogsBetweenDates(

            @PathVariable Long userId,

            @RequestParam LocalDate startDate,

            @RequestParam LocalDate endDate) {

        return ResponseEntity.ok(
                healthLogService.getHealthLogsBetweenDates(
                        userId,
                        startDate,
                        endDate
                )
        );
    }

    // Update Health Log
    @PutMapping("/{id}")
    public ResponseEntity<HealthLog> updateHealthLog(

            @PathVariable Long id,

            @RequestBody HealthLog healthLog) {

        return ResponseEntity.ok(
                healthLogService.updateHealthLog(id, healthLog)
        );
    }

    // Delete Health Log
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteHealthLog(
            @PathVariable Long id) {

        healthLogService.deleteHealthLog(id);

        return ResponseEntity.ok("Health Log Deleted Successfully");
    }

}