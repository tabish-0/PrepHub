package com.placementhub.backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.placementhub.backend.dto.response.ResumeResponse;
import com.placementhub.backend.entity.Resume;
import com.placementhub.backend.entity.User;
import com.placementhub.backend.repository.ResumeRepository;
import com.placementhub.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final Cloudinary cloudinary;

    private String getCurrentUserEmail() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    public ResumeResponse uploadResume(MultipartFile file) {
        String email = getCurrentUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new RuntimeException("Only PDF files are allowed");
        }

        try {
            String originalFilename = file.getOriginalFilename();
String publicIdName = (originalFilename != null ? originalFilename.replaceAll("\\.pdf$", "") : "resume")
        + "_" + System.currentTimeMillis();

Map uploadResult = cloudinary.uploader().upload(
        file.getBytes(),
        ObjectUtils.asMap(
                "resource_type", "raw",
                "folder", "prephub/resumes",
                "public_id", publicIdName,
                "format", "pdf"
        )
);

            String fileUrl = (String) uploadResult.get("secure_url");
            String publicId = (String) uploadResult.get("public_id");

            Resume resume = Resume.builder()
                    .user(user)
                    .fileUrl(fileUrl)
                    .fileName(file.getOriginalFilename())
                    .publicId(publicId)
                    .build();

            Resume saved = resumeRepository.save(resume);

            return new ResumeResponse(
                    saved.getId(),
                    saved.getFileUrl(),
                    saved.getFileName(),
                    saved.getUploadedAt()
            );

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload file: " + e.getMessage());
        }
    }

    public List<ResumeResponse> getMyResumes() {
        String email = getCurrentUserEmail();

        List<Resume> resumes = resumeRepository.findByUserEmailOrderByUploadedAtDesc(email);

        return resumes.stream()
                .map(r -> new ResumeResponse(r.getId(), r.getFileUrl(), r.getFileName(), r.getUploadedAt()))
                .collect(Collectors.toList());
    }
}