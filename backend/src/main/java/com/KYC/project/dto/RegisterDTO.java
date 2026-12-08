package com.KYC.project.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class RegisterDTO {

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name must not exceed 100 characters")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Please enter a valid email address")
    @Size(max = 150, message = "Email must not exceed 150 characters")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(
            regexp = "^[0-9+\\-\\s()]{7,20}$",
            message = "Please enter a valid phone number"
    )
    private String phoneNumber;

    @NotBlank(message = "College is required")
    @Size(max = 150, message = "College must not exceed 150 characters")
    private String college;

    @NotBlank(message = "Year is required")
    @Size(max = 50, message = "Year must not exceed 50 characters")
    private String year;

    @NotBlank(message = "Reason to join is required")
    @Size(max = 1000, message = "Reason to join must not exceed 1000 characters")
    private String reasonToJoin;
}
