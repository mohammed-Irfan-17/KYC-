package com.KYC.project.controller;

import com.KYC.project.entity.Role;
import com.KYC.project.service.RoleService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/roles")
@AllArgsConstructor
public class RoleController {
    private RoleService roleService;

    @PostMapping
    public ResponseEntity<String> addRole(@RequestBody Role role){
        Role resp=roleService.addRole(role);
        return ResponseEntity.ok("Role added "+role.getRolename());
    }
}
