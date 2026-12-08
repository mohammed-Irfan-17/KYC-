
package com.KYC.project.repository;

import com.KYC.project.entity.OrganizerProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrganizerProfileRepository
        extends JpaRepository<OrganizerProfile, Long> {

    Optional<OrganizerProfile> findByUser_Id(Long userId);

    boolean existsByUser_Id(Long userId);
}
