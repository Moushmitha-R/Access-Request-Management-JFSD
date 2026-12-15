package com.example.accessportal.model;

import com.example.accessportal.model.enums.Role;
import java.time.Instant;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/** Maps to the "users" collection. Never return this class from a controller (it holds passwordHash). */
@Data
@NoArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;

    private Role role;

    private Boolean active = true;

    private Instant createdAt;
    private Instant updatedAt;
}