
package com.healthCoach.health.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import lombok.*;

@Entity
@Table(name = "fitness_progress")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FitnessProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // User Relationship
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Date of Progress Entry
    private LocalDate progressDate;

    // Body Measurements
    private Double weight;
    private Double bmi;
    private Double bodyFatPercentage;

    // Workout
    private Integer workoutMinutes;
    private Integer caloriesBurned;
    private Integer steps;

    // Nutrition
    private Integer caloriesConsumed;
    private Double waterIntake;

    // Progress
    private Double goalCompletionPercentage;

    @Enumerated(EnumType.STRING)
    private ProgressStatus progressStatus;

    // AI Feedback
    @Column(length = 1000)
    private String aiSuggestion;
}