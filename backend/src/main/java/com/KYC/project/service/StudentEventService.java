package com.KYC.project.service;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.entity.Event;
import com.KYC.project.entity.User;
import com.KYC.project.repository.EventRepository;
import com.KYC.project.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@AllArgsConstructor
public class StudentEventService {
    private EventRepository eventRepository;
    private UserRepository userRepository;

    public List<EventResponseDTO> getAllEvents() {
        List<Event> allevents = eventRepository.findAll();
        return allevents
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public String saveEvent(Long event_id, User user) {
        Event event = eventRepository.findById(event_id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Event not Found"));

        if (user.getSavedEvents().contains(event)) {
            return "Event already saved";
        }
        user.getSavedEvents().add(event);
        userRepository.save(user);
        return "Event saved successfully";
    }

    public List<EventResponseDTO> getsavedEvents(User user) {
        return user.getSavedEvents()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public String unsaveEvent(Long event_id, User user) {
        Event event = eventRepository.findById(event_id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Event not found"));

        if (!user.getSavedEvents().contains(event)) {
            return "Event is not saved";
        }
        user.getSavedEvents().remove(event);
        userRepository.save(user);
        return "Event removed from saved events successfully";
    }

    public EventResponseDTO mapToDTO(Event event) {
        return EventResponseDTO.fromEvent(event);
    }
}
