package com.KYC.project.dto;

import com.KYC.project.entity.EventType;
import com.KYC.project.entity.Modes;
import jakarta.persistence.Column;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class EventUpdateDTO {


    private Long id;

//    @NotBlank(message = "Event name is required")
    @Size(max = 100)
    private String name;

//    @NotBlank(message = "Description is required")
    private String description;

    @Size(max = 200)
    private String shortDescription;

//    @NotNull(message = "Event type is required")
    private EventType eventType;

//    @NotBlank(message = "Location is required")
    private String location;

//    @NotNull(message = "Start time is required")
    private LocalDateTime startTime;

//    @NotNull(message = "End time is required")
    private LocalDateTime endTime;

//    @NotNull(message = "Registration deadline is required")
    private LocalDateTime registerDeadline;

//    @NotNull(message = "Event mode is required")
    private Modes mode;
}
