package com.example.accessportal.mapper;

import com.example.accessportal.dto.request.AccessRequestResponseDto;
import com.example.accessportal.dto.user.UserResponseDto;
import com.example.accessportal.model.AccessRequest;
import com.example.accessportal.model.User;

/** Converts MongoDB documents (model) into safe API responses (dto). */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserResponseDto user(User u) {
        return new UserResponseDto(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole(),
                Boolean.TRUE.equals(u.getActive()));
    }

    public static AccessRequestResponseDto accessRequest(AccessRequest r) {
        return new AccessRequestResponseDto(
                r.getId(),
                r.getRequesterId(),
                r.getRequesterName(),
                r.getRequesterEmail(),
                r.getResourceName(),
                r.getAccessLevel(),
                r.getJustification(),
                r.getStatus(),
                r.getReviewedById(),
                r.getReviewedByName(),
                r.getReviewComment(),
                r.getReviewedAt(),
                r.getCreatedAt(),
                r.getUpdatedAt());
    }
}