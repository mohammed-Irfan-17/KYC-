package com.KYC.project.dto;


import com.KYC.project.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.StringReader;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class UserResponsedto {
    private String usrename;
    private String email;
    private Role role;
}
