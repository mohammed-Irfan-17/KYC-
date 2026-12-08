package com.KYC.project.repository;

import com.KYC.project.entity.Event;
import com.KYC.project.entity.Registration;
import com.KYC.project.entity.RegistrationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration,Long> {

//    to avoid duplicate registrations
   List<Registration> findByUser_idAndRegistrationStatus(Long id, RegistrationStatus status);
    boolean existsByUser_IdAndEvent_Id(
            Long userId,
            Long eventId
    );
//    to get the registred-users
    List<Registration> findByEvent_IdAndRegistrationStatus(Long id,RegistrationStatus status);
    Registration findByUser_idAndEvent_id(Long user_id,Long event_id);
}
