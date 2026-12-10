import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Lock, User, ArrowRight, ArrowLeft, ShieldCheck, Eye, EyeOff, AlertCircle, X } from 'lucide-react';
import { ROUTES } from '../../constants/routes';

export function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    login,
    isAuthenticated,
    pending2FA,
    googleAuthEnabled,
    googleAuthStatus,
    oauthError,
    clearOAuthError,
    startGoogleLogin,
  } = useAuth();

  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Redirect if an active 2FA / OTP challenge is pending
  useEffect(() => {
    if (pending2FA && !isAuthenticated) {
      navigate(ROUTES.VERIFY_2FA);
    }
  }, [pending2FA, isAuthenticated, navigate]);

  // Combined error message (form error or OAuth redirect failure)
  const activeError = formError || oauthError;

  const validateIdentifier = (val) => {
    const clean = val.trim();
    if (!clean) return 'Email address or mobile number is required';

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
    // Support standard Indian mobile number formats: 10-digit, or prefixed with 0, 91, or +91
    const isMobile = /^(?:\+91|91|0)?[6-9]\d{9}$/.test(clean.replace(/[\s-]/g, ''));

    if (!isEmail && !isMobile) {
      return 'Enter a valid email address (e.g. admin@gongo.com) or 10-digit mobile number';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    clearOAuthError();

    const idError = validateIdentifier(identifier);
    if (idError) {
      setFormError(idError);
      return;
    }

    if (!password) {
      setFormError('Please enter your administrator password');
      return;
    }

    try {
      setIsLoading(true);
      const res = await login(identifier, password);

      if (res?.step === 'OTP_PENDING') {
        navigate(ROUTES.VERIFY_2FA);
      } else if (res?.step === 'AUTHENTICATED' || res?.success) {
        navigate(ROUTES.DASHBOARD, { replace: true });
      }
    } catch (err) {
      let displayMsg;
      if (!err.response && (err.code === 'ERR_NETWORK' || err.message === 'Network Error' || err.status === 0)) {
        displayMsg = 'Unable to connect to the administration server. Please verify that the backend server is running and accessible.';
      } else {
        displayMsg =
          err.response?.data?.message ||
          err.response?.data?.error?.message ||
          err.message ||
          'Authentication failed. Please verify your credentials.';
      }
      setFormError(displayMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleClick = () => {
    setFormError('');
    clearOAuthError();

    if (googleAuthStatus === 'error') {
      setFormError('Unable to reach the administration server to initiate Google Sign-In. Please check your network connection.');
      return;
    }

    if (googleAuthStatus === 'disabled') {
      setFormError('Google Sign-In is unavailable because server OAuth configuration (GOOGLE_CLIENT_ID) is not configured.');
      return;
    }

    setIsGoogleLoading(true);
    startGoogleLogin();
  };

  return (
    <div>
      {/* Top back navigation */}
      <div className="mb-4">
        <button
          type="button"
          onClick={() => navigate(ROUTES.LANDING)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-brand-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to GONGO Overview</span>
        </button>
      </div>

      {/* Header section */}
      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold mb-2.5 border border-brand-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          Administrative Portal Access
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">
          Administrator Login
        </h3>
        <p className="text-xs text-gray-400 mt-1">
          Secure access to the GONGO administration portal.
        </p>
      </div>

      {/* Prominent Dismissible Error alert */}
      {activeError && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-start justify-between gap-2.5 animate-fadeIn"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
            <span className="leading-relaxed break-words">{activeError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setFormError('');
              clearOAuthError();
            }}
            className="text-rose-400/70 hover:text-rose-200 transition-colors p-0.5 flex-shrink-0 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Credentials Form */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email address or mobile number"
          type="text"
          placeholder="admin@gongo.com or 10-digit mobile"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            if (formError) setFormError('');
          }}
          icon={User}
          autoComplete="username"
          required
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter administrator password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (formError) setFormError('');
          }}
          icon={Lock}
          autoComplete="current-password"
          required
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-gray-200 focus:outline-none focus:text-brand-400 transition-colors p-1"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          }
        />

        <Button
          type="submit"
          className="w-full mt-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-2.5 shadow-lg shadow-brand-500/20"
          isLoading={isLoading}
          disabled={isLoading || isGoogleLoading || !identifier.trim() || !password.trim()}
          icon={ArrowRight}
        >
          Sign In
        </Button>
      </form>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-800" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[#111827] px-3 text-gray-500 font-semibold tracking-wider">
            OR
          </span>
        </div>
      </div>

      {/* Google OAuth Sign-in */}
      <div>
        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={isLoading || isGoogleLoading}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-gray-700 bg-gray-900/60 hover:bg-gray-800/80 text-gray-200 text-xs font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-sm"
        >
          {isGoogleLoading ? (
            <div className="w-4 h-4 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
          ) : (
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
          )}
          <span>
            {isGoogleLoading
              ? 'Connecting to Google...'
              : googleAuthStatus === 'loading'
                ? 'Continue with Google'
                : googleAuthEnabled
                  ? 'Continue with Google'
                  : googleAuthStatus === 'error'
                    ? 'Google Sign-In Connection Error'
                    : 'Google Sign-In Unavailable'}
          </span>
        </button>
        {googleAuthStatus === 'error' && (
          <p className="text-[11px] text-rose-400/80 text-center mt-2.5 leading-relaxed">
            Unable to connect to the administration server to verify Google Sign-In status.
          </p>
        )}
        {googleAuthStatus === 'disabled' && (
          <p className="text-[11px] text-gray-500 text-center mt-2.5 leading-relaxed">
            Single Sign-On requires server OAuth configuration (GOOGLE_CLIENT_ID) and an administrator-linked identity.
          </p>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
