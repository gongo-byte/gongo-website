import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { ROUTES } from '../../constants/routes';
import { ShieldCheck, AlertCircle } from 'lucide-react';

export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const { handleOAuthCallback, isAuthenticated, pending2FA } = useAuth();
  const [statusMessage, setStatusMessage] = useState('Verifying administrator identity with Google...');
  const [errorMessage, setErrorMessage] = useState(null);
  const processedRef = useRef(false);

  useEffect(() => {
    // If already fully authenticated, redirect to Dashboard immediately
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD, { replace: true });
      return;
    }

    // If an OTP challenge is pending, redirect to 2FA page
    if (pending2FA) {
      navigate(ROUTES.VERIFY_2FA, { replace: true });
      return;
    }

    if (processedRef.current) return;
    processedRef.current = true;

    async function processCallback() {
      // Parse parameters from hash (#ticket=... or #error=...) or query string (?ticket=...)
      const hashStr = window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : '';
      const searchStr = window.location.search.startsWith('?')
        ? window.location.search.slice(1)
        : '';

      const hashParams = new URLSearchParams(hashStr);
      const searchParams = new URLSearchParams(searchStr);

      const ticket = hashParams.get('ticket') || searchParams.get('ticket');
      const error = hashParams.get('error') || searchParams.get('error');

      // Immediately scrub the sensitive hash from browser history
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }

      if (error) {
        handleOAuthCallback({ error });
        navigate(ROUTES.LOGIN, { replace: true });
        return;
      }

      if (ticket) {
        try {
          setStatusMessage('Authorizing administrator account and establishing session...');
          const result = await handleOAuthCallback({ ticket });

          if (result?.step === 'OTP_PENDING') {
            navigate(ROUTES.VERIFY_2FA, { replace: true });
          } else if (result?.step === 'AUTHENTICATED' || result?.token) {
            navigate(ROUTES.DASHBOARD, { replace: true });
          } else {
            navigate(ROUTES.DASHBOARD, { replace: true });
          }
        } catch (err) {
          const msg =
            err.response?.data?.message ||
            err.message ||
            'Google authentication verification failed.';
          setErrorMessage(msg);
          setTimeout(() => {
            navigate(ROUTES.LOGIN, { replace: true });
          }, 1800);
        }
        return;
      }

      // No ticket or error found: return to login
      navigate(ROUTES.LOGIN, { replace: true });
    }

    processCallback();
  }, [navigate, handleOAuthCallback, isAuthenticated, pending2FA]);

  return (
    <div className="min-h-screen bg-[#070A10] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-gray-900/80 border border-gray-800 rounded-xl p-8 text-center shadow-2xl backdrop-blur-sm">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 mb-5">
          <ShieldCheck className="w-7 h-7" />
        </div>

        <h2 className="text-xl font-bold text-white mb-2">
          Administrator Single Sign-On
        </h2>

        {errorMessage ? (
          <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 mt-4">
            <div className="w-6 h-6 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
            <p className="text-xs text-gray-400 font-medium">
              {statusMessage}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default OAuthCallbackPage;
