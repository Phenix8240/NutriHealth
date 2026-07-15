package com.healthCoach.health.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "health_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HealthProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double height;

    private Double weight;

    private Double goalWeight;

    private Double bmi;

    private Double bmr;

    private Double tdee;

    private Double bodyFatPercentage;

    @Column(length = 50)
    private String activityLevel;

    @Column(length = 50)
    private String goal;

    @Column(length = 100)
    private String dietPreference;

    @Column(columnDefinition = "TEXT")
    private String allergies;

    @Column(columnDefinition = "TEXT")
    private String medicalConditions;

    @OneToOne
    @JoinColumn(name = "user_id",nullable = false,unique = true)
    @JsonBackReference
    private User user;

}