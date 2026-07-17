package com.healthCoach.health.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.healthCoach.health.dto.AIDoctorDto;
import com.healthCoach.health.dto.ConsultationHistoryDto;
import com.healthCoach.health.entity.Consultation;
import com.healthCoach.health.entity.User;
import com.healthCoach.health.repository.ConsultationRepository;
import com.healthCoach.health.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.ai.chat.client.ChatClient; // Added to align with MealServiceImpl
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

/**
 * Hybrid pipeline: a deterministic, rule-based clinical triage runs FIRST
 * (no network call, fully auditable). Its output is injected into the
 * Gemini prompt as authoritative context, and an EMERGENCY classification
 * short-circuits the LLM call entirely. This is the core design decision
 * that separates this from a plain "send prompt to Gemini" project — the
 * rule engine can override or gate the AI rather than the AI being the
 * sole decision-maker.
 */
@Service
public class AIDoctorService {

    private final ChatClient chatClient; // Replaced GeminiClient with Spring AI's ChatClient
    private final ConsultationRepository consultationRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final UserRepository userRepository;
    private static final List<String> EMERGENCY_KEYWORDS = List.of(
            "chest pain", "difficulty breathing", "shortness of breath", "severe bleeding",
            "loss of consciousness", "unconscious", "seizure", "one side weakness",
            "slurred speech", "severe abdominal pain", "coughing blood", "suicidal"
    );

    // Injected ChatClient.Builder to match MealServiceImpl's architecture
    public AIDoctorService(ChatClient.Builder chatClientBuilder,
                           ConsultationRepository consultationRepository,
                           UserRepository userRepository) {
        this.chatClient = chatClientBuilder.build();
        this.consultationRepository = consultationRepository;
        this.userRepository = userRepository;
    }

    public AIDoctorDto.ConsultationResponse runConsultation(AIDoctorDto.ConsultationRequest req) {
        User user = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "No user found with id " + req.getUserId()));
        Consultation c = new Consultation();
        c.setUser(user);
        c.setSymptomsDescription(req.getSymptomsDescription());
        c.setExistingConditions(join(req.getExistingConditions()));
        c.setCurrentMedications(join(req.getCurrentMedications()));
        c.setAllergies(join(req.getAllergies()));
        c.setSystolicBp(req.getSystolicBp());
        c.setDiastolicBp(req.getDiastolicBp());
        c.setHeartRateBpm(req.getHeartRateBpm());
        c.setTemperatureCelsius(req.getTemperatureCelsius());
        c.setSpo2Percent(req.getSpo2Percent());
        c.setBloodGlucoseMgDl(req.getBloodGlucoseMgDl());
        c.setRespiratoryRate(req.getRespiratoryRate());
        c.setUploadedReportSummary(req.getUploadedReportSummary());

        // ---- Step 1: deterministic triage (always runs, no AI) ----
        List<String> redFlags = new ArrayList<>();
        String riskLevel = evaluateTriage(req, redFlags);
        c.setTriageRiskLevel(riskLevel);
        c.setTriageRedFlagReasons(String.join("; ", redFlags));

        // ---- Step 2: emergency short-circuit — skip the LLM entirely ----
        if ("EMERGENCY".equals(riskLevel)) {
            c.setAiCallSkippedDueToEmergency(true);
            c.setRecommendedSpecialist("Emergency Medicine / Nearest Emergency Room");
            c.setHomeCareAdvice("This case was flagged as a potential emergency by the automated triage " +
                    "system. Please seek immediate in-person medical attention or call your local emergency number now.");
            c.setAiDisclaimer("This assessment is based on an automated rule-based triage system, not a " +
                    "medical diagnosis. It is not a substitute for professional emergency care.");
            consultationRepository.save(c);
            return toResponse(c);
        }

        // ---- Step 3: build prompt (triage result embedded as context) and call Gemini ----
        String prompt = buildPrompt(req, riskLevel, redFlags);

        try {
            // Uses the same Spring AI configuration to execute the Gemini prompt synchronously
            String rawJson = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            applyGeminiResult(c, cleanJson(rawJson));
        } catch (Exception e) {
            // Fallback stays in place if your shared model hits API limits
            System.err.println("CRITICAL: Gemini Spring AI client threw an exception! Falling back. Reason: " + e.getMessage());

            c.setPossibleConditionsJson("[{"
                    + "\"conditionName\":\"Service Temporarily Rate-Limited\","
                    + "\"confidenceScore\":1.0,"
                    + "\"reasoning\":\"The AI provider limits are reached. Our built-in local rule-based engine successfully executed triage instead.\""
                    + "}]");
            c.setRecommendedSpecialist("Primary Care Physician (PCP)");
            c.setHomeCareAdvice("AI diagnostic helper limits were reached. Please safely monitor your symptoms, rest, hydrate, and get checked in-person if pain increases.");
            c.setSymptomsToWatchFor("Increasing fever; Persistent pain; Shortness of breath; Dizziness");
            c.setAiDisclaimer("This is a automated rule-based fallback response because the AI cloud service is currently experiencing heavy traffic.");
        }

        consultationRepository.save(c);
        return toResponse(c);
    }

    // ---------------- Triage logic ----------------
    private String evaluateTriage(AIDoctorDto.ConsultationRequest req, List<String> reasons) {
        int score = 0;
        String symptoms = req.getSymptomsDescription() == null ? "" : req.getSymptomsDescription().toLowerCase();

        for (String keyword : EMERGENCY_KEYWORDS) {
            if (symptoms.contains(keyword)) {
                reasons.add("Reported symptom matches emergency keyword: \"" + keyword + "\"");
                score += 10;
            }
        }
        if (req.getSpo2Percent() != null) {
            if (req.getSpo2Percent() < 90) { reasons.add("SpO2 critically low (" + req.getSpo2Percent() + "%)"); score += 10; }
            else if (req.getSpo2Percent() < 94) { reasons.add("SpO2 below normal range (" + req.getSpo2Percent() + "%)"); score += 3; }
        }
        if (req.getHeartRateBpm() != null) {
            if (req.getHeartRateBpm() > 130 || req.getHeartRateBpm() < 40) { reasons.add("Heart rate critically abnormal (" + req.getHeartRateBpm() + " bpm)"); score += 8; }
            else if (req.getHeartRateBpm() > 110 || req.getHeartRateBpm() < 50) { reasons.add("Heart rate outside normal range (" + req.getHeartRateBpm() + " bpm)"); score += 3; }
        }
        if (req.getSystolicBp() != null) {
            if (req.getSystolicBp() > 180 || req.getSystolicBp() < 90) { reasons.add("Systolic BP critically abnormal (" + req.getSystolicBp() + " mmHg)"); score += 8; }
            else if (req.getSystolicBp() > 140) { reasons.add("Systolic BP elevated (" + req.getSystolicBp() + " mmHg)"); score += 2; }
        }
        if (req.getTemperatureCelsius() != null) {
            if (req.getTemperatureCelsius() >= 40.0 || req.getTemperatureCelsius() < 35.0) { reasons.add("Body temperature critically abnormal (" + req.getTemperatureCelsius() + "°C)"); score += 8; }
            else if (req.getTemperatureCelsius() >= 38.5) { reasons.add("High fever (" + req.getTemperatureCelsius() + "°C)"); score += 3; }
        }
        if (req.getRespiratoryRate() != null) {
            if (req.getRespiratoryRate() > 30 || req.getRespiratoryRate() < 8) { reasons.add("Respiratory rate critically abnormal (" + req.getRespiratoryRate() + " breaths/min)"); score += 8; }
        }

        if (score >= 10) return "EMERGENCY";
        if (score >= 6) return "HIGH";
        if (score >= 3) return "MODERATE";
        return "LOW";
    }

    // ---------------- Prompt building ----------------
    private String buildPrompt(AIDoctorDto.ConsultationRequest req, String riskLevel, List<String> redFlags) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are a clinical decision-support assistant for a non-diagnostic, educational health-triage application. You do NOT replace a doctor.\n\n");
        sb.append("PATIENT-REPORTED SYMPTOMS:\n").append(nullSafe(req.getSymptomsDescription())).append("\n\n");
        sb.append("EXISTING CONDITIONS: ").append(join(req.getExistingConditions())).append("\n");
        sb.append("CURRENT MEDICATIONS: ").append(join(req.getCurrentMedications())).append("\n");
        sb.append("ALLERGIES: ").append(join(req.getAllergies())).append("\n\n");

        sb.append("VITALS:\n");
        appendVital(sb, "Blood pressure", req.getSystolicBp() != null ? req.getSystolicBp() + "/" + req.getDiastolicBp() + " mmHg" : null);
        appendVital(sb, "Heart rate", req.getHeartRateBpm() != null ? req.getHeartRateBpm() + " bpm" : null);
        appendVital(sb, "Temperature", req.getTemperatureCelsius() != null ? req.getTemperatureCelsius() + " °C" : null);
        appendVital(sb, "SpO2", req.getSpo2Percent() != null ? req.getSpo2Percent() + "%" : null);
        appendVital(sb, "Blood glucose", req.getBloodGlucoseMgDl() != null ? req.getBloodGlucoseMgDl() + " mg/dL" : null);
        appendVital(sb, "Respiratory rate", req.getRespiratoryRate() != null ? req.getRespiratoryRate() + " breaths/min" : null);

        if (req.getUploadedReportSummary() != null && !req.getUploadedReportSummary().isBlank()) {
            sb.append("\nUPLOADED LAB REPORT SUMMARY:\n").append(req.getUploadedReportSummary()).append("\n");
        }

        sb.append("\nA DETERMINISTIC CLINICAL TRIAGE ENGINE has already classified this case as: ").append(riskLevel).append("\n");
        if (!redFlags.isEmpty()) {
            sb.append("Triage flagged the following concerns: ").append(String.join("; ", redFlags)).append("\n");
        }
        sb.append("Treat this triage classification as authoritative context — do not contradict a HIGH classification.\n\n");

        sb.append("STRICT RULES:\n")
                .append("- Do NOT prescribe specific medication names or dosages.\n")
                .append("- Do NOT claim certainty. Use probabilistic language (confidenceScore 0.0-1.0).\n")
                .append("- List at most 4 possible conditions, most likely first.\n")
                .append("- Always include a disclaimer that this is not a medical diagnosis.\n\n");

        sb.append("Respond ONLY with valid JSON matching exactly this schema, no prose outside the JSON:\n");
        sb.append("{\n")
                .append("  \"possibleConditions\": [ { \"conditionName\": \"string\", \"confidenceScore\": 0.0, \"reasoning\": \"string\" } ],\n")
                .append("  \"recommendedSpecialist\": \"string\",\n")
                .append("  \"homeCareAdvice\": \"string\",\n")
                .append("  \"symptomsToWatchFor\": [\"string\"],\n")
                .append("  \"disclaimer\": \"string\"\n")
                .append("}\n");

        return sb.toString();
    }

    private void appendVital(StringBuilder sb, String label, String value) {
        sb.append("- ").append(label).append(": ").append(value != null ? value : "not provided").append("\n");
    }

    private String nullSafe(String s) { return (s == null || s.isBlank()) ? "Not described." : s; }

    private String join(List<String> list) { return (list == null || list.isEmpty()) ? "None reported" : String.join(", ", list); }

    // Clean Markdown wrapper JSON blocks defenses just like MealServiceImpl.java
    private String cleanJson(String raw) {
        if (raw == null) return "{}";
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            trimmed = trimmed.replaceAll("(?s)^```json\\s*", "")
                    .replaceAll("(?s)^```\\s*", "")
                    .replaceAll("(?s)```\\s*$", "");
        }
        return trimmed.trim();
    }

    // ---------------- Parsing Gemini's JSON output ----------------
    private void applyGeminiResult(Consultation c, String rawJson) {
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            c.setPossibleConditionsJson(root.path("possibleConditions").toString());
            c.setRecommendedSpecialist(root.path("recommendedSpecialist").asText());
            c.setHomeCareAdvice(root.path("homeCareAdvice").asText());

            List<String> watchFor = new ArrayList<>();
            root.path("symptomsToWatchFor").forEach(n -> watchFor.add(n.asText()));
            c.setSymptomsToWatchFor(String.join("; ", watchFor));

            c.setAiDisclaimer(root.path("disclaimer").asText());
        } catch (Exception e) {
            c.setPossibleConditionsJson("[]");
            c.setHomeCareAdvice("AI response could not be parsed. Please consult a healthcare professional.");
            c.setAiDisclaimer("This assessment is not a medical diagnosis.");
        }
    }

    // ---------------- Entity -> response DTO ----------------
    private AIDoctorDto.ConsultationResponse toResponse(Consultation c) {
        AIDoctorDto.ConsultationResponse res = new AIDoctorDto.ConsultationResponse();
        res.setConsultationId(c.getId());
        res.setTriageRiskLevel(c.getTriageRiskLevel());
        res.setTriageRedFlagReasons(splitOrEmpty(c.getTriageRedFlagReasons(), "; "));
        res.setAiCallSkippedDueToEmergency(c.isAiCallSkippedDueToEmergency());
        res.setRecommendedSpecialist(c.getRecommendedSpecialist());
        res.setHomeCareAdvice(c.getHomeCareAdvice());
        res.setSymptomsToWatchFor(splitOrEmpty(c.getSymptomsToWatchFor(), "; "));
        res.setDisclaimer(c.getAiDisclaimer());

        List<AIDoctorDto.PossibleConditionDto> dtos = new ArrayList<>();
        if (c.getPossibleConditionsJson() != null) {
            try {
                JsonNode arr = objectMapper.readTree(c.getPossibleConditionsJson());
                for (JsonNode node : arr) {
                    AIDoctorDto.PossibleConditionDto dto = new AIDoctorDto.PossibleConditionDto();
                    dto.setConditionName(node.path("conditionName").asText());
                    dto.setConfidenceScore(node.path("confidenceScore").asDouble());
                    dto.setReasoning(node.path("reasoning").asText());
                    dtos.add(dto);
                }
            } catch (Exception ignored) { }
        }
        res.setPossibleConditions(dtos);
        return res;
    }

    public ConsultationHistoryDto toHistoryDto(Consultation c) {
        ConsultationHistoryDto dto = new ConsultationHistoryDto();
        dto.setId(c.getId());
        dto.setUserId(c.getUserId());
        dto.setSymptomsDescription(c.getSymptomsDescription());
        dto.setExistingConditions(c.getExistingConditions());
        dto.setCurrentMedications(c.getCurrentMedications());
        dto.setAllergies(c.getAllergies());
        dto.setSystolicBp(c.getSystolicBp());
        dto.setDiastolicBp(c.getDiastolicBp());
        dto.setHeartRateBpm(c.getHeartRateBpm());
        dto.setTemperatureCelsius(c.getTemperatureCelsius());
        dto.setSpo2Percent(c.getSpo2Percent());
        dto.setBloodGlucoseMgDl(c.getBloodGlucoseMgDl());
        dto.setRespiratoryRate(c.getRespiratoryRate());
        dto.setTriageRiskLevel(c.getTriageRiskLevel());
        dto.setTriageRedFlagReasons(c.getTriageRedFlagReasons());
        dto.setRecommendedSpecialist(c.getRecommendedSpecialist());
        dto.setHomeCareAdvice(c.getHomeCareAdvice());
        dto.setSymptomsToWatchFor(c.getSymptomsToWatchFor());
        dto.setCreatedAt(c.getCreatedAt());
        return dto;
    }

    private List<String> splitOrEmpty(String s, String delimiter) {
        if (s == null || s.isBlank()) return new ArrayList<>();
        return new ArrayList<>(List.of(s.split(delimiter)));
    }
}