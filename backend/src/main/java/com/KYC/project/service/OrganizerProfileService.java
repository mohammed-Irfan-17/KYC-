package com.KYC.project.service;

import com.KYC.project.dto.OrganizerProfileDTO;
import com.KYC.project.entity.OrganizerProfile;
import com.KYC.project.entity.User;
import com.KYC.project.repository.OrganizerProfileRepository;
import com.KYC.project.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class OrganizerProfileService {

    private final OrganizerProfileRepository profileRepository;
    private final UserRepository userRepository;

    private User getUser(String username) {
        return userRepository.findByusername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));
    }

    @Transactional
    public OrganizerProfile ensureProfileExists(User user) {
        return profileRepository.findByUser_Id(user.getId())
                .orElseGet(() -> {
                    OrganizerProfile profile = new OrganizerProfile();
                    profile.setUser(user);
                    profile.setFullName(user.getUsername());
                    profile.setEmail(user.getEmail());
                    return profileRepository.save(profile);
                });
    }

    @Transactional
    public OrganizerProfileDTO createProfile(
            String username, OrganizerProfileDTO dto) {

        User user = getUser(username);

        if (profileRepository.existsByUser_Id(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Organizer profile already exists");
        }

        OrganizerProfile profile = new OrganizerProfile();

        profile.setUser(user);
        profile.setFullName(dto.getFullName() != null ? dto.getFullName() : user.getUsername());
        profile.setEmail(dto.getEmail() != null && !dto.getEmail().isBlank() ? dto.getEmail() : user.getEmail());
        profile.setPhoneNumber(dto.getPhoneNumber());
        profile.setBio(dto.getBio());
        profile.setOrganizationName(dto.getOrganizationName());
        profile.setOrganizationDescription(dto.getOrganizationDescription());
        profile.setWebsiteUrl(dto.getWebsiteUrl());
        profile.setPosition(dto.getPosition());

        profileRepository.save(profile);

        return toDTO(profile);
    }

    @Transactional
    public OrganizerProfileDTO updateProfile(
            String username, OrganizerProfileDTO dto) {

        User user = getUser(username);

        OrganizerProfile profile = ensureProfileExists(user);

        profile.setFullName(dto.getFullName());
        if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
            profile.setEmail(dto.getEmail());
        } else if (profile.getEmail() == null) {
            profile.setEmail(user.getEmail());
        }
        profile.setPhoneNumber(dto.getPhoneNumber());
        profile.setBio(dto.getBio());
        profile.setOrganizationName(dto.getOrganizationName());
        profile.setOrganizationDescription(dto.getOrganizationDescription());
        profile.setWebsiteUrl(dto.getWebsiteUrl());
        profile.setPosition(dto.getPosition());

        profileRepository.save(profile);

        return toDTO(profile);
    }

    @Transactional
    public OrganizerProfileDTO getProfile(String username) {

        User user = getUser(username);

        OrganizerProfile profile = ensureProfileExists(user);

        return toDTO(profile);
    }

    private OrganizerProfileDTO toDTO(OrganizerProfile profile) {
        OrganizerProfileDTO dto = new OrganizerProfileDTO();

        dto.setFullName(profile.getFullName());
        dto.setEmail(
                profile.getEmail() != null && !profile.getEmail().isBlank()
                        ? profile.getEmail()
                        : profile.getUser().getEmail()
        );
        dto.setPhoneNumber(profile.getPhoneNumber());
        dto.setProfileImageUrl(profile.getUser().getProfileImageUrl());
        dto.setBio(profile.getBio());
        dto.setOrganizationName(profile.getOrganizationName());
        dto.setOrganizationDescription(profile.getOrganizationDescription());
        dto.setWebsiteUrl(profile.getWebsiteUrl());
        dto.setPosition(profile.getPosition());

        return dto;
    }
}
