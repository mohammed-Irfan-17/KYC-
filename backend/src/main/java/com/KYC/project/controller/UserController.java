package com.KYC.project.controller;

import com.KYC.project.dto.UserRequestdto;
import com.KYC.project.dto.UserResponsedto;
import com.KYC.project.entity.User;
import com.KYC.project.service.UserService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@AllArgsConstructor
public class UserController {
    private UserService userService;

    @GetMapping("/hello")
    public String hello() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String username = authentication.getName();

        String role = authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.startsWith("ROLE_"))
                .findFirst()
                .orElse("UNKNOWN");

        return "Hello " + username + "you are "+role;
    }

    @PostMapping("/register")
    public String addUser(@RequestBody UserRequestdto userRequestdto){
        System.out.println(userRequestdto.getRole().getRolename());
       UserResponsedto userResponsedto = userService.addUser(userRequestdto);
    return "User added with Role "+userResponsedto.getRole().getRolename();
    }
}