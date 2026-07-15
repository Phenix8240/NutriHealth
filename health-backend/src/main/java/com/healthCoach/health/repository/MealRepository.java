package com.healthCoach.health.repository;

import com.healthCoach.health.entity.MealPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MealRepository extends JpaRepository<MealPlan, Long> {

    List<MealPlan> findByHealthProfileIdOrderByGeneratedAtDesc(Long healthProfileId);

    Optional<MealPlan> findFirstByHealthProfileIdOrderByGeneratedAtDesc(Long healthProfileId);

    List<MealPlan> findAllByOrderByGeneratedAtDesc();

    void deleteByHealthProfileId(Long healthProfileId);

    Optional<MealPlan> findByHealthProfile_Id(Long healthProfileId);

    void deleteByHealthProfile_Id(Long healthProfileId);
}