package com.KYC.project.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Drafts may leave most fields empty; publish flow validates required values.
    @Column(nullable = true, length = 100)
    private String name;

    @Column(nullable = true, length = 200)
    private String shortDescription;

    @Column(nullable = true, columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private EventType eventType;

    @Size(max = 255)
    @Column(name = "location", nullable = true)
    private String location;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(nullable = true)
    private LocalDateTime startTime;

    @Column(nullable = true)
    private LocalDateTime endTime;

    @Column(nullable = true)
    private LocalDateTime registerDeadline;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private EventStatus eventStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private Modes mode;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @ManyToMany(mappedBy = "savedEvents")
    private List<User> allstudents;

    private String eventImageUrl;

    private String eventImagePublicId;

    @PrePersist
    @PreUpdate
    public void syncEventStatus() {
        this.eventStatus = resolveEventStatus(this);
    }

    public static EventStatus resolveEventStatus(Event event) {
        if (event.getStatus() == Status.CANCELLED) {
            return EventStatus.CANCELLED;
        }
        LocalDateTime now = LocalDateTime.now();
        if (event.getEndTime() != null && now.isAfter(event.getEndTime())) {
            return EventStatus.ENDED;
        }
        if (event.getStartTime() != null && !now.isBefore(event.getStartTime())) {
            return EventStatus.LIVE;
        }
        return EventStatus.UPCOMING;
    }
}
