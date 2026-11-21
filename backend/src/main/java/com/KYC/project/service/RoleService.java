package com.KYC.project.service;

import com.KYC.project.entity.Role;
import com.KYC.project.repository.RoleRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class RoleService {

    private RoleRepository roleRepository;


    public Role addRole(Role role){
       Role role1=roleRepository.save(role);
       return role1;
    }
}
