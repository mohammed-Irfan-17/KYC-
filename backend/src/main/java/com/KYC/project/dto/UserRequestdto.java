package com.KYC.project.dto;

import com.KYC.project.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class UserRequestdto {
    private String username;
    private String password;
    private String email;
    private Role role;
}
