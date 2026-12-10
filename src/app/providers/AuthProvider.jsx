import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../../services/auth.service';

const AuthContext = createContext(null);

export const OAUTH_ERROR_MESSAGES = {
  account_not_authorized: "You're not an admin user. Please log in as an admin.",
  no_admin_account: "You're not an admin user. Please log in as an admin.",
  not_admin_role: "You're not an admin user. Please log in as an admin.",
  account_disabled: 'This administrator account is deactivated. Please contact your system administrator.',
  email_not_verified: 'Your Google email address is not verified by Google. Please verify your email with Google and try again.',
  invalid_state: 'The Google sign-in session was interrupted or expired. Please try again.',
  access_denied: 'Google sign-in was canceled or access was denied.',
  redirect_uri_mismatch: 'Google OAuth configuration error: redirect URI mismatch. Please verify Google Cloud Console credentials.',
  org_internal: 'Google Sign-In is restricted to internal organization members in Google Cloud Console.',
  SERVICE_UNAVAILABLE: 'Google sign-in service is temporarily unavailable. Please try again later or log in with password.',
  temporarily_unavailable: 'Google sign-in service is temporarily unavailable. Please try again later or log in with password.',
  oauth_not_configured: 'Google sign-in is not configured on the server (missing GOOGLE_CLIENT_ID).',
  invalid_request: 'Invalid Google OAuth request parameters.',
  identity_already_linked: 'This Google account is already linked to another administrator.',
  google_verification_failed: 'Failed to verify Google identity. Please try again.',
};

// Module-level deduplication to prevent double-exchange in React 18 StrictMode
let inFlightTicketPromise = null;
let lastExchangedTicket = null;
let lastExchangeResult = null;

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('gongo_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('gongo_admin_token') || null);

  const [pending2FA, setPending2FA] = useState(() => {
    try {
      const saved = sessionStorage.getItem('gongo_pending_2fa');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);
  const [googleAuthStatus, setGoogleAuthStatus] = useState('loading'); // 'loading' | 'enabled' | 'disabled' | 'error'
  const [googleAuthEnabled, setGoogleAuthEnabled] = useState(false);
  const [oauthError, setOauthError] = useState(null);

  const clearOAuthError = useCallback(() => {
    setOauthError(null);
  }, []);

  /**
   * Translates OAuth error codes to user-facing messages.
   * Strictly enforces: "You're not an admin user. Please log in as an admin." for unauthorized accounts.
   */
  const mapOAuthError = useCallback((code) => {
    if (!code) return 'Google authentication failed.';
    const normalized = String(code).trim();
    if (OAUTH_ERROR_MESSAGES[normalized]) {
      return OAUTH_ERROR_MESSAGES[normalized];
    }
    if (normalized.toLowerCase().includes('not_authorized') || normalized.toLowerCase().includes('not_admin')) {
      return "You're not an admin user. Please log in as an admin.";
    }
    return `Google authentication error: ${normalized}`;
  }, []);

  /**
   * Handles OAuth ticket or error callback from URL fragment or dedicated callback page.
   * Guarantees single execution across React 18 StrictMode double-mounts.
   */
  const handleOAuthCallback = useCallback(async ({ ticket, error }) => {
    if (error) {
      const mapped = mapOAuthError(error);
      setOauthError(mapped);
      return { success: false, error: mapped };
    }

    if (!ticket) {
      return { success: false, error: 'Missing ticket' };
    }

    // Dedup across React StrictMode
    if (ticket === lastExchangedTicket && lastExchangeResult) {
      return lastExchangeResult;
    }

    if (inFlightTicketPromise && ticket === lastExchangedTicket) {
      return inFlightTicketPromise;
    }

    lastExchangedTicket = ticket;
    inFlightTicketPromise = (async () => {
      try {
        const res = await authService.exchangeGoogleTicket(ticket);
        lastExchangeResult = res;

        if (res?.step === 'OTP_PENDING') {
          const pendingData = {
            sessionToken: res.sessionToken || res.challengeId || res.tempToken,
            identifier: res.identifier || res.emailMasked || 'Google Account',
            phoneMasked: res.phoneMasked || res.phone || null,
            emailMasked: res.emailMasked || null,
          };
          setPending2FA(pendingData);
          sessionStorage.setItem('gongo_pending_2fa', JSON.stringify(pendingData));
          return res;
        }

        if (res?.step === 'AUTHENTICATED' || res?.token) {
          const receivedToken = res.token || res.sessionToken;
          let receivedUser = res.user;

          setToken(receivedToken);
          localStorage.setItem('gongo_admin_token', receivedToken);

          if (!receivedUser && receivedToken) {
            try {
              const profileRes = await authService.getProfile();
              if (profileRes?.user) {
                receivedUser = profileRes.user;
              }
            } catch {
              // Retain fallback
            }
          }

          setAdmin(receivedUser);
          if (receivedUser) {
            localStorage.setItem('gongo_admin_user', JSON.stringify(receivedUser));
          }
          sessionStorage.removeItem('gongo_pending_2fa');
          setPending2FA(null);
          return res;
        }

        return res;
      } catch (err) {
        const rawCode =
          err.response?.data?.code ||
          err.response?.data?.error?.code ||
          err.message;
        const mapped = mapOAuthError(rawCode);
        setOauthError(mapped);
        throw new Error(mapped);
      } finally {
        inFlightTicketPromise = null;
      }
    })();

    return inFlightTicketPromise;
  }, [mapOAuthError]);

  // Initialize session verification, Google OAuth status, and check URL fragment
  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      // 1. Process URL hash if present (#ticket=... or #error=...)
      if (typeof window !== 'undefined') {
        const hash = window.location.hash || '';
        if (hash.startsWith('#') && hash.length > 1) {
          const params = new URLSearchParams(hash.slice(1));
          const ticket = params.get('ticket');
          const error = params.get('error');

          if (ticket || error) {
            // Strip the fragment immediately to prevent ticket exposure in browser history
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            try {
              await handleOAuthCallback({ ticket, error });
            } catch {
              // Error is set in state
            }
          }
        }
      }

      // 2. Query Google OAuth status from backend with resilient retry
      let retriesLeft = 2;
      async function queryStatus() {
        try {
          const statusRes = await authService.getGoogleStatus();
          if (isMounted) {
            if (statusRes.error === 'network_error') {
              if (retriesLeft > 0) {
                retriesLeft -= 1;
                setTimeout(queryStatus, 1500);
                return;
              }
              setGoogleAuthEnabled(false);
              setGoogleAuthStatus('error');
              return;
            }
            const isEnabled = Boolean(statusRes?.enabled);
            setGoogleAuthEnabled(isEnabled);
            setGoogleAuthStatus(isEnabled ? 'enabled' : 'disabled');
          }
        } catch {
          if (retriesLeft > 0 && isMounted) {
            retriesLeft -= 1;
            setTimeout(queryStatus, 1500);
          } else if (isMounted) {
            setGoogleAuthEnabled(false);
            setGoogleAuthStatus('error');
          }
        }
      }
      queryStatus();

      // 3. Verify active administrator session if a token exists
      const storedToken = localStorage.getItem('gongo_admin_token');
      if (storedToken) {
        try {
          const profileRes = await authService.getProfile();
          if (isMounted && profileRes?.user) {
            setAdmin(profileRes.user);
            localStorage.setItem('gongo_admin_user', JSON.stringify(profileRes.user));
          }
        } catch {
          if (isMounted) {
            setAdmin(null);
            setToken(null);
            localStorage.removeItem('gongo_admin_token');
            localStorage.removeItem('adminToken');
            localStorage.removeItem('gongo_admin_user');
          }
        }
      } else {
        if (isMounted) {
          setAdmin(null);
        }
      }

      if (isMounted) {
        setLoading(false);
      }
    }

    initAuth();

    return () => {
      isMounted = false;
    };
  }, [handleOAuthCallback]);

  /**
   * Primary administrator login via Email or 10-digit mobile + password.
   */
  const login = async (identifier, password) => {
    setOauthError(null);

    const res = await authService.login({
      identifier: identifier.trim(),
      password,
    });

    if (res?.step === 'OTP_PENDING') {
      const pendingData = {
        sessionToken: res.sessionToken || res.challengeId || res.tempToken,
        identifier: identifier.trim(),
        phoneMasked: res.phoneMasked || res.phone || null,
        emailMasked: res.emailMasked || (identifier.includes('@') ? identifier.trim() : null),
      };
      setPending2FA(pendingData);
      sessionStorage.setItem('gongo_pending_2fa', JSON.stringify(pendingData));
      return { success: true, step: 'OTP_PENDING', pendingData };
    }

    if (res?.step === 'AUTHENTICATED' || res?.token) {
      const receivedToken = res.token || res.sessionToken;
      let receivedUser = res.user;

      setToken(receivedToken);
      localStorage.setItem('gongo_admin_token', receivedToken);

      if (!receivedUser && receivedToken) {
        try {
          const profileRes = await authService.getProfile();
          if (profileRes?.user) {
            receivedUser = profileRes.user;
          }
        } catch {
          // Continue
        }
      }

      setAdmin(receivedUser);
      if (receivedUser) {
        localStorage.setItem('gongo_admin_user', JSON.stringify(receivedUser));
      }
      sessionStorage.removeItem('gongo_pending_2fa');
      setPending2FA(null);
      return { success: true, step: 'AUTHENTICATED', user: receivedUser };
    }

    throw new Error('Unexpected response format from authentication service.');
  };

  const loginStep1 = async (identifier, password) => {
    return login(identifier, password);
  };

  /**
   * Verifies 2FA / SMS OTP passcode against the active challenge session.
   */
  const verify2FA = async (otp) => {
    if (!pending2FA || !pending2FA.sessionToken) {
      throw new Error('No active verification challenge found. Please sign in again.');
    }

    const res = await authService.verify2FA({
      tempToken: pending2FA.sessionToken,
      sessionId: pending2FA.sessionToken,
      challengeId: pending2FA.sessionToken,
      otp: otp.trim(),
    });

    const receivedToken = res?.token || res?.sessionToken || res?.rawToken;
    let receivedUser = res?.user || res?.admin;

    if (!receivedToken) {
      throw new Error(res?.message || 'Verification failed. Missing session token.');
    }

    setToken(receivedToken);
    localStorage.setItem('gongo_admin_token', receivedToken);

    if (!receivedUser) {
      try {
        const profileRes = await authService.getProfile();
        if (profileRes?.user) {
          receivedUser = profileRes.user;
        }
      } catch {
        // Continue
      }
    }

    setAdmin(receivedUser);
    if (receivedUser) {
      localStorage.setItem('gongo_admin_user', JSON.stringify(receivedUser));
    }
    sessionStorage.removeItem('gongo_pending_2fa');
    setPending2FA(null);

    return { success: true, user: receivedUser };
  };

  /**
   * Dispatches a fresh OTP passcode for the current challenge session.
   */
  const resend2FA = async () => {
    if (!pending2FA || !pending2FA.sessionToken) {
      throw new Error('No active verification challenge found to resend code.');
    }

    return authService.resend2FA({
      tempToken: pending2FA.sessionToken,
      identifier: pending2FA.identifier,
    });
  };

  /**
   * Initiates Google OAuth Authorization Code + PKCE redirect.
   */
  const startGoogleLogin = () => {
    setOauthError(null);
    window.location.href = authService.getGoogleAuthUrl();
  };

  /**
   * Revokes current administrator session and clears client storage.
   */
  const logout = async () => {
    try {
      await authService.logout().catch(() => { });
    } finally {
      setAdmin(null);
      setToken(null);
      setPending2FA(null);
      setOauthError(null);
      localStorage.removeItem('gongo_admin_token');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('gongo_admin_user');
      sessionStorage.removeItem('gongo_pending_2fa');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        pending2FA,
        isAuthenticated: Boolean(token && admin),
        loading,
        googleAuthEnabled,
        googleAuthStatus,
        oauthError,
        clearOAuthError,
        handleOAuthCallback,
        login,
        loginStep1,
        verify2FA,
        resend2FA,
        startGoogleLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
