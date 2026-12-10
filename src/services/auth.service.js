import { apiClient } from '../app/config/api';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:3000/api/v1/admin';

export const authService = {
  /**
   * Primary administrator login via email or 10-digit mobile number + password.
   *
   * @param {{ identifier: string, password: string }} credentials
   * @returns {Promise<{
   *   step: 'AUTHENTICATED' | 'OTP_PENDING',
   *   tokenType?: string,
   *   token?: string,
   *   sessionToken?: string,
   *   expiresAt?: string,
   *   passwordChangeRequired?: boolean,
   *   user?: object,
   *   challengeId?: string,
   *   phoneMasked?: string,
   *   emailMasked?: string
   * }>}
   */
  login: async ({ identifier, password }) => {
    const res = await apiClient.post('/auth/login', { identifier, password });
    return res?.data !== undefined ? res.data : res;
  },

  /**
   * Step 1 alias matching legacy calling conventions
   */
  loginWithCredentials: async (identifier, password) => {
    return authService.login({ identifier, password });
  },

  /**
   * Queries Google OAuth configuration status.
   *
   * @returns {Promise<{ enabled: boolean }>}
   */
  getGoogleStatus: async () => {
    try {
      const res = await apiClient.get('/auth/google/status');
      const data = res?.data !== undefined ? res.data : res;
      return { enabled: Boolean(data?.enabled) };
    } catch (err) {
      const isNetwork = !err.response || err.code === 'ERR_NETWORK' || err.message?.includes('connect') || err.message === 'Network Error';
      return {
        enabled: false,
        error: isNetwork ? 'network_error' : 'unavailable',
        message: err.message,
      };
    }
  },

  /**
   * Constructs the absolute URL to initiate Google OAuth PKCE login flow.
   *
   * @returns {string}
   */
  getGoogleAuthUrl: () => {
    const cleanBase = (apiClient.defaults.baseURL || API_BASE_URL).replace(/\/+$/, '');
    return `${cleanBase}/auth/google`;
  },

  /**
   * Exchanges a one-time Google OAuth ticket for an active administrator session.
   *
   * @param {string} ticket
   * @returns {Promise<object>}
   */
  exchangeGoogleTicket: async (ticket) => {
    const res = await apiClient.post('/auth/google/exchange', { ticket });
    return res?.data !== undefined ? res.data : res;
  },

  /**
   * Verifies 2FA / SMS OTP challenge issued by the backend authentication policy.
   *
   * @param {{ tempToken?: string, sessionId?: string, challengeId?: string, otp: string }} params
   * @returns {Promise<object>}
   */
  verify2FA: async ({ tempToken, sessionId, challengeId, otp }) => {
    const token = tempToken || sessionId || challengeId;
    const res = await apiClient.post('/auth/verify-2fa', {
      tempToken: token,
      sessionId: token,
      challengeId: token,
      otp,
    });
    return res?.data !== undefined ? res.data : res;
  },

  /**
   * Dispatches a fresh OTP for an active challenge session.
   *
   * @param {{ tempToken?: string, sessionId?: string, challengeId?: string, identifier?: string }} params
   * @returns {Promise<object>}
   */
  resend2FA: async ({ tempToken, sessionId, challengeId, identifier } = {}) => {
    const token = tempToken || sessionId || challengeId;
    const res = await apiClient.post('/auth/resend-2fa', {
      tempToken: token,
      sessionId: token,
      challengeId: token,
      identifier,
    });
    return res?.data !== undefined ? res.data : res;
  },

  /**
   * Retrieves profile details and active session metadata for current administrator.
   *
   * @returns {Promise<{ user: object, session?: object }>}
   */
  getProfile: async () => {
    const res = await apiClient.get('/auth/me');
    return res?.data !== undefined ? res.data : res;
  },

  /**
   * Changes current administrator password.
   *
   * @param {{ currentPassword: string, newPassword: string }} payload
   * @returns {Promise<object>}
   */
  changePassword: async ({ currentPassword, newPassword }) => {
    const res = await apiClient.post('/auth/password/change', { currentPassword, newPassword });
    return res?.data !== undefined ? res.data : res;
  },

  /**
   * Revokes current administrator session.
   *
   * @returns {Promise<object>}
   */
  logout: async () => {
    const res = await apiClient.post('/auth/logout');
    return res?.data !== undefined ? res.data : res;
  },

  /**
   * Revokes all active sessions for current administrator.
   *
   * @returns {Promise<object>}
   */
  logoutAll: async () => {
    const res = await apiClient.post('/auth/logout-all');
    return res?.data !== undefined ? res.data : res;
  },
};

export default authService;
