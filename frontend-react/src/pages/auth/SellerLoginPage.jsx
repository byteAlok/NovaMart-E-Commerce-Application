import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Store, TrendingUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { isValidEmail } from '../../utils/validators.js';
import { Alert } from '../../components/common/Alert.jsx';

export function SellerLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [needsVerification, setNeedsVerification] = useState(false);

  const from = location.state?.from?.pathname || '/seller/dashboard';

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
      await login({ email: email.trim(), password, role: 'seller' });
      navigate(from, { replace: true });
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
        <div className="flex flex-col justify-between bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 p-8 text-white md:col-span-5 dark:from-[#131D31] dark:to-[#1C2A47]">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/25 px-3 py-1 text-xs font-bold text-cyan-300">
              <Store className="h-4 w-4" /> SELLER STUDIO
            </div>
            <h1 className="text-2xl font-extrabold text-white">Seller Sign In</h1>
            <p className="text-sm leading-relaxed text-slate-200 dark:text-slate-300">
              Manage your storefront branding, product catalog, inventory, and customer order timelines.
            </p>
          </div>
          <div className="mt-8 flex items-center gap-2 text-xs text-slate-200 dark:text-slate-300">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <span>Dedicated merchant dashboard &amp; analytics</span>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-8 md:col-span-7">
          {error && <Alert type="danger" message={error} onClose={() => setError(null)} />}

          {needsVerification && (
            <Link
              to={`/verify-otp?email=${encodeURIComponent(email.trim())}&role=seller`}
              className="flex w-full items-center justify-center rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-cyan-400/40 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25"
            >
              Verify Seller Email with OTP →
            </Link>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="seller-login-email"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Seller Email Address
              </label>
              <input
                id="seller-login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your seller email address"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="seller-login-password"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Password
              </label>
              <input
                id="seller-login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              {loading ? 'Signing in...' : 'Sign In to Seller Studio'}
            </button>
          </form>

          <div className="space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-[#2B3B58] dark:text-slate-300">
            <p>
              New merchant?{' '}
              <Link
                to="/seller/register"
                className="font-bold text-indigo-600 hover:underline dark:text-cyan-300"
              >
                Register a Seller Store
              </Link>
            </p>
            <p>
              Shopping as a customer?{' '}
              <Link
                to="/login"
                className="font-semibold text-violet-600 hover:underline dark:text-violet-300"
              >
                Customer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
