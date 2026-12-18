package com.example.accessportal.model;

import com.example.accessportal.model.enums.AccessLevel;
import com.example.accessportal.model.enums.RequestStatus;
import java.time.Instant;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Maps to the "access_requests" collection.
 *
 * CRITICAL BUSINESS RULE - one PENDING request per user - is enforced twice:
 *   1. RequestService checks existsByRequesterIdAndStatus(...) and returns 409 Conflict.
 *   2. The partial UNIQUE index below makes MongoDB itself refuse a second PENDING document for the
 *      same requester, so two simultaneous submissions cannot both succeed.
 * The index only covers documents whose status is PENDING, so any number of APPROVED / REJECTED
 * requests per user is allowed.
 */
@Data
@NoArgsConstructor
@Document(collection = "access_requests")
@CompoundIndex(
        name = "one_pending_request_per_requester",
        def = "{'requesterId': 1, 'status': 1}",
        unique = true,
        partialFilter = "{ 'status': 'PENDING' }")
public class AccessRequest {

    @Id
    private String id;

    /** _id of the user who submitted the request (taken from the JWT, never from the request body). */
    @Indexed
    private String requesterId;
    private String requesterName;
    private String requesterEmail;

    // ---- details entered by the requester
    private String resourceName;
    private AccessLevel accessLevel;
    private String justification;

    private RequestStatus status = RequestStatus.PENDING;

    // ---- filled in when an APPROVER decides
    private String reviewedById;
    private String reviewedByName;
    private String reviewComment;
    private Instant reviewedAt;

    private Instant createdAt;
    private Instant updatedAt;

    /** Optimistic locking: two approvers deciding the same request at once -> one gets 409. */
    @Version
    private Long version;
}