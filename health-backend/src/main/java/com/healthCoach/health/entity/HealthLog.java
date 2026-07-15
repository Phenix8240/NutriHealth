package com.healthCoach.health.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "health_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HealthLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate logDate;

    private Double weight;

    private Integer caloriesConsumed;

    private Integer caloriesBurned;

    private Integer steps;

    private Double waterIntake;

    private Double sleepHours;

    @Column(columnDefinition = "TEXT")
    private String notes;

    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id",nullable = false)
    private User user;

    @PrePersist
    public void prePersist(){
        createdAt = LocalDateTime.now();

        if(logDate == null){
            logDate = LocalDate.now();
        }
    }

}