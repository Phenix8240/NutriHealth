package com.healthCoach.health.repository;

import com.healthCoach.health.entity.HealthLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface HealthLogRepository extends JpaRepository<HealthLog, Long> {

    List<HealthLog> findByUserId(Long userId);

    List<HealthLog> findByUserIdOrderByLogDateDesc(Long userId);

    List<HealthLog> findByUserIdAndLogDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

}