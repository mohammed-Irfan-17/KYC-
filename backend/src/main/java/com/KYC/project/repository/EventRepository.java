package com.KYC.project.repository;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import javax.swing.text.html.parser.Entity;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<Event,Long> {

    List<Event> findAllByCreatedBy_Id(Long id);
    Optional<Event> findByIdAndCreatedBy_Id(Long eventId, Long userId);
}
