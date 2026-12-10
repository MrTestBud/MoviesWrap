package com.lakshya.moviewrap.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.fasterxml.jackson.annotation.JsonIgnore;

import lombok.Data;

@Data
@Document(collection = "users")
public class User {

    public static final String ROLE_USER = "USER";
    public static final String ROLE_ADMIN = "ADMIN";

    @Id
    private String id;

    private String username;

    @JsonIgnore
    private String password;

    private String role = ROLE_USER;

    private List<String> watchlistMovieIds = new ArrayList<>();

    private Instant createdAt;

    public boolean isAdmin() {
        return ROLE_ADMIN.equals(role);
    }
}
