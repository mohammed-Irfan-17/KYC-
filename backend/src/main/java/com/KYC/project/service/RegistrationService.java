package com.KYC.project.service;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.dto.RegisterDTO;
import com.KYC.project.entity.Event;
import com.KYC.project.entity.EventStatus;
import com.KYC.project.entity.Registration;
import com.KYC.project.entity.RegistrationStatus;
import com.KYC.project.entity.Status;
import com.KYC.project.entity.User;
import com.KYC.project.repository.EventRepository;
import com.KYC.project.repository.RegistrationRepository;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

import static com.KYC.project.entity.RegistrationStatus.CANCELLED;
import static com.KYC.project.entity.RegistrationStatus.REGISTERED;

@Service
@AllArgsConstructor
public class RegistrationService {
    private RegistrationRepository registrationRepository;
    private EventRepository eventRepository;

    @Transactional
    public String register(Long id, User user, RegisterDTO registerDTO) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Event not found"
                ));

        if (event.getStatus() != Status.PUBLISHED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This event is not open for registration"
            );
        }

        if (Event.resolveEventStatus(event) == EventStatus.ENDED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This event has already ended"
            );
        }

        Registration existing =
                registrationRepository.findByUser_idAndEvent_id(user.getId(), event.getId());

        if (existing != null && existing.getRegistrationStatus() == REGISTERED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already registered for this event"
            );
        }

        Registration registration = existing != null ? existing : new Registration();
        registration.setEvent(event);
        registration.setUser(user);
        registration.setName(registerDTO.getName().trim());
        registration.setEmail(registerDTO.getEmail().trim());
        registration.setPhoneNumber(registerDTO.getPhoneNumber().trim());
        registration.setCollege(registerDTO.getCollege().trim());
        registration.setYear(registerDTO.getYear().trim());
        registration.setReasonToJoin(registerDTO.getReasonToJoin().trim());
        registration.setRegistrationStatus(REGISTERED);
        registration.setRegisteredAt(LocalDateTime.now());

        registrationRepository.save(registration);
        return "Event registered successfully";
    }

    @Transactional
    public String cancelRegistration(Long userId, Long eventId) {
        Registration registration =
                registrationRepository.findByUser_idAndEvent_id(userId, eventId);

        if (registration == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Event registration not found"
            );
        }

        if (registration.getRegistrationStatus() == CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration is already cancelled"
            );
        }

        if (registration.getEvent().getStatus() == Status.CANCELLED) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This event was already cancelled by the organizer"
            );
        }

        registration.setRegistrationStatus(CANCELLED);
        registrationRepository.save(registration);
        return "Event registration cancelled successfully";
    }

    public List<EventResponseDTO> getRegisteredEvents(Long id) {
        return getEventsByRegistrationStatus(id, REGISTERED);
    }

    public List<EventResponseDTO> getCancelledEvents(Long id) {
        return getEventsByRegistrationStatus(id, CANCELLED);
    }

    private List<EventResponseDTO> getEventsByRegistrationStatus(
            Long userId,
            RegistrationStatus status) {
        List<Registration> registrations =
                registrationRepository.findByUser_idAndRegistrationStatus(userId, status);

        return registrations.stream()
                .map(this::mapRegistrationToDTO)
                .toList();
    }

    private EventResponseDTO mapRegistrationToDTO(Registration registration) {
        EventResponseDTO responseDTO = EventResponseDTO.fromEvent(registration.getEvent());
        responseDTO.setRegistrationStatus(registration.getRegistrationStatus());
        return responseDTO;
    }

    public EventResponseDTO mapToDTO(Event event) {
        return EventResponseDTO.fromEvent(event);
    }
}
