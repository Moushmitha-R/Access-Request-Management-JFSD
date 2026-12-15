package com.example.accessportal.controller;

import com.example.accessportal.dto.common.ApiResponse;
import com.example.accessportal.dto.common.PageResponseDto;
import com.example.accessportal.dto.request.AccessRequestResponseDto;
import com.example.accessportal.dto.request.CreateAccessRequestDto;
import com.example.accessportal.dto.request.ReviewDecisionDto;
import com.example.accessportal.model.enums.RequestStatus;
import com.example.accessportal.security.UserPrincipal;
import com.example.accessportal.service.AccessRequestService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Role-based access control at API level:
 *   @PreAuthorize rejects the wrong role with 403 before the method runs, and the service
 *   re-checks the role against MongoDB.
 */
@RestController
@RequestMapping("/api/access-requests")
@SecurityRequirement(name = "csrfToken")
public class AccessRequestController {

    private final AccessRequestService service;

    public AccessRequestController(AccessRequestService service) {
        this.service = service;
    }

    /** REQUESTER: submit a new access request (rejected with 409 if one is already PENDING). */
    @PostMapping
    @PreAuthorize("hasRole('REQUESTER')")
    public ResponseEntity<ApiResponse<AccessRequestResponseDto>> create(
            @Valid @RequestBody CreateAccessRequestDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Access request submitted", service.create(dto, principal)));
    }

    /** REQUESTER: my own requests with their current status. */
    @GetMapping("/my")
    @PreAuthorize("hasRole('REQUESTER')")
    public ApiResponse<PageResponseDto<AccessRequestResponseDto>> myRequests(
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "20") Integer size,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Your access requests", service.listMine(principal, page, size));
    }

    /** APPROVER: all requests, optional ?status=PENDING|APPROVED|REJECTED. */
    @GetMapping
    @PreAuthorize("hasRole('APPROVER')")
    public ApiResponse<PageResponseDto<AccessRequestResponseDto>> listAll(
            @RequestParam(required = false) RequestStatus status,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "20") Integer size,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Access requests", service.listAll(status, principal, page, size));
    }

    /** REQUESTER (own only) or APPROVER (any). */
    @GetMapping("/{id}")
    public ApiResponse<AccessRequestResponseDto> getOne(@PathVariable String id,
                                                        @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Access request", service.getOne(id, principal));
    }

    /** APPROVER: PENDING -> APPROVED. */
    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('APPROVER')")
    public ApiResponse<AccessRequestResponseDto> approve(
            @PathVariable String id,
            @Valid @RequestBody(required = false) ReviewDecisionDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Access request approved", service.decide(id, dto, principal, true));
    }

    /** APPROVER: PENDING -> REJECTED. */
    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasRole('APPROVER')")
    public ApiResponse<AccessRequestResponseDto> reject(
            @PathVariable String id,
            @Valid @RequestBody(required = false) ReviewDecisionDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Access request rejected", service.decide(id, dto, principal, false));
    }
}