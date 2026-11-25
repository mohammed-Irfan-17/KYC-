package com.KYC.project.service;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.entity.Event;
import com.KYC.project.repository.EventRepository;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@AllArgsConstructor
public class StudentEventService {
    private EventRepository eventRepository;

    public List<EventResponseDTO> getAllEvents(){
        List<Event> allevents=eventRepository.findAll();
        return allevents
                .stream()
                .map(this::mapToDTO).
                toList();
    }




    public EventResponseDTO mapToDTO(Event event){
        EventResponseDTO responseDTO=new EventResponseDTO();
        responseDTO.setId(event.getId());
        responseDTO.setName(event.getName());
        responseDTO.setDescription(event.getDescription());
        responseDTO.setShortDescription(event.getShortDescription());
        responseDTO.setEventType(event.getEventType());
        responseDTO.setLocation(event.getLocation());
        responseDTO.setStartTime(event.getStartTime());
        responseDTO.setEndTime(event.getEndTime());
        responseDTO.setRegisterDeadline(event.getRegisterDeadline());
        responseDTO.setMode(event.getMode());
        responseDTO.setStatus(event.getStatus());
        responseDTO.setOrganizerName(event.getCreatedBy().getUsername());
        responseDTO.setCreatedAt(event.getCreatedAt());
        return responseDTO;
    }
}
