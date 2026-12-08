package com.KYC.project.controller;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.entity.User;
import com.KYC.project.repository.UserRepository;
import com.KYC.project.service.OrganizerEventService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/organizer/events")
public class EventImageController {

    private final OrganizerEventService eventService;
    private final UserRepository userRepository;

    public EventImageController(
            OrganizerEventService eventService,
            UserRepository userRepository) {
        this.eventService = eventService;
        this.userRepository = userRepository;
    }

    @PostMapping("/{eventId}/image")
    public ResponseEntity<?> uploadEventImage(
            @PathVariable Long eventId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        User organizer = requireOrganizer(authentication);

        try {
            EventResponseDTO updated = eventService.uploadEventImage(
                    eventId,
                    file,
                    organizer
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Event image uploaded successfully",
                    "eventImageUrl", nullToEmpty(updated.getEventImageUrl()),
                    "event", updated
            ));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
        } catch (IllegalStateException ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, ex.getMessage());
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not upload event image"
            );
        }
    }

    @DeleteMapping("/{eventId}/image")
    public ResponseEntity<?> deleteEventImage(
            @PathVariable Long eventId,
            Authentication authentication) {

        User organizer = requireOrganizer(authentication);

        EventResponseDTO updated = eventService.deleteEventImage(eventId, organizer);

        return ResponseEntity.ok(Map.of(
                "message", "Event image deleted successfully",
                "eventImageUrl", nullToEmpty(updated.getEventImageUrl()),
                "event", updated
        ));
    }

    private User requireOrganizer(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }

        return userRepository.findByusername(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Organizer not found"
                ));
    }

    private String nullToEmpty(String value) {
        return value == null ? "" : value;
    }
}
