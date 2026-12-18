# Access Request Management Portal (FSD-05)

A full-stack portal where users request access to resources and approvers review those requests. A REQUESTER registers, logs in, submits an access request and tracks its status. An APPROVER logs in, views all requests and approves or rejects them. Everything is stored in MongoDB, APIs are protected with JWT and role-based access control, and a user can have only one pending request at a time.

## Live links

| | URL |
|---|---|
| Frontend | `https://access-request-management.vercel.app` |
| Backend | `https://access-request-8sl0.onrender.com` |

## API endpoints

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| GET | `/api/auth/csrf` | Public | Set the XSRF-TOKEN cookie and return the token |
| POST | `/api/auth/register` | Public | Register a new REQUESTER |
| POST | `/api/auth/login` | Public | Log in, sets the JWT cookie |
| POST | `/api/auth/logout` | Logged in | Clear the JWT cookie |
| GET | `/api/users/me` | Logged in | Current user and role |
| POST | `/api/access-requests` | REQUESTER | Submit an access request (409 if one is already pending) |
| GET | `/api/access-requests/my` | REQUESTER | List own requests |
| GET | `/api/access-requests` | APPROVER | List all requests, optional `status` filter |
| GET | `/api/access-requests/{id}` | REQUESTER (own) or APPROVER | Get one request |
| PATCH | `/api/access-requests/{id}/approve` | APPROVER | PENDING to APPROVED |
| PATCH | `/api/access-requests/{id}/reject` | APPROVER | PENDING to REJECTED |
