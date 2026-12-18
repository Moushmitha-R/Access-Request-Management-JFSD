package com.example.accessportal.repository;

import com.example.accessportal.model.AccessRequest;
import com.example.accessportal.model.enums.RequestStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AccessRequestRepository extends MongoRepository<AccessRequest, String> {

    /** Used by the one-pending-request rule. */
    boolean existsByRequesterIdAndStatus(String requesterId, RequestStatus status);

    /** A REQUESTER's own requests. */
    Page<AccessRequest> findByRequesterId(String requesterId, Pageable pageable);

    /** APPROVER view filtered by status (findAll(Pageable) is inherited for "no filter"). */
    Page<AccessRequest> findByStatus(RequestStatus status, Pageable pageable);
}