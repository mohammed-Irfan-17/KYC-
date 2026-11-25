package com.KYC.project.service;

import com.KYC.project.dto.EventCreateDTO;
import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.entity.*;
import com.KYC.project.repository.EventRepository;
import com.KYC.project.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@AllArgsConstructor
public class OrganizerEventService {

    private EventRepository eventRepository;
    private UserRepository userRepository;


    public EventResponseDTO addEvent(EventCreateDTO eventCreateDTO,
                                     User user) {
        Event createdEvent = mapToEvent(eventCreateDTO);
        createdEvent.setCreatedBy(user);
        createdEvent.setStatus(Status.PUBLISHED);
        createdEvent.setCreatedAt(LocalDateTime.now());
        Event event = eventRepository.save(createdEvent);
        EventResponseDTO responseDTO = mapToDTO(event);
        return responseDTO;
    }


    public List<EventResponseDTO> Myevents(Long id) {
        return eventRepository.findAllByCreatedBy_Id(id)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    public EventResponseDTO getEvent(Long event_id,Long userid){
        Optional<Event> isEventExist=eventRepository.findByIdAndCreatedBy_Id(event_id,userid);

        if(isEventExist.isEmpty())return null;
        Event event=isEventExist.get();
        return mapToDTO(event);
    }






//    DTO--> Event
    public Event mapToEvent(EventCreateDTO eventCreateDTO){
        Event event=new Event();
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
//    Event-->DTO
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
