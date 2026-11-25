package com.KYC.project.controller;

import com.KYC.project.dto.EventCreateDTO;
import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.entity.User;
import com.KYC.project.repository.UserRepository;
import com.KYC.project.service.OrganizerEventService;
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


    @GetMapping
   public ResponseEntity<List<EventResponseDTO>>  getMyEvents(
           Authentication authentication){
        String username=authentication.getName();
        User user=userRepository.findByusername(username)
                .orElseThrow(()-> new RuntimeException(
                        "User Not Found "));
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



}
