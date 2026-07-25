package com.placementhub.backend.repository;

import com.placementhub.backend.entity.Profile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProfileRepository extends JpaRepository<Profile, Long> {
    Optional<Profile> findByUserEmail(String email);
    boolean existsByUserEmail(String email);
}