import api from './client.js';
import { getCreatedAt } from '../config/requestFields.js';

const body = (res) => res.data;

// Accepts [..], { data: [..] }, { data: { content: [..] } } or { content: [..] }
function toList(payload) {
  const d = payload?.data ?? payload;
  if (Array.isArray(d)) return d;
  if (Array.isArray(d?.content)) return d.content;
  if (Array.isArray(d?.items)) return d.items;
  return [];
}

const newestFirst = (list) =>
  [...list].sort((a, b) => new Date(getCreatedAt(b) ?? 0) - new Date(getCreatedAt(a) ?? 0));

export const auth = {
  csrf: () => api.get('/auth/csrf').then(body),
  login: (email, password) => api.post('/auth/login', { email, password }).then(body),
  register: ({ name, email, password }) => api.post('/auth/register', { name, email, password }).then(body),
  logout: () => api.post('/auth/logout').then(body),
  me: () => api.get('/users/me').then(body),
};

export const requests = {
  create: (payload) => api.post('/access-requests', payload).then(body),
  mine: () => api.get('/access-requests/my', { params: { page: 0, size: 100 } }).then((res) => newestFirst(toList(res.data))),
  all: () => api.get('/access-requests', { params: { page: 0, size: 100 } }).then((res) => newestFirst(toList(res.data))),
  get: (id) => api.get(`/access-requests/${id}`).then(body),
  approve: (id) => api.patch(`/access-requests/${id}/approve`, {}).then(body),
  reject: (id) => api.patch(`/access-requests/${id}/reject`, {}).then(body),
};