export const ROLES = { REQUESTER: 'REQUESTER', APPROVER: 'APPROVER' };
export const STATUS = { PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED' };

// Each entry becomes a form input AND a table column.
// Change `name` to match the field names of your backend model.
export const REQUEST_FIELDS = [
  { name: 'resourceName', label: 'Resource / System', type: 'text', required: true, placeholder: 'e.g. Production database' },
  { name: 'accessLevel', label: 'Access level', type: 'select', required: true, options: ['READ', 'WRITE', 'ADMIN'] },
  { name: 'justification', label: 'Justification', type: 'textarea', required: true, placeholder: 'Why do you need this access?' },
];

// Helpers that tolerate different backend shapes (SQL id vs Mongo _id, nested user, ...)
export const getId = (r) => r.id ?? r._id;
export const getStatus = (r) => String(r.status ?? '').toUpperCase();
export const getCreatedAt = (r) => r.createdAt ?? r.created_at ?? r.requestedAt ?? r.submittedAt;
export const getRequesterName = (r) =>
  r.requesterName ?? r.requester?.name ?? r.user?.name ?? r.userName ?? r.createdBy?.name ?? r.requester?.email ?? r.user?.email ?? '—';