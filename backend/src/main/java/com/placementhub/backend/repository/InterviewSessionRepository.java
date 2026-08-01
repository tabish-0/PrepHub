package com.placementhub.backend.repository;

import com.placementhub.backend.entity.InterviewSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InterviewSessionRepository extends JpaRepository<InterviewSession, Long> {
    Optional<InterviewSession> findByIdAndUserEmail(Long id, String email);
    List<InterviewSession> findByUserEmailOrderByCreatedAtDesc(String email);
}