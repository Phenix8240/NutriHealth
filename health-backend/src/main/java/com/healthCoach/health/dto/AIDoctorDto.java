package com.healthCoach.health.dto;

import java.util.List;

public class AIDoctorDto {

    // ---------- Incoming request from React ----------
    public static class ConsultationRequest {
        private Long userId;
        private String symptomsDescription;
        private List<String> existingConditions;
        private List<String> currentMedications;
        private List<String> allergies;

        private Integer systolicBp;
        private Integer diastolicBp;
        private Integer heartRateBpm;
        private Double temperatureCelsius;
        private Integer spo2Percent;
        private Double bloodGlucoseMgDl;
        private Integer respiratoryRate;

        private String uploadedReportSummary;

        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }

        public String getSymptomsDescription() { return symptomsDescription; }
        public void setSymptomsDescription(String symptomsDescription) { this.symptomsDescription = symptomsDescription; }

        public List<String> getExistingConditions() { return existingConditions; }
        public void setExistingConditions(List<String> existingConditions) { this.existingConditions = existingConditions; }

        public List<String> getCurrentMedications() { return currentMedications; }
        public void setCurrentMedications(List<String> currentMedications) { this.currentMedications = currentMedications; }

        public List<String> getAllergies() { return allergies; }
        public void setAllergies(List<String> allergies) { this.allergies = allergies; }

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

        public String getUploadedReportSummary() { return uploadedReportSummary; }
        public void setUploadedReportSummary(String uploadedReportSummary) { this.uploadedReportSummary = uploadedReportSummary; }
    }

    // ---------- One candidate diagnosis, used only in the outgoing response ----------
    public static class PossibleConditionDto {
        private String conditionName;
        private double confidenceScore;
        private String reasoning;

        public String getConditionName() { return conditionName; }
        public void setConditionName(String conditionName) { this.conditionName = conditionName; }

        public double getConfidenceScore() { return confidenceScore; }
        public void setConfidenceScore(double confidenceScore) { this.confidenceScore = confidenceScore; }

        public String getReasoning() { return reasoning; }
        public void setReasoning(String reasoning) { this.reasoning = reasoning; }
    }

    // ---------- Outgoing response to React ----------
    public static class ConsultationResponse {
        private Long consultationId;
        private String triageRiskLevel;
        private List<String> triageRedFlagReasons;
        private boolean aiCallSkippedDueToEmergency;

        private List<PossibleConditionDto> possibleConditions;
        private String recommendedSpecialist;
        private String homeCareAdvice;
        private List<String> symptomsToWatchFor;
        private String disclaimer;

        public Long getConsultationId() { return consultationId; }
        public void setConsultationId(Long consultationId) { this.consultationId = consultationId; }

        public String getTriageRiskLevel() { return triageRiskLevel; }
        public void setTriageRiskLevel(String triageRiskLevel) { this.triageRiskLevel = triageRiskLevel; }

        public List<String> getTriageRedFlagReasons() { return triageRedFlagReasons; }
        public void setTriageRedFlagReasons(List<String> triageRedFlagReasons) { this.triageRedFlagReasons = triageRedFlagReasons; }

        public boolean isAiCallSkippedDueToEmergency() { return aiCallSkippedDueToEmergency; }
        public void setAiCallSkippedDueToEmergency(boolean aiCallSkippedDueToEmergency) { this.aiCallSkippedDueToEmergency = aiCallSkippedDueToEmergency; }

        public List<PossibleConditionDto> getPossibleConditions() { return possibleConditions; }
        public void setPossibleConditions(List<PossibleConditionDto> possibleConditions) { this.possibleConditions = possibleConditions; }

        public String getRecommendedSpecialist() { return recommendedSpecialist; }
        public void setRecommendedSpecialist(String recommendedSpecialist) { this.recommendedSpecialist = recommendedSpecialist; }

        public String getHomeCareAdvice() { return homeCareAdvice; }
        public void setHomeCareAdvice(String homeCareAdvice) { this.homeCareAdvice = homeCareAdvice; }

        public List<String> getSymptomsToWatchFor() { return symptomsToWatchFor; }
        public void setSymptomsToWatchFor(List<String> symptomsToWatchFor) { this.symptomsToWatchFor = symptomsToWatchFor; }

        public String getDisclaimer() { return disclaimer; }
        public void setDisclaimer(String disclaimer) { this.disclaimer = disclaimer; }
    }
}