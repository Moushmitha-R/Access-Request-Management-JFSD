package com.example.accessportal.dto.request;

import com.example.accessportal.model.enums.AccessLevel;
import com.example.accessportal.model.enums.RequestStatus;
import java.time.Instant;

/** What every /api/access-requests endpoint returns for one request. */
public record AccessRequestResponseDto(
        String id,
        String requesterId,
        String requesterName,
        String requesterEmail,
        String resourceName,
        AccessLevel accessLevel,
        String justification,
        RequestStatus status,
        String reviewedById,
        String reviewedByName,
        String reviewComment,
        Instant reviewedAt,
        Instant createdAt,
        Instant updatedAt) {
}