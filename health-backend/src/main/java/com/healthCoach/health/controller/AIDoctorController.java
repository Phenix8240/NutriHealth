package com.healthCoach.health.controller;

import com.healthCoach.health.dto.AIDoctorDto;
import com.healthCoach.health.dto.ConsultationHistoryDto;
import com.healthCoach.health.repository.ConsultationRepository;
import com.healthCoach.health.service.AIDoctorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai-doctor")
@CrossOrigin(origins = "http://localhost:5173")
public class AIDoctorController {

    private final AIDoctorService aiDoctorService;
    private final ConsultationRepository consultationRepository;

    public AIDoctorController(AIDoctorService aiDoctorService, ConsultationRepository consultationRepository) {
        this.aiDoctorService = aiDoctorService;
        this.consultationRepository = consultationRepository;
    }

    @PostMapping("/consult")
    public ResponseEntity<AIDoctorDto.ConsultationResponse> consult(@RequestBody AIDoctorDto.ConsultationRequest request) {
        return ResponseEntity.ok(aiDoctorService.runConsultation(request));
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<List<ConsultationHistoryDto>> getHistory(@PathVariable Long userId) {
        List<ConsultationHistoryDto> history = consultationRepository.findByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(aiDoctorService::toHistoryDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(history);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConsultationHistoryDto> getOne(@PathVariable Long id) {
        return consultationRepository.findById(id)
                .map(aiDoctorService::toHistoryDto)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}