package com.placementhub.backend.repository;

import com.placementhub.backend.entity.ResumeReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResumeReviewRepository extends JpaRepository<ResumeReview, Long> {
    List<ResumeReview> findByUserEmailOrderByCreatedAtAsc(String email);
}