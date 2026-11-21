package com.KYC.project.service;

import com.KYC.project.dto.UserRequestdto;
import com.KYC.project.dto.UserResponsedto;
import com.KYC.project.entity.Role;
import com.KYC.project.entity.User;
import com.KYC.project.repository.RoleRepository;
import com.KYC.project.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@AllArgsConstructor
public class UserService {
    private UserRepository userRepository;
    private RoleRepository roleRepository;

   public UserResponsedto addUser(UserRequestdto userRequestdto){
     User newUser=mapToUser(userRequestdto);
       User resp=userRepository.save(newUser);
       return mapToDto(resp);
   }



//   dtto--> User
    public User mapToUser(UserRequestdto userRequestdto){
       User newUser=new User();
        Role role = roleRepository.findByRolename(userRequestdto.getRole().getRolename())
                .orElseThrow(() -> new RuntimeException("Role not found"));
        newUser.setRole(role);
        newUser.setPassword(userRequestdto.getPassword());
        newUser.setUsername(userRequestdto.getUsername());
        newUser.setEmail(userRequestdto.getEmail());
        newUser.setCreatedAt(LocalDateTime.now());
        return newUser;
    }

//    User-->DTO
    public UserResponsedto mapToDto(User user){
        UserResponsedto userResponsedto=new UserResponsedto();
        userResponsedto.setUsrename(user.getUsername());
        userResponsedto.setEmail(user.getEmail());
        userResponsedto.setRole(user.getRole());
        return userResponsedto;
    }

}
