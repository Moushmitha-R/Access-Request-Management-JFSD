package com.example.accessportal.service;

import com.example.accessportal.dto.common.PageResponseDto;
import com.example.accessportal.dto.request.AccessRequestResponseDto;
import com.example.accessportal.dto.request.CreateAccessRequestDto;
import com.example.accessportal.dto.request.ReviewDecisionDto;
import com.example.accessportal.exception.ConflictException;
import com.example.accessportal.exception.ForbiddenException;
import com.example.accessportal.exception.ResourceNotFoundException;
import com.example.accessportal.mapper.DtoMapper;
import com.example.accessportal.model.AccessRequest;
import com.example.accessportal.model.User;
import com.example.accessportal.model.enums.RequestStatus;
import com.example.accessportal.model.enums.Role;
import com.example.accessportal.repository.AccessRequestRepository;
import com.example.accessportal.repository.UserRepository;
import com.example.accessportal.security.UserPrincipal;
import java.time.Instant;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

/** All access-request business rules live here. Controllers only pass HTTP input in. */
@Service
public class AccessRequestService {

    static final String PENDING_EXISTS_MESSAGE =
            "You already have a pending access request. Wait for it to be approved or rejected before submitting another";

    private final AccessRequestRepository requests;
    private final UserRepository users;

    public AccessRequestService(AccessRequestRepository requests, UserRepository users) {
        this.requests = requests;
        this.users = users;
    }

    // ------------------------------------------------------------------ REQUESTER

    /** CRITICAL RULE: a user can have only one PENDING request at any given time. */
    public AccessRequestResponseDto create(CreateAccessRequestDto dto, UserPrincipal principal) {
        User user = activeUser(principal.getId());
        requireRole(user, Role.REQUESTER);

        // Rule check #1 - readable error for the normal case
        if (requests.existsByRequesterIdAndStatus(user.getId(), RequestStatus.PENDING)) {
            throw new ConflictException(PENDING_EXISTS_MESSAGE);
        }

        Instant now = Instant.now();
        AccessRequest r = new AccessRequest();
        r.setRequesterId(user.getId());                 // from the JWT user, never from the body
        r.setRequesterName(user.getName());
        r.setRequesterEmail(user.getEmail());
        r.setResourceName(dto.resourceName().trim());
        r.setAccessLevel(dto.accessLevel());
        r.setJustification(dto.justification().trim());
        r.setStatus(RequestStatus.PENDING);
        r.setCreatedAt(now);
        r.setUpdatedAt(now);

        try {
            return DtoMapper.accessRequest(requests.save(r));
        } catch (DuplicateKeyException e) {
            // Rule check #2 - the partial unique index fired because two submissions raced each other
            throw new ConflictException(PENDING_EXISTS_MESSAGE);
        }
    }

    /** A REQUESTER sees only their own requests, newest first. */
    public PageResponseDto<AccessRequestResponseDto> listMine(UserPrincipal principal, Integer page, Integer size) {
        User user = activeUser(principal.getId());
        requireRole(user, Role.REQUESTER);
        return toPage(requests.findByRequesterId(user.getId(), pageable(page, size)));
    }

    // ------------------------------------------------------------------ APPROVER

    /** An APPROVER sees every request; optional status filter. */
    public PageResponseDto<AccessRequestResponseDto> listAll(RequestStatus status, UserPrincipal principal,
                                                             Integer page, Integer size) {
        User user = activeUser(principal.getId());
        requireRole(user, Role.APPROVER);
        Pageable pageable = pageable(page, size);
        Page<AccessRequest> result = status == null
                ? requests.findAll(pageable)
                : requests.findByStatus(status, pageable);
        return toPage(result);
    }

    /** approve = true -> APPROVED, approve = false -> REJECTED. Only a PENDING request can be decided. */
    public AccessRequestResponseDto decide(String id, ReviewDecisionDto dto, UserPrincipal principal,
                                           boolean approve) {
        User approver = activeUser(principal.getId());
        requireRole(approver, Role.APPROVER);

        AccessRequest r = find(id);
        if (r.getStatus() != RequestStatus.PENDING) {
            throw new ConflictException("This request is already " + r.getStatus()
                    + ". Only PENDING requests can be approved or rejected");
        }

        Instant now = Instant.now();
        r.setStatus(approve ? RequestStatus.APPROVED : RequestStatus.REJECTED);
        r.setReviewedById(approver.getId());
        r.setReviewedByName(approver.getName());
        r.setReviewComment(dto == null || dto.comment() == null ? null : dto.comment().trim());
        r.setReviewedAt(now);
        r.setUpdatedAt(now);
        return DtoMapper.accessRequest(requests.save(r));
    }

    // ------------------------------------------------------------------ both roles

    /** REQUESTER: only their own request. APPROVER: any request. */
    public AccessRequestResponseDto getOne(String id, UserPrincipal principal) {
        User user = activeUser(principal.getId());
        AccessRequest r = find(id);
        if (user.getRole() == Role.REQUESTER && !user.getId().equals(r.getRequesterId())) {
            throw new ForbiddenException("You can only view your own access requests");
        }
        return DtoMapper.accessRequest(r);
    }

    // ------------------------------------------------------------------ helpers

    private Pageable pageable(Integer page, Integer size) {
        int p = page == null ? 0 : Math.max(0, page);
        int n = size == null ? 20 : Math.min(100, Math.max(1, size));
        return PageRequest.of(p, n, Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    private PageResponseDto<AccessRequestResponseDto> toPage(Page<AccessRequest> page) {
        return new PageResponseDto<>(
                page.getContent().stream().map(DtoMapper::accessRequest).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast());
    }

    /** Reloads the caller from MongoDB so the role / active flag are always current. */
    private User activeUser(String id) {
        User user = users.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!Boolean.TRUE.equals(user.getActive())) {
            throw new ForbiddenException("User is inactive");
        }
        return user;
    }

    private AccessRequest find(String id) {
        return requests.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Access request not found"));
    }

    private void requireRole(User user, Role required) {
        if (user.getRole() != required) {
            throw new ForbiddenException(required + " role required");
        }
    }
}