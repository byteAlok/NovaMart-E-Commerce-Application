import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { isValidEmail } from '../../utils/validators.js';
import { Alert } from '../../components/common/Alert.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [needsVerification, setNeedsVerification] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setNeedsVerification(false);

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const data = await login({ email: email.trim(), password, role: 'user' });
      if (data.user?.role === 'seller') {
        navigate('/seller/dashboard', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      if (err.code === 'EMAIL_NOT_VERIFIED') {
        setNeedsVerification(true);
      }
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
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-white">Customer Login</h1>
            <p className="text-sm leading-relaxed text-indigo-100 dark:text-slate-300">
              Get access to your Orders, Saved Addresses, Cart Sync, and Verified Reviews.
            </p>
          </div>
          <div className="mt-8 flex items-center gap-2 text-xs text-indigo-100 dark:text-slate-300">
            <ShieldCheck className="h-4 w-4 text-amber-300" />
            <span>Protected by JWT &amp; OTP Email Verification</span>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-8 md:col-span-7">
          {error && <Alert type="danger" message={error} onClose={() => setError(null)} />}

          {needsVerification && (
            <Link
              to={`/verify-otp?email=${encodeURIComponent(email.trim())}&role=user`}
              className="flex w-full items-center justify-center rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-cyan-400/40 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25"
            >
              Verify Your Email with OTP →
            </Link>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-[#2B3B58] dark:text-slate-300">
            <p>
              New to NovaMart?{' '}
              <Link
                to="/register"
                className="font-bold text-indigo-600 hover:underline dark:text-cyan-300"
              >
                Create a Customer Account
              </Link>
            </p>
            <p>
              Selling on our marketplace?{' '}
              <Link
                to="/seller/login"
                className="font-semibold text-violet-600 hover:underline dark:text-violet-300"
              >
                Go to Seller Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
