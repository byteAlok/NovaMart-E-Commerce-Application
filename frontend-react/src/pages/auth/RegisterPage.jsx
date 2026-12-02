import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { isValidEmail, validatePasswordStrength } from '../../utils/validators.js';
import { Alert } from '../../components/common/Alert.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    const pwdErr = validatePasswordStrength(password);
    if (pwdErr) {
      setError(pwdErr);
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role: 'user',
      });
      navigate(`/verify-otp?email=${encodeURIComponent(email.trim())}&role=user`, {
        state: {
          justRegistered: true,
          otpExpiresInMinutes: res.data?.otpExpiresInMinutes || 10,
        },
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25';

  return (
    <div className="mx-auto max-w-4xl py-6">
      <div className="grid overflow-hidden rounded-2xl border border-slate-300/80 bg-[#F9FBFD] shadow-sm md:grid-cols-12 dark:border-[#2B3B58] dark:bg-[#18243A]">
        <div className="flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 p-8 text-white md:col-span-5 dark:from-[#131D31] dark:via-[#1C2A47] dark:to-[#24244E]">
          <div className="space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white dark:bg-indigo-500/25 dark:text-cyan-300">
              <UserPlus className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">Looks like you&apos;re new here!</h1>
            <p className="text-sm leading-relaxed text-indigo-100 dark:text-slate-300">
              Sign up with your email to shop curated products, save shipping addresses, and track every order.
            </p>
          </div>
          <div className="mt-8 flex items-center gap-2 text-xs text-indigo-100 dark:text-slate-300">
            <MailCheck className="h-4 w-4 text-amber-300" />
            <span>Mandatory 6-digit OTP email verification required before login.</span>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-8 md:col-span-7">
          {error && <Alert type="danger" message={error} onClose={() => setError(null)} />}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Your Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password (min 8 chars, upper, lower & digit)"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300 disabled:opacity-50"
            >
              {loading ? 'Creating Account & Sending OTP...' : 'Continue & Verify Email'}
            </button>
          </form>

          <div className="space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-[#2B3B58] dark:text-slate-300">
            <p>
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-indigo-600 hover:underline dark:text-cyan-300"
              >
                Sign In
              </Link>
            </p>
            <p>
              Want to sell products?{' '}
              <Link
                to="/seller/register"
                className="font-semibold text-violet-600 hover:underline dark:text-violet-300"
              >
                Seller Registration
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
