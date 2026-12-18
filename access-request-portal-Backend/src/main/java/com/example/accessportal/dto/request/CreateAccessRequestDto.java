package com.example.accessportal.dto.request;

import com.example.accessportal.model.enums.AccessLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Body of POST /api/access-requests. The requester is taken from the logged-in user, never from the body. */
public record CreateAccessRequestDto(
        @NotBlank @Size(max = 120) String resourceName,
        @NotNull AccessLevel accessLevel,
        @NotBlank @Size(max = 1000) String justification) {
}