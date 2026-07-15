package com.healthCoach.health.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "meal_plans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MealPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String breakfast;

    private String lunch;

    private String dinner;

    private String snacks;

    private Double totalCalories;

    @Column(columnDefinition = "TEXT")
    private String aiSuggestion;

    private LocalDateTime generatedAt;

    // Changed from @OneToOne -> @ManyToOne: a profile can now have many
    // meal plans (history) instead of exactly one.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "health_profile_id", nullable = false)
    private HealthProfile healthProfile;

    @PrePersist
    public void prePersist() {
        generatedAt = LocalDateTime.now();
    }
}