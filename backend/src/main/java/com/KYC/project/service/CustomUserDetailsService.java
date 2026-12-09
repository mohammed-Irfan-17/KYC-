package com.KYC.project.service;

import com.KYC.project.controller.AuthController;
import com.KYC.project.entity.CustomUserDetails;
import com.KYC.project.entity.User;
import com.KYC.project.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    private static final Logger log =
            LoggerFactory.getLogger(CustomUserDetailsService.class);

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        // Measure username lookup
        long usernameStart = System.nanoTime();

        var userOptional = userRepository.findByusername(username);

        long usernameEnd = System.nanoTime();

        log.info("USERNAME_LOOKUP_TIME_MS: {}",
                (usernameEnd - usernameStart) / 1_000_000.0);

        // If username not found, check email
        if (userOptional.isEmpty()) {

            long emailStart = System.nanoTime();

            userOptional = userRepository.findByEmail(username);

            long emailEnd = System.nanoTime();

            log.info("EMAIL_LOOKUP_TIME_MS: {}",
                    (emailEnd - emailStart) / 1_000_000.0);
        }

        User user = userOptional.orElseThrow(
                () -> new UsernameNotFoundException("User Not Found")
        );

        return new CustomUserDetails(user);
    }
}
