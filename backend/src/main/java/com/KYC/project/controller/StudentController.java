package com.KYC.project.controller;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.dto.RegisterDTO;
import com.KYC.project.dto.StudentProfileDTO;
import com.KYC.project.entity.User;
import com.KYC.project.repository.UserRepository;
import com.KYC.project.service.RegistrationService;
import com.KYC.project.service.StudentEventService;
import com.KYC.project.service.StudentProfileService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/student")
@AllArgsConstructor
public class StudentController {
    private StudentEventService studentEventService;
    private UserRepository userRepository;
    private RegistrationService registrationService;
    private StudentProfileService profileService;

    @GetMapping("/hello")
    public ResponseEntity<String> hello() {
        return ResponseEntity.ok("Hello Student");
    }

    @GetMapping
    public ResponseEntity<List<EventResponseDTO>> getAllEvents(
            Authentication authentication) {
        List<EventResponseDTO> allevents = studentEventService.getAllEvents();
        return ResponseEntity.ok(allevents);
    }

    @PostMapping("/save/{id}")
    public ResponseEntity<String> saveEvent(
            @PathVariable Long id,
            Authentication authentication) {
        User user = requireStudent(authentication);
        String resp = studentEventService.saveEvent(id, user);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/saved")
    public ResponseEntity<List<EventResponseDTO>> mysavedEvents(
            Authentication authentication) {
        User user = requireStudent(authentication);
        return ResponseEntity.ok(studentEventService.getsavedEvents(user));
    }

    @DeleteMapping("/save/{id}")
    public ResponseEntity<String> unsaveEvent(
            @PathVariable Long id,
            Authentication authentication) {
        User user = requireStudent(authentication);
        String response = studentEventService.unsaveEvent(id, user);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register/{id}")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterDTO registerDTO,
            @PathVariable Long id,
            Authentication authentication) {
        User user = requireStudent(authentication);
        String response = registrationService.register(id, user, registerDTO);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/register-events")
    public List<EventResponseDTO> getRegisteredEvents(Authentication authentication) {
        User user = requireStudent(authentication);
        return registrationService.getRegisteredEvents(user.getId());
    }

    @GetMapping("/cancelled-events")
    public List<EventResponseDTO> getCancelledEvents(Authentication authentication) {
        User user = requireStudent(authentication);
        return registrationService.getCancelledEvents(user.getId());
    }

    @PostMapping("/cancel/{id}")
    public ResponseEntity<String> cancelRegistration(
            @PathVariable Long id,
            Authentication authentication) {
        User user = requireStudent(authentication);
        String response = registrationService.cancelRegistration(user.getId(), id);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/profile")
    public ResponseEntity<StudentProfileDTO> createProfile(
            Authentication authentication,
            @RequestBody StudentProfileDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(profileService.createProfile(authentication.getName(), dto));
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentProfileDTO> updateProfile(
            Authentication authentication,
            @RequestBody StudentProfileDTO dto) {
        return ResponseEntity.ok(
                profileService.updateProfile(authentication.getName(), dto));
    }

    @GetMapping("/profile")
    public ResponseEntity<StudentProfileDTO> getProfile(
            Authentication authentication) {
        return ResponseEntity.ok(
                profileService.getProfile(authentication.getName()));
    }

    private User requireStudent(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByusername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User Not Found"));
    }
}
