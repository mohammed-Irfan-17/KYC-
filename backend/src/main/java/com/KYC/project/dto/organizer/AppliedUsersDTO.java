package com.KYC.project.dto.organizer;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class AppliedUsersDTO {
    private String name;
    private String email;
    private String phoneNumber;
    private String college;
    private String year;
    private String reasonToJoin;
}
