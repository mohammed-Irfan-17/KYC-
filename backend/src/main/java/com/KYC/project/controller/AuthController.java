package com.KYC.project.controller;

import com.KYC.project.dto.LoginRequestdto;
import com.KYC.project.dto.LoginResponsedto;
import com.KYC.project.dto.UserRequestdto;
import com.KYC.project.dto.UserResponsedto;
import com.KYC.project.service.JwtService;
import com.KYC.project.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @PostMapping("/login")
    public LoginResponsedto login(
            @RequestBody LoginRequestdto loginRequestdto){
        Authentication authenticationRequest =
               UsernamePasswordAuthenticationToken.unauthenticated(
                       loginRequestdto.getUsername(),
                       loginRequestdto.getPassword()
               );
       Authentication authentication=authenticationManager.authenticate(authenticationRequest);
    String token =jwtService.generateToken(authentication);
    return new LoginResponsedto(token);
   }
    @PostMapping("/register")
    public String addUser(@RequestBody UserRequestdto userRequestdto){
        System.out.println(userRequestdto.getRole().getRolename());
        UserResponsedto userResponsedto = userService.addUser(userRequestdto);
        return "User added with Role "+userResponsedto.getRole().getRolename();
    }
}
