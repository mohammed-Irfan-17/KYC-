package com.KYC.project.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class StudentProfileDTO {

    private String fullName;
    private String email;
    private String phoneNumber;
    private String profileImageUrl;
    private String bio;

    private String collegeName;
    private String department;
    private Integer yearOfStudy;

    private String githubUrl;
    private String linkedinUrl;
    private String skils;
}
