package com.healthCoach.health.service.impl;

import com.healthCoach.health.entity.HealthLog;
import com.healthCoach.health.repository.HealthLogRepository;
import com.healthCoach.health.service.HealthLogService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class HealthLogServiceImpl implements HealthLogService {

    private final HealthLogRepository healthLogRepository;

    public HealthLogServiceImpl(HealthLogRepository healthLogRepository) {
        this.healthLogRepository = healthLogRepository;
    }

    @Override
    public HealthLog saveHealthLog(HealthLog healthLog) {

        if (healthLog.getLogDate() == null) {
            healthLog.setLogDate(LocalDate.now());
        }

        healthLog.setCreatedAt(LocalDateTime.now());

        return healthLogRepository.save(healthLog);
    }

    @Override
    public HealthLog updateHealthLog(Long id, HealthLog updatedHealthLog) {

        HealthLog healthLog = getHealthLogById(id);

        healthLog.setWeight(updatedHealthLog.getWeight());
        healthLog.setCaloriesConsumed(updatedHealthLog.getCaloriesConsumed());
        healthLog.setCaloriesBurned(updatedHealthLog.getCaloriesBurned());
        healthLog.setSteps(updatedHealthLog.getSteps());
        healthLog.setWaterIntake(updatedHealthLog.getWaterIntake());
        healthLog.setSleepHours(updatedHealthLog.getSleepHours());
        healthLog.setNotes(updatedHealthLog.getNotes());

        if (updatedHealthLog.getLogDate() != null) {
            healthLog.setLogDate(updatedHealthLog.getLogDate());
        }

        return healthLogRepository.save(healthLog);
    }

    @Override
    public HealthLog getHealthLogById(Long id) {

        return healthLogRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Health Log not found."));
    }

    @Override
    public List<HealthLog> getAllHealthLogs() {

        return healthLogRepository.findAll();
    }

    @Override
    public List<HealthLog> getHealthLogsByUser(Long userId) {

        return healthLogRepository.findByUserIdOrderByLogDateDesc(userId);
    }

    @Override
    public List<HealthLog> getHealthLogsBetweenDates(
            Long userId,
            LocalDate startDate,
            LocalDate endDate) {

        return healthLogRepository.findByUserIdAndLogDateBetween(
                userId,
                startDate,
                endDate
        );
    }

    @Override
    public void deleteHealthLog(Long id) {

        HealthLog healthLog = getHealthLogById(id);

        healthLogRepository.delete(healthLog);
    }

}