import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { EmptyState } from '../../components/common/EmptyState.jsx';

export function UnauthorizedPage() {
  const { isSeller } = useAuth();

  return (
    <div className="py-12">
      <EmptyState
        icon={ShieldAlert}
        title="Access Restricted"
        description="Your current account role does not have permission to view this page."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Go to Storefront
            </Link>
            {isSeller && (
              <Link
                to="/seller/dashboard"
                className="rounded-lg border border-slate-300 bg-[#F8FAFC] px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200/70 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859]"
              >
                Go to Seller Dashboard
              </Link>
            )}
          </div>
        }
      />
    </div>
  );
}
