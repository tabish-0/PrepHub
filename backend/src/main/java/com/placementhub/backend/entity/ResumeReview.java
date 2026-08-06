package com.placementhub.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "resume_reviews")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "resume_id", nullable = false)
    private Resume resume;

    private int skillsScore;
    private int projectsScore;
    private int experienceScore;
    private int formattingScore;
    private int educationScore;
    private int grammarScore;
    private int totalScore;

    @Column(columnDefinition = "TEXT")
    private String missingSkillsJson; // stored as comma-separated for simplicity

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}