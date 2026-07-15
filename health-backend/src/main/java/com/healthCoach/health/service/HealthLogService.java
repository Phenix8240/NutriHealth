package com.healthCoach.health.service;

import com.healthCoach.health.entity.HealthLog;

import java.time.LocalDate;
import java.util.List;

public interface HealthLogService {

    HealthLog saveHealthLog(HealthLog healthLog);

    HealthLog updateHealthLog(Long id, HealthLog healthLog);

    HealthLog getHealthLogById(Long id);

    List<HealthLog> getAllHealthLogs();

    List<HealthLog> getHealthLogsByUser(Long userId);

    List<HealthLog> getHealthLogsBetweenDates(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    void deleteHealthLog(Long id);

}