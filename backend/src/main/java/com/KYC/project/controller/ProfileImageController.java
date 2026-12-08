package com.KYC.project.controller;

import com.KYC.project.entity.User;
import com.KYC.project.repository.UserRepository;
import com.KYC.project.service.ImageUploadService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/profile")
public class ProfileImageController {

    private final ImageUploadService imageUploadService;
    private final UserRepository userRepository;

    public ProfileImageController(
            ImageUploadService imageUploadService,
            UserRepository userRepository) {
        this.imageUploadService = imageUploadService;
        this.userRepository = userRepository;
    }

    @PostMapping("/image")
    public ResponseEntity<?> uploadProfileImage(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        User user = requireUser(authentication);

        try {
            Map<String, String> result = imageUploadService.uploadImage(
                    file,
                    "knowyourcampus/profiles"
            );

            String oldPublicId = user.getProfileImagePublicId();

            user.setProfileImageUrl(result.get("imageUrl"));
            user.setProfileImagePublicId(result.get("publicId"));
            userRepository.save(user);

            safelyDeleteCloudinaryImage(oldPublicId);

            return ResponseEntity.ok(Map.of(
                    "message", "Profile image uploaded successfully",
                    "profileImageUrl", user.getProfileImageUrl(),
                    "profileImagePublicId", user.getProfileImagePublicId()
            ));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
        } catch (IOException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not upload image to Cloudinary"
            );
        }
    }

    @DeleteMapping("/image")
    public ResponseEntity<?> deleteProfileImage(Authentication authentication) {
        User user = requireUser(authentication);

        String publicId = user.getProfileImagePublicId();
        if (publicId == null || publicId.isBlank()) {
            return ResponseEntity.ok(Map.of(
                    "message", "No profile image to delete",
                    "profileImageUrl", "",
                    "profileImagePublicId", ""
            ));
        }

        user.setProfileImageUrl(null);
        user.setProfileImagePublicId(null);
        userRepository.save(user);

        safelyDeleteCloudinaryImage(publicId);

        return ResponseEntity.ok(Map.of(
                "message", "Profile image deleted successfully",
                "profileImageUrl", "",
                "profileImagePublicId", ""
        ));
    }

    private User requireUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }

        return userRepository.findByusername(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private void safelyDeleteCloudinaryImage(String publicId) {
        try {
            imageUploadService.deleteImage(publicId);
        } catch (IOException ignored) {
            // DB already updated; orphaned Cloudinary assets can be cleaned later
        }
    }
}
