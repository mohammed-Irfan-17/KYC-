
package com.KYC.project.dto;

import com.KYC.project.entity.EventType;
import com.KYC.project.entity.Modes;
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

    private String organizerName;

    private LocalDateTime createdAt;

}
