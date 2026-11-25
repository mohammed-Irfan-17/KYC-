package com.KYC.project.controller;

import com.KYC.project.dto.EventResponseDTO;
import com.KYC.project.service.StudentEventService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/student")
@AllArgsConstructor
public class StudentController {
    private StudentEventService studentEventService;

//    @GetMapping("/hello")
//    public ResponseEntity<String> hello(){
//        return ResponseEntity.ok("Hello Student");
//    }

//    get All events
    @GetMapping
    public ResponseEntity<List<EventResponseDTO>> getAllEvents(
            Authentication authentication){
        List<EventResponseDTO> allevents=studentEventService.getAllEvents();
        return ResponseEntity.ok(allevents);
    }


}
