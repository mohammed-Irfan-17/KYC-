package com.KYC.project.service;

import com.KYC.project.dto.UserRequestdto;
import com.KYC.project.dto.UserResponsedto;
import com.KYC.project.entity.Role;
import com.KYC.project.entity.User;
import com.KYC.project.repository.RoleRepository;
import com.KYC.project.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
@AllArgsConstructor
public class UserService {
    private UserRepository userRepository;
    private RoleRepository roleRepository;
    private StudentProfileService studentProfileService;
    private OrganizerProfileService organizerProfileService;
    private PasswordEncoder passwordEncoder;

    @Transactional
    public UserResponsedto addUser(UserRequestdto userRequestdto) {
        String username = userRequestdto.getUsername() != null ? userRequestdto.getUsername().trim() : "";
        String email = userRequestdto.getEmail() != null ? userRequestdto.getEmail().trim() : "";
        String password = userRequestdto.getPassword() != null ? userRequestdto.getPassword() : "";

        if (username.isEmpty() || email.isEmpty() || password.isEmpty()
                || userRequestdto.getRole() == null || userRequestdto.getRole().getRolename() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email, password and role are required");
        }

        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this name/username already exists");
        }

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        userRequestdto.setUsername(username);
        userRequestdto.setEmail(email);

        User newUser = mapToUser(userRequestdto);
        User savedUser = userRepository.save(newUser);

        String roleName = savedUser.getRole().getRolename();
        if ("STUDENT".equalsIgnoreCase(roleName)) {
            studentProfileService.ensureProfileExists(savedUser);
        } else if ("ORGANIZER".equalsIgnoreCase(roleName)) {
            organizerProfileService.ensureProfileExists(savedUser);
        }

        return mapToDto(savedUser);
    }

    // dto --> User
    public User mapToUser(UserRequestdto userRequestdto) {
        User newUser = new User();
        Role role = roleRepository.findByRolename(userRequestdto.getRole().getRolename())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role not found"));
        newUser.setRole(role);
//        newUser.setPassword(userRequestdto.getPassword());
        newUser.setPassword(passwordEncoder.encode(userRequestdto.getPassword()));
        newUser.setUsername(userRequestdto.getUsername());
        newUser.setEmail(userRequestdto.getEmail());
        newUser.setCreatedAt(LocalDateTime.now());
        return newUser;
    }

    // User --> DTO
    public UserResponsedto mapToDto(User user) {
        UserResponsedto userResponsedto = new UserResponsedto();
        userResponsedto.setUsrename(user.getUsername());
        userResponsedto.setEmail(user.getEmail());
        userResponsedto.setRole(user.getRole());
        return userResponsedto;
    }
}
