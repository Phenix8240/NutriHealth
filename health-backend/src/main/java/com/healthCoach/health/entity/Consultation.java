package com.healthCoach.health.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "consultations")
@Getter
@Setter
public class Consultation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---- Proper FK relationship instead of a raw Long userId ----
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonBackReference
    private User user;

    @Column(columnDefinition = "TEXT")
    private String symptomsDescription;

    private String existingConditions;
    private String currentMedications;
    private String allergies;

    private Integer systolicBp;
    private Integer diastolicBp;
    private Integer heartRateBpm;
    private Double temperatureCelsius;
    private Integer spo2Percent;
    private Double bloodGlucoseMgDl;
    private Integer respiratoryRate;

    @Column(columnDefinition = "TEXT")
    private String uploadedReportSummary;

    private String triageRiskLevel;

    @Column(columnDefinition = "TEXT")
    private String triageRedFlagReasons;

    private boolean aiCallSkippedDueToEmergency = false;

    @Column(columnDefinition = "TEXT")
    private String possibleConditionsJson;

    private String recommendedSpecialist;

    @Column(columnDefinition = "TEXT")
    private String homeCareAdvice;

    @Column(columnDefinition = "TEXT")
    private String symptomsToWatchFor;

    @Column(columnDefinition = "TEXT")
    private String aiDisclaimer;

    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }

    // ---- Convenience method so existing service code that expects a plain
    // userId still works without rewriting every call site ----
    public Long getUserId() {
        return user != null ? user.getId() : null;
    }
}