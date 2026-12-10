import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/providers/AuthProvider';
import { Button } from '../../components/common/Button';
import { ShieldCheck, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { ROUTES } from '../../constants/routes';

export function Verify2FAPage() {
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const { pending2FA, isAuthenticated, verify2FA, resend2FA } = useAuth();
  const navigate = useNavigate();

  // Redirect to login if user directly navigates here without an active pending challenge
  useEffect(() => {
    if (!pending2FA && !isAuthenticated) {
      navigate(ROUTES.LOGIN, { replace: true });
    }
  }, [pending2FA, isAuthenticated, navigate]);

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Resend countdown timer
  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    const cleanOtp = otp.trim().replace(/\D/g, '');
    if (cleanOtp.length < 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    try {
      setIsLoading(true);
      await verify2FA(cleanOtp);
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (err) {
      const displayMsg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        err.message ||
        'Verification code is invalid or has expired. Please try again.';
      setError(displayMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0 || isResending) return;

    setError('');
    setInfoMsg('');
    setIsResending(true);

    try {
      const res = await resend2FA();
      setTimer(60);
      setInfoMsg(res?.message || 'A new verification code has been dispatched.');
    } catch (err) {
      const displayMsg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        err.message ||
        'Unable to resend verification code. Please try again.';
      setError(displayMsg);
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToLogin = () => {
    sessionStorage.removeItem('gongo_pending_2fa');
    navigate(ROUTES.LOGIN);
  };

  const getMaskedMobile = () => {
    if (pending2FA?.phoneMasked) return pending2FA.phoneMasked;
    const phone =
      pending2FA?.phone ||
      (pending2FA?.identifier && !pending2FA.identifier.includes('@') ? pending2FA.identifier : null);
    if (phone) {
      const digits = String(phone).replace(/\D/g, '');
      if (digits.length >= 4) {
        return `+91 ******${digits.slice(-4)}`;
      }
    }
    if (pending2FA?.emailMasked) return pending2FA.emailMasked;
    return pending2FA?.identifier || null;
  };

  const maskedMobile = getMaskedMobile();

  return (
    <div>
      {/* Top back navigation */}
      <div className="mb-4">
        <button
          type="button"
          onClick={handleBackToLogin}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-brand-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Login</span>
        </button>
      </div>

      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-xs font-semibold mb-2.5 border border-brand-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          Identity Verification
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">
          Verify Your Identity
        </h3>
        <p className="text-xs text-gray-400 mt-1 leading-relaxed">
          A verification code was sent to the registered mobile number:
        </p>
        {maskedMobile && (
          <p className="text-xs font-mono font-medium text-brand-400 mt-1">
            {maskedMobile}
          </p>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium flex items-start gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-400" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}

      {infoMsg && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium animate-fadeIn">
          {infoMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 tracking-wide mb-1.5 text-center">
            Enter 6-Digit Passcode
          </label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            autoFocus
            autoComplete="one-time-code"
            placeholder="······"
            value={otp}
            onChange={(e) => {
              setOtp(e.target.value.replace(/\D/g, ''));
              if (error) setError('');
            }}
            className="w-full text-center text-3xl font-mono tracking-[0.5em] py-3.5 px-4 rounded-lg bg-[#0B0F19] border border-gray-700 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors shadow-inner"
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full mt-2 bg-brand-500 hover:bg-brand-600 text-white font-semibold py-2.5 shadow-lg shadow-brand-500/20"
          isLoading={isLoading}
          disabled={isLoading || otp.trim().length !== 6}
          icon={CheckCircle2}
        >
          Verify OTP
        </Button>

        <div className="pt-2 flex items-center justify-between text-xs text-gray-400">
          <button
            type="button"
            onClick={handleBackToLogin}
            className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Login
          </button>

          {timer > 0 ? (
            <span className="text-gray-500 font-medium">Resend OTP in {timer}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="text-brand-400 hover:text-brand-300 font-medium cursor-pointer transition-colors disabled:opacity-50"
            >
              {isResending ? 'Sending...' : 'Resend OTP'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default Verify2FAPage;
