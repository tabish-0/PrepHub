package com.placementhub.backend.repository;

import com.placementhub.backend.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByUserEmailOrderByUploadedAtDesc(String email);
    Optional<Resume> findByIdAndUserEmail(Long id, String email);
}