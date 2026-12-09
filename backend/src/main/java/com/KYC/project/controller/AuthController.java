package com.KYC.project.controller;

import com.KYC.project.dto.LoginRequestdto;
import com.KYC.project.dto.LoginResponsedto;
import com.KYC.project.dto.UserRequestdto;
import com.KYC.project.dto.UserResponsedto;
import com.KYC.project.service.JwtService;
import com.KYC.project.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

    private static final Logger log =
            LoggerFactory.getLogger(AuthController.class);

    @PostMapping("/login")
    public LoginResponsedto login(
            @RequestBody LoginRequestdto loginRequestdto) {

        long totalStart = System.nanoTime();

        try {

            Authentication authenticationRequest =
                    UsernamePasswordAuthenticationToken.unauthenticated(
                            loginRequestdto.getUsername(),
                            loginRequestdto.getPassword()
                    );

            // Measure Spring Security authentication
            long authStart = System.nanoTime();

            Authentication authentication =
                    authenticationManager.authenticate(authenticationRequest);

            long authEnd = System.nanoTime();

            log.info("AUTHENTICATION_TIME_MS: {}",
                    (authEnd - authStart) / 1_000_000.0);

            // Measure JWT generation
            long jwtStart = System.nanoTime();

            String token = jwtService.generateToken(authentication);

            long jwtEnd = System.nanoTime();

            log.info("JWT_GENERATION_TIME_MS: {}",
                    (jwtEnd - jwtStart) / 1_000_000.0);

            return new LoginResponsedto(token);

        } finally {

            long totalEnd = System.nanoTime();

            log.info("LOGIN_TOTAL_SERVER_TIME_MS: {}",
                    (totalEnd - totalStart) / 1_000_000.0);
        }
    }
    @PostMapping("/register")
    public String addUser(@RequestBody UserRequestdto userRequestdto){
        System.out.println(userRequestdto.getRole().getRolename());
        UserResponsedto userResponsedto = userService.addUser(userRequestdto);
        return "User added with Role "+userResponsedto.getRole().getRolename();
    }
}
