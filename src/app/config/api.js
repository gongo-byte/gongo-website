import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:3000/api/v1/admin';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: attach admin session token and sanitize endpoint prefixes
apiClient.interceptors.request.use(
  (config) => {
    // Prevent duplicate `/admin` prefix when baseURL already ends with `/admin`
    const baseURL = config.baseURL || API_BASE_URL || '';
    if (baseURL.endsWith('/admin') || baseURL.endsWith('/admin/')) {
      if (config.url) {
        if (config.url.startsWith('/admin/')) {
          config.url = config.url.replace(/^\/admin/, '');
        } else if (config.url === '/admin') {
          config.url = '/';
        }
      }
    }

    // Attach server-issued Admin session token
    const token =
      localStorage.getItem('gongo_admin_token') ||
      localStorage.getItem('adminToken');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token.trim()}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: automatically rotate/refresh session or clear invalid session
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/verify-2fa') ||
      requestUrl.includes('/auth/resend-2fa') ||
      requestUrl.includes('/auth/google');

    // Only attempt session refresh / invalidation on protected resource endpoints, never on auth attempts
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      const currentToken =
        localStorage.getItem('gongo_admin_token') ||
        localStorage.getItem('adminToken');

      // Attempt backend session refresh if token exists and not already hitting refresh endpoint
      if (
        currentToken &&
        !requestUrl.includes('/auth/refresh')
      ) {
        try {
          const refreshRes = await axios.post(
            `${API_BASE_URL.replace(/\/+$/, '')}/auth/refresh`,
            {},
            {
              headers: {
                Authorization: `Bearer ${currentToken.trim()}`,
              },
            }
          );
          const newToken =
            refreshRes.data?.data?.token ||
            refreshRes.data?.data?.sessionToken ||
            refreshRes.data?.token;

          if (newToken) {
            localStorage.setItem('gongo_admin_token', newToken);
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          }
        } catch {
          // Session rotation failed, proceed with session invalidation
        }
      }

      // If refresh failed or was not possible, invalidate session and redirect to login
      localStorage.removeItem('gongo_admin_token');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('gongo_admin_user');
      sessionStorage.removeItem('gongo_pending_2fa');

      if (
        typeof window !== 'undefined' &&
        window.location.pathname !== '/login' &&
        window.location.pathname !== '/verify-2fa'
      ) {
        window.location.href = '/login';
      }
    }

    let message;
    if (!error.response && (error.code === 'ERR_NETWORK' || error.message === 'Network Error')) {
      message = 'Unable to connect to the administration server. Please verify your network connection and ensure the server is running.';
    } else {
      message =
        error.response?.data?.message ||
        error.response?.data?.error?.message ||
        error.message ||
        'An unexpected error occurred';
    }
    const err = new Error(message);
    err.status = error.response?.status || (error.request ? 0 : undefined);
    err.statusCode = error.response?.status;
    err.response = error.response;
    err.code = error.response?.data?.error?.code || error.code;
    return Promise.reject(err);
  }
);

export default apiClient;
