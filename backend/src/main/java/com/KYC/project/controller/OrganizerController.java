package com.KYC.project.controller;

import com.KYC.project.dto.EventCreateDTO;
import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.dto.EventUpdateDTO;
import com.KYC.project.dto.OrganizerProfileDTO;
import com.KYC.project.dto.organizer.AppliedUsersDTO;
import com.KYC.project.entity.Event;
import com.KYC.project.entity.User;
import com.KYC.project.repository.UserRepository;
import com.KYC.project.service.OrganizerEventService;
import com.KYC.project.service.OrganizerProfileService;
import com.nimbusds.jose.crypto.opts.UserAuthenticationRequired;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/organizer")
@AllArgsConstructor
public class OrganizerController {

    private OrganizerEventService eventService;
    private UserRepository userRepository;
    private OrganizerProfileService profileService;

    @GetMapping("/hello")
    public ResponseEntity<String> hello(){
        return ResponseEntity.ok("Hello Organizer");
    }

    @PostMapping
    public ResponseEntity<EventResponseDTO> addEvent(
            @RequestBody EventCreateDTO eventCreateDTO,
            Authentication authentication){
        String username= authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(()->
                        new RuntimeException(
                                "Organizer not Found"
                        ));
        EventResponseDTO responseDTO= eventService.addEvent(eventCreateDTO,user);
        return ResponseEntity.ok(responseDTO);
    }

    @PostMapping("/draft")
    public ResponseEntity<EventResponseDTO> addDraftEvent(
            @RequestBody EventCreateDTO eventCreateDTO,
            Authentication authentication){
        String username= authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(()->
                        new RuntimeException(
                                "Organizer not Found"
                        ));
        EventResponseDTO responseDTO= eventService.addDraftEvent(eventCreateDTO,user);
        return ResponseEntity.ok(responseDTO);
    }

    @PostMapping("/cancel/{id}")
    public ResponseEntity<EventResponseDTO> cancelEvent(
            @PathVariable Long id,
            Authentication authentication){
        String username= authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(()->new RuntimeException("User Not found"));

        EventResponseDTO responseDTO=eventService.cancelEvent(id,user);
        if(responseDTO==null) throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Event not Found"
        );
        return ResponseEntity.ok(responseDTO);
    }

    @GetMapping
   public ResponseEntity<List<EventResponseDTO>>  getMyEvents(
           Authentication authentication){
        String username=authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(()-> new RuntimeException(
                        "User Not Found"));
     List<EventResponseDTO> responseDTOList=eventService.Myevents(user.getId());
        return ResponseEntity.ok(responseDTOList);
   }
   @GetMapping("/{id}")
   public ResponseEntity<Object> getEvent(
           @PathVariable Long id,
           Authentication authentication){
        String username = authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(()-> new RuntimeException(
                        "User not Found"
                ));
       EventResponseDTO event=eventService.getEvent(id,user.getId());
       if(event==null)
           throw new ResponseStatusException(
                   HttpStatus.NOT_FOUND,
                   "event not exist");
       return ResponseEntity.ok(event);
   }
//   updating his own event
    @PutMapping
    public ResponseEntity<EventResponseDTO> updateEvent(
            @RequestBody EventUpdateDTO updateDTO,
            Authentication authentication){
        String username= authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(
                        ()->new RuntimeException(
                                "User Not found"
                        ));

        EventResponseDTO responseDTO=eventService.update(updateDTO,user);
         if(responseDTO==null) throw new ResponseStatusException(
                 HttpStatus.NOT_FOUND,
                 "Event not Found"
         );
         return ResponseEntity.ok(responseDTO);
    }

    @PostMapping("/applicants/{id}")
    public List<AppliedUsersDTO> getApllicants(
            @PathVariable Long id,
            Authentication authentication){
        String username= authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(
                        ()->new RuntimeException(
                                "User Not found"));
       List<AppliedUsersDTO> allAppliedUsers = eventService.getRegisteredUsers(id,user);
       return allAppliedUsers;
    }
    @PostMapping("/profile")
    public ResponseEntity<OrganizerProfileDTO> createProfile(
            Authentication authentication,
            @RequestBody OrganizerProfileDTO dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(profileService.createProfile(
                        authentication.getName(), dto));
    }

    @PutMapping("/profile")
    public ResponseEntity<OrganizerProfileDTO> updateProfile(
            Authentication authentication,
            @RequestBody OrganizerProfileDTO dto) {
        return ResponseEntity.ok(
                profileService.updateProfile(
                        authentication.getName(), dto));
    }

    @GetMapping("/profile")
    public ResponseEntity<OrganizerProfileDTO> getProfile(
            Authentication authentication) {
        return ResponseEntity.ok(
                profileService.getProfile(authentication.getName()));
    }




}
