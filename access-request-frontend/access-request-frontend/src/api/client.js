import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // relative on purpose: the Vite proxy or the host's redirect forwards it to the backend
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  timeout: 60000, // a sleeping free-tier server can take a while to wake up
});

// The backend rejects POST / PATCH / PUT / DELETE without the CSRF token (403).
// If the XSRF-TOKEN cookie does not exist yet, fetch it first.
const UNSAFE = ['post', 'put', 'patch', 'delete'];
api.interceptors.request.use(async (config) => {
  if (UNSAFE.includes(config.method) && !document.cookie.includes('XSRF-TOKEN=')) {
    await axios.get('/api/auth/csrf', { withCredentials: true });
  }
  return config;
});

// client.js is not a component, so AuthContext gives it a function to call when the session ends.
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// A 401 from these URLs is not an expired session: wrong password, or nobody is logged in yet.
const NO_SESSION_URLS = ['/auth/', '/users/me'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const body = error.response?.data;
    const message =
      (typeof body === 'string' && body.length < 200 ? body : null) ||
      (body?.errors && Object.values(body.errors).join('. ')) || body?.message ||
      body?.error ||
      (status === 0 ? 'Cannot reach the server. Check that the backend is running (or waking up) and API_TARGET is correct.' : `Unexpected error (${status})`);

    const url = error.config?.url ?? '';
    if (status === 401 && !NO_SESSION_URLS.some((u) => url.startsWith(u))) {
      onUnauthorized('Your session has expired. Please log in again.');
    }

    const apiError = new Error(message);
    apiError.status = status;
    return Promise.reject(apiError);
  }
);

export default api;