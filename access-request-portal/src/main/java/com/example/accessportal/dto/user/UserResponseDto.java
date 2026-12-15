package com.example.accessportal.dto.user;

import com.example.accessportal.model.enums.Role;

/** Safe user view - passwordHash is intentionally NOT included. */
public record UserResponseDto(
        String id,
        String name,
        String email,
        Role role,
        boolean active) {
}