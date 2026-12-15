package com.example.accessportal.dto.request;

import jakarta.validation.constraints.Size;

/** Optional body of PATCH /api/access-requests/{id}/approve and /reject. */
public record ReviewDecisionDto(@Size(max = 1000) String comment) {
}