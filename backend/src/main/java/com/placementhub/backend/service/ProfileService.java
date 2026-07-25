package com.placementhub.backend.service;

import com.placementhub.backend.dto.request.ProfileRequest;
import com.placementhub.backend.dto.response.ProfileResponse;
import com.placementhub.backend.entity.Profile;
import com.placementhub.backend.entity.User;
import com.placementhub.backend.repository.ProfileRepository;
import com.placementhub.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public ProfileResponse createOrUpdateProfile(ProfileRequest request) {
        String email = getCurrentUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserEmail(email)
                .orElse(Profile.builder().user(user).build());

        profile.setEducation(request.getEducation());
        profile.setSkills(request.getSkills());
        profile.setTargetRole(request.getTargetRole());
        profile.setBio(request.getBio());

        Profile saved = profileRepository.save(profile);

        return new ProfileResponse(
                saved.getId(),
                user.getFullName(),
                user.getEmail(),
                saved.getEducation(),
                saved.getSkills(),
                saved.getTargetRole(),
                saved.getBio()
        );
    }

    public ProfileResponse getMyProfile() {
        String email = getCurrentUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Profile profile = profileRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Profile not created yet"));

        return new ProfileResponse(
                profile.getId(),
                user.getFullName(),
                user.getEmail(),
                profile.getEducation(),
                profile.getSkills(),
                profile.getTargetRole(),
                profile.getBio()
        );
    }
}