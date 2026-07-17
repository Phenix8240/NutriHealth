package com.healthCoach.health.repository;

import com.healthCoach.health.entity.Consultation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    // Correct Spring Data JPA query method resolving the user's ID relationship
    List<Consultation> findByUser_IdOrderByCreatedAtDesc(Long userId);
}