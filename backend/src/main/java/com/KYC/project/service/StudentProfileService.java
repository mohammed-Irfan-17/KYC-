package com.KYC.project.service;

import com.KYC.project.dto.StudentProfileDTO;
import com.KYC.project.entity.StudentProfile;
import com.KYC.project.entity.User;
import com.KYC.project.repository.StudentProfileRepository;
import com.KYC.project.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class StudentProfileService {

    private final StudentProfileRepository profileRepository;
    private final UserRepository userRepository;

    private User getUser(String username) {
        return userRepository.findByusername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    @Transactional
    public StudentProfile ensureProfileExists(User user) {
        return profileRepository.findByUser_Id(user.getId())
                .orElseGet(() -> {
                    StudentProfile profile = new StudentProfile();
                    profile.setUser(user);
                    profile.setFullName(user.getUsername());
                    profile.setEmail(user.getEmail());
                    return profileRepository.save(profile);
                });
    }

    @Transactional
    public StudentProfileDTO createProfile(
            String username, StudentProfileDTO dto) {

        User user = getUser(username);

        if (profileRepository.existsByUser_Id(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student profile already exists");
        }

        StudentProfile profile = new StudentProfile();

        profile.setUser(user);
        profile.setFullName(dto.getFullName() != null ? dto.getFullName() : user.getUsername());
        profile.setEmail(dto.getEmail() != null && !dto.getEmail().isBlank() ? dto.getEmail() : user.getEmail());
        profile.setPhoneNumber(dto.getPhoneNumber());
        profile.setBio(dto.getBio());
        profile.setCollegeName(dto.getCollegeName());
        profile.setDepartment(dto.getDepartment());
        profile.setYearOfStudy(dto.getYearOfStudy());
        profile.setGithubUrl(dto.getGithubUrl());
        profile.setLinkedinUrl(dto.getLinkedinUrl());
        profile.setSkills(dto.getSkils());

        profileRepository.save(profile);

        return toDTO(profile);
    }

    @Transactional
    public StudentProfileDTO updateProfile(
            String username, StudentProfileDTO dto) {

        User user = getUser(username);

        StudentProfile profile = ensureProfileExists(user);

        profile.setFullName(dto.getFullName());
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            profile.setEmail(dto.getEmail());
        } else if (profile.getEmail() == null) {
            profile.setEmail(user.getEmail());
        }
        profile.setPhoneNumber(dto.getPhoneNumber());
        profile.setBio(dto.getBio());
        profile.setCollegeName(dto.getCollegeName());
        profile.setDepartment(dto.getDepartment());
        profile.setYearOfStudy(dto.getYearOfStudy());
        profile.setGithubUrl(dto.getGithubUrl());
        profile.setLinkedinUrl(dto.getLinkedinUrl());
        profile.setSkills(dto.getSkils());

        profileRepository.save(profile);

        return toDTO(profile);
    }

    @Transactional
    public StudentProfileDTO getProfile(String username) {

        User user = getUser(username);

        StudentProfile profile = ensureProfileExists(user);

        return toDTO(profile);
    }

    private StudentProfileDTO toDTO(StudentProfile profile) {
        StudentProfileDTO dto = new StudentProfileDTO();

        dto.setFullName(profile.getFullName());
        dto.setEmail(
                profile.getEmail() != null && !profile.getEmail().isBlank()
                        ? profile.getEmail()
                        : profile.getUser().getEmail()
        );
        dto.setPhoneNumber(profile.getPhoneNumber());
        dto.setProfileImageUrl(profile.getUser().getProfileImageUrl());
        dto.setBio(profile.getBio());
        dto.setCollegeName(profile.getCollegeName());
        dto.setDepartment(profile.getDepartment());
        dto.setYearOfStudy(profile.getYearOfStudy());
        dto.setGithubUrl(profile.getGithubUrl());
        dto.setLinkedinUrl(profile.getLinkedinUrl());
        dto.setSkils(profile.getSkills());

        return dto;
    }
}
