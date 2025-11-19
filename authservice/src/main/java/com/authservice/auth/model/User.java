package com.authservice.auth.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String username;
    private String password;

    private String contact;     // email or mobile number
    private String fullName;
    private String birthdate;
    private String gender;      // Male, Female, Non-binary, etc.
    private Double height;      
    private Double weight;      
    private String units;       // "metric" or "imperial"
}
