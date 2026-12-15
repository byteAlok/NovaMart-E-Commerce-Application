import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MailCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { isValidEmail, isValidOtp } from '../../utils/validators.js';
import { Alert } from '../../components/common/Alert.jsx';

const OTP_LENGTH = 6;

export function VerifyOtpPage() {
  const { verifyOtp, resendOtp } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const roleHint = searchParams.get('role') === 'seller' ? 'seller' : 'user';
  const expiresMinutes = location.state?.otpExpiresInMinutes || 10;

  const [email, setEmail] = useState(() => searchParams.get('email') || '');
  const [otpDigits, setOtpDigits] = useState(() => Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [status, setStatus] = useState(() =>
    location.state?.justRegistered
      ? {
          type: 'info',
          title: 'Verification Code Sent',
          message: `We dispatched a 6-digit OTP to your email (expires in ${expiresMinutes} minutes).`,
        }
      : null,
  );
  const [verified, setVerified] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!verified) {
      inputRefs.current[0]?.focus();
    }
  }, [verified]);

  const otpValue = otpDigits.join('');

  const handleDigitChange = (index, rawVal) => {
    const cleaned = rawVal.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...otpDigits];
      const chars = cleaned.slice(0, OTP_LENGTH - index).split('');
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      setOtpDigits(next);
      const focusTarget = Math.min(OTP_LENGTH - 1, index + chars.length);
      inputRefs.current[focusTarget]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        const next = [...otpDigits];
        next[index] = '';
        setOtpDigits(next);
      } else if (index > 0) {
        const next = [...otpDigits];
        next[index - 1] = '';
        setOtpDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtpDigits(next);
    const focusIdx = Math.min(OTP_LENGTH - 1, pasted.length - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setStatus(null);

    if (!isValidEmail(email)) {
      setStatus({ type: 'danger', title: 'Invalid Email', message: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidOtp(otpValue)) {
      setStatus({
        type: 'danger',
        title: 'Incomplete OTP',
        message: 'Please enter all 6 numeric digits of your verification code.',
      });
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtp({ email: email.trim(), otp: otpValue, role: roleHint });
      setVerified(true);
      setStatus({
        type: 'success',
        title: 'Account Verified',
        message: res.message || 'Email verified successfully. You can now sign in.',
      });
    } catch (err) {
      const msg = extractErrorMessage(err);
      const isExpired = /expired/i.test(msg);
      const isMaxAttempts = /maximum/i.test(msg);
      setStatus({
        type: isExpired || isMaxAttempts ? 'warning' : 'danger',
        title: isExpired
          ? 'OTP Expired'
          : isMaxAttempts
            ? 'Maximum Attempts Exceeded'
            : 'Invalid OTP Code',
        message: isExpired
          ? `${msg} Click "Resend OTP" below to receive a fresh code.`
          : msg,
      });
      if (isExpired || isMaxAttempts) {
        setOtpDigits(Array(OTP_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setStatus(null);
    if (!isValidEmail(email)) {
      setStatus({
        type: 'danger',
        title: 'Email Required',
        message: 'Enter your registered email address before requesting a new OTP.',
      });
      return;
    }

    setResending(true);
    try {
      const res = await resendOtp({ email: email.trim(), role: roleHint });
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
      setStatus({
        type: 'success',
        title: 'New OTP Dispatched',
        message: res.message || 'A fresh 6-digit OTP has been sent to your email.',
      });
    } catch (err) {
      const msg = extractErrorMessage(err);
      setStatus({ type: 'danger', title: 'Could Not Resend OTP', message: msg });
    } finally {
      setResending(false);
    }
  };

  const loginLink = roleHint === 'seller' ? '/seller/login' : '/login';

  return (
    <div className="mx-auto max-w-lg py-6">
      <div className="rounded-2xl border border-slate-300/80 bg-[#F9FBFD] p-6 shadow-sm sm:p-8 dark:border-[#2B3B58] dark:bg-[#18243A]">
        <div className="mb-6 text-center">
          <div
            className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
              verified
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-cyan-300'
            }`}
          >
            {verified ? <CheckCircle2 className="h-6 w-6" /> : <MailCheck className="h-6 w-6" />}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            {verified ? 'Registration Verified!' : 'Verify Your Email'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {verified
              ? `Your ${roleHint} account is now verified and ready for login.`
              : `Enter the 6-digit verification code sent to your ${roleHint} email address.`}
          </p>
        </div>

        {status && (
          <div className="mb-5">
            <Alert
              type={status.type}
              title={status.title}
              message={status.message}
              onClose={() => setStatus(null)}
            />
          </div>
        )}

        {verified ? (
          <div className="space-y-3">
            <Link
              to={loginLink}
              className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Proceed to {roleHint === 'seller' ? 'Seller Sign In' : 'Customer Sign In'} →
            </Link>
            <Link
              to="/"
              className="flex w-full items-center justify-center rounded-lg border border-slate-300 bg-[#EFF3F8] px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200/70 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859]"
            >
              Back to Marketplace
            </Link>
          </div>
        ) : (
          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label
                htmlFor="otp-email"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Registered Email Address
              </label>
              <input
                id="otp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email address"
                className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-200">
                OTP Verification Code (6-Digit)
              </label>
              <div className="grid grid-cols-6 gap-2 sm:gap-3" onPaste={handlePaste}>
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    maxLength={OTP_LENGTH}
                    aria-label={`OTP digit ${index + 1}`}
                    placeholder="•"
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(index, e)}
                    className="h-12 w-full rounded-lg border-2 border-slate-300 bg-[#EFF3F8] text-center text-lg font-extrabold text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-[#F9FBFD] focus:outline-none sm:h-14 sm:text-xl dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-[#131D31]"
                  />
                ))}
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <ShieldAlert className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                <span>Enter the 6-digit OTP sent to your email (paste or type digits).</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || otpValue.length !== OTP_LENGTH}
              className="w-full rounded-lg bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Verifying OTP...' : 'Verify & Activate Account'}
            </button>

            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#EFF3F8] px-4 py-3 dark:border-[#2B3B58] dark:bg-[#131D31]">
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Didn&apos;t receive the OTP?
              </span>
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline dark:text-cyan-300 dark:disabled:text-slate-500"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                {resending ? 'Resending...' : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 border-t border-slate-200 pt-4 text-center text-sm text-slate-600 dark:border-[#2B3B58] dark:text-slate-300">
          Back to{' '}
          <Link
            to={loginLink}
            className="font-bold text-indigo-600 hover:underline dark:text-cyan-300"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
