package com.KYC.project.dto;

import com.KYC.project.entity.Event;
import com.KYC.project.entity.EventStatus;
import com.KYC.project.entity.EventType;
import com.KYC.project.entity.Modes;
import com.KYC.project.entity.RegistrationStatus;
import com.KYC.project.entity.Status;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class EventResponseDTO {

    private Long id;

    private String name;

    private String description;

    private String shortDescription;

    private EventType eventType;

    private String location;

    private LocalDateTime startTime;

    private LocalDateTime endTime;

    private LocalDateTime registerDeadline;

    private Modes mode;

    private Status status;

    private EventStatus eventStatus;

    private RegistrationStatus registrationStatus;

    private String organizerName;

    private LocalDateTime createdAt;

    private String eventImageUrl;

    public static EventResponseDTO fromEvent(Event event) {
        EventResponseDTO responseDTO = new EventResponseDTO();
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
        responseDTO.setEventStatus(Event.resolveEventStatus(event));
        responseDTO.setOrganizerName(
                event.getCreatedBy() != null ? event.getCreatedBy().getUsername() : null
        );
        responseDTO.setCreatedAt(event.getCreatedAt());
        responseDTO.setEventImageUrl(event.getEventImageUrl());
        return responseDTO;
    }
}
