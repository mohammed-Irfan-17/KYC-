package com.KYC.project.service;

import com.KYC.project.dto.EventCreateDTO;
import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.dto.EventUpdateDTO;
import com.KYC.project.dto.organizer.AppliedUsersDTO;
import com.KYC.project.entity.*;
import com.KYC.project.repository.EventRepository;
import com.KYC.project.repository.RegistrationRepository;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@AllArgsConstructor
public class OrganizerEventService {

    private EventRepository eventRepository;
    private RegistrationRepository registrationRepository;
    private ImageUploadService imageUploadService;

    public EventResponseDTO addEvent(EventCreateDTO eventCreateDTO, User user) {
        Event createdEvent = mapToEvent(eventCreateDTO);
        createdEvent.setCreatedBy(user);
        createdEvent.setStatus(Status.PUBLISHED);
        createdEvent.setEventStatus(Event.resolveEventStatus(createdEvent));
        createdEvent.setCreatedAt(LocalDateTime.now());
        Event event = eventRepository.save(createdEvent);
        return mapToDTO(event);
    }

    public EventResponseDTO addDraftEvent(EventCreateDTO eventCreateDTO, User user) {
        Event createdEvent = mapToEvent(eventCreateDTO);
        createdEvent.setCreatedBy(user);
        createdEvent.setStatus(Status.DRAFT);
        createdEvent.setEventStatus(Event.resolveEventStatus(createdEvent));
        createdEvent.setCreatedAt(LocalDateTime.now());
        Event event = eventRepository.save(createdEvent);
        return mapToDTO(event);
    }

    public EventResponseDTO cancelEvent(Long eventId, User user) {
        Optional<Event> isEventExist =
                eventRepository.findByIdAndCreatedBy_Id(eventId, user.getId());
        if (isEventExist.isEmpty()) {
            return null;
        }

        Event event = isEventExist.get();
        event.setStatus(Status.CANCELLED);
        event.setEventStatus(EventStatus.CANCELLED);
        event.setUpdatedAt(LocalDateTime.now());
        Event saved = eventRepository.save(event);
        return mapToDTO(saved);
    }

    public List<EventResponseDTO> Myevents(Long id) {
        return eventRepository.findAllByCreatedBy_Id(id)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public EventResponseDTO getEvent(Long event_id, Long userid) {
        Optional<Event> isEventExist =
                eventRepository.findByIdAndCreatedBy_Id(event_id, userid);

        if (isEventExist.isEmpty()) {
            return null;
        }

        return mapToDTO(isEventExist.get());
    }

    public EventResponseDTO update(EventUpdateDTO updateDTO, User user) {
        Optional<Event> isEventExist =
                eventRepository.findByIdAndCreatedBy_Id(updateDTO.getId(), user.getId());
        if (isEventExist.isEmpty()) {
            return null;
        }

        Event event = isEventExist.get();
        event.setName(updateDTO.getName());
        event.setDescription(updateDTO.getDescription());
        event.setShortDescription(updateDTO.getShortDescription());
        event.setEventType(updateDTO.getEventType());
        event.setLocation(updateDTO.getLocation());
        event.setStartTime(updateDTO.getStartTime());
        event.setEndTime(updateDTO.getEndTime());
        event.setRegisterDeadline(updateDTO.getRegisterDeadline());
        event.setMode(updateDTO.getMode());
        event.setEventStatus(Event.resolveEventStatus(event));
        event.setUpdatedAt(LocalDateTime.now());
        Event eventresp = eventRepository.save(event);
        return mapToDTO(eventresp);
    }

    public EventResponseDTO uploadEventImage(
            Long eventId,
            MultipartFile file,
            User organizer) throws IOException {

        Event event = requireOwnedEvent(eventId, organizer);

        Map<String, String> uploaded = imageUploadService.uploadImage(
                file,
                "knowyourcampus/events"
        );

        String oldPublicId = event.getEventImagePublicId();

        event.setEventImageUrl(uploaded.get("imageUrl"));
        event.setEventImagePublicId(uploaded.get("publicId"));
        event.setUpdatedAt(LocalDateTime.now());
        Event saved = eventRepository.save(event);

        safelyDeleteCloudinaryImage(oldPublicId);

        return mapToDTO(saved);
    }

    public EventResponseDTO deleteEventImage(Long eventId, User organizer) {
        Event event = requireOwnedEvent(eventId, organizer);

        String publicId = event.getEventImagePublicId();
        String existingUrl = event.getEventImageUrl();
        if ((publicId == null || publicId.isBlank()) && (existingUrl == null || existingUrl.isBlank())) {
            return mapToDTO(event);
        }

        event.setEventImageUrl(null);
        event.setEventImagePublicId(null);
        event.setUpdatedAt(LocalDateTime.now());
        Event saved = eventRepository.save(event);

        safelyDeleteCloudinaryImage(publicId);

        return mapToDTO(saved);
    }

    public List<AppliedUsersDTO> getRegisteredUsers(Long event_id, User organizer) {
        Event event = eventRepository.findById(event_id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Event not found"
                ));

        if (!event.getCreatedBy().getId().equals(organizer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not authorized to view these applicants"
            );
        }

        List<Registration> registrations =
                registrationRepository.findByEvent_IdAndRegistrationStatus(
                        event_id, RegistrationStatus.REGISTERED);

        return registrations.stream()
                .map(this::mapToAppliedDto)
                .toList();
    }

    private Event requireOwnedEvent(Long eventId, User organizer) {
        return eventRepository.findByIdAndCreatedBy_Id(eventId, organizer.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Event not found or you do not own this event"
                ));
    }

    private void safelyDeleteCloudinaryImage(String publicId) {
        try {
            imageUploadService.deleteImage(publicId);
        } catch (IOException ignored) {
            // DB already updated; orphaned Cloudinary assets can be cleaned later
        }
    }

    public Event mapToEvent(EventCreateDTO eventCreateDTO) {
        Event event = new Event();
        event.setName(eventCreateDTO.getName());
        event.setDescription(eventCreateDTO.getDescription());
        event.setShortDescription(eventCreateDTO.getShortDescription());
        event.setEventType(eventCreateDTO.getEventType());
        event.setLocation(eventCreateDTO.getLocation());
        event.setStartTime(eventCreateDTO.getStartTime());
        event.setEndTime(eventCreateDTO.getEndTime());
        event.setRegisterDeadline(eventCreateDTO.getRegisterDeadline());
        event.setMode(eventCreateDTO.getMode());
        return event;
    }

    public EventResponseDTO mapToDTO(Event event) {
        return EventResponseDTO.fromEvent(event);
    }

    public AppliedUsersDTO mapToAppliedDto(Registration registration) {
        User user = registration.getUser();
        String name = registration.getName();
        if (name == null || name.isBlank()) {
            name = user != null ? user.getUsername() : "";
        }
        String email = registration.getEmail();
        if (email == null || email.isBlank()) {
            email = user != null ? user.getEmail() : "";
        }

        return new AppliedUsersDTO(
                name,
                email,
                registration.getPhoneNumber(),
                registration.getCollege(),
                registration.getYear(),
                registration.getReasonToJoin()
        );
    }
}
