package com.healthCoach.health.dto;

import java.time.LocalDateTime;

public class ConsultationHistoryDto {
    private Long id;
    private Long userId;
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
    private String triageRiskLevel;
    private String triageRedFlagReasons;
    private String recommendedSpecialist;
    private String homeCareAdvice;
    private String symptomsToWatchFor;
    private LocalDateTime createdAt;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getSymptomsDescription() { return symptomsDescription; }
    public void setSymptomsDescription(String symptomsDescription) { this.symptomsDescription = symptomsDescription; }
    public String getExistingConditions() { return existingConditions; }
    public void setExistingConditions(String existingConditions) { this.existingConditions = existingConditions; }
    public String getCurrentMedications() { return currentMedications; }
    public void setCurrentMedications(String currentMedications) { this.currentMedications = currentMedications; }
    public String getAllergies() { return allergies; }
    public void setAllergies(String allergies) { this.allergies = allergies; }
    public Integer getSystolicBp() { return systolicBp; }
    public void setSystolicBp(Integer systolicBp) { this.systolicBp = systolicBp; }
    public Integer getDiastolicBp() { return diastolicBp; }
    public void setDiastolicBp(Integer diastolicBp) { this.diastolicBp = diastolicBp; }
    public Integer getHeartRateBpm() { return heartRateBpm; }
    public void setHeartRateBpm(Integer heartRateBpm) { this.heartRateBpm = heartRateBpm; }
    public Double getTemperatureCelsius() { return temperatureCelsius; }
    public void setTemperatureCelsius(Double temperatureCelsius) { this.temperatureCelsius = temperatureCelsius; }
    public Integer getSpo2Percent() { return spo2Percent; }
    public void setSpo2Percent(Integer spo2Percent) { this.spo2Percent = spo2Percent; }
    public Double getBloodGlucoseMgDl() { return bloodGlucoseMgDl; }
    public void setBloodGlucoseMgDl(Double bloodGlucoseMgDl) { this.bloodGlucoseMgDl = bloodGlucoseMgDl; }
    public Integer getRespiratoryRate() { return respiratoryRate; }
    public void setRespiratoryRate(Integer respiratoryRate) { this.respiratoryRate = respiratoryRate; }
    public String getTriageRiskLevel() { return triageRiskLevel; }
    public void setTriageRiskLevel(String triageRiskLevel) { this.triageRiskLevel = triageRiskLevel; }
    public String getTriageRedFlagReasons() { return triageRedFlagReasons; }
    public void setTriageRedFlagReasons(String triageRedFlagReasons) { this.triageRedFlagReasons = triageRedFlagReasons; }
    public String getRecommendedSpecialist() { return recommendedSpecialist; }
    public void setRecommendedSpecialist(String recommendedSpecialist) { this.recommendedSpecialist = recommendedSpecialist; }
    public String getHomeCareAdvice() { return homeCareAdvice; }
    public void setHomeCareAdvice(String homeCareAdvice) { this.homeCareAdvice = homeCareAdvice; }
    public String getSymptomsToWatchFor() { return symptomsToWatchFor; }
    public void setSymptomsToWatchFor(String symptomsToWatchFor) { this.symptomsToWatchFor = symptomsToWatchFor; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}