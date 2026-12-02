import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ClipboardList,
  Store,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { getConfig } from '../../config/loadConfig.js';
import { ThemeToggle } from '../common/ThemeToggle.jsx';

export function SellerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { appName } = getConfig();

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const handleEscape = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [sidebarOpen]);

  const handleLogout = async () => {
    setSidebarOpen(false);
    await logout();
    navigate('/seller/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:focus-visible:ring-cyan-400/40 ${
      isActive
        ? 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500 dark:text-white'
        : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 dark:text-slate-300 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]'
    }`;

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#EEF2F6] text-slate-900 transition-colors duration-200 dark:bg-[#0F172A] dark:text-slate-100">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-300/80 bg-[#F8FAFC] px-4 py-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:overflow-y-auto dark:border-[#2B3B58] dark:bg-[#131D31] ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <Link
            to="/seller/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2.5 text-lg font-extrabold text-slate-900 dark:text-slate-100"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs dark:from-indigo-500 dark:to-cyan-500">
              <Store className="h-4 w-4" />
            </span>
            <span>{appName} Seller</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-800 lg:hidden dark:text-slate-300 dark:hover:bg-[#263859] dark:hover:text-cyan-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5">
          <NavLink
            to="/seller/dashboard"
            className={navLinkClass}
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/seller/products"
            end
            className={navLinkClass}
            onClick={() => setSidebarOpen(false)}
          >
            <Package className="h-4 w-4 shrink-0" />
            <span>My Products</span>
          </NavLink>
          <NavLink
            to="/seller/products/new"
            className={navLinkClass}
            onClick={() => setSidebarOpen(false)}
          >
            <PlusCircle className="h-4 w-4 shrink-0" />
            <span>Add Product</span>
          </NavLink>
          <NavLink
            to="/seller/orders"
            className={navLinkClass}
            onClick={() => setSidebarOpen(false)}
          >
            <ClipboardList className="h-4 w-4 shrink-0" />
            <span>Seller Orders</span>
          </NavLink>
          <NavLink
            to="/seller/profile"
            className={navLinkClass}
            onClick={() => setSidebarOpen(false)}
          >
            <Store className="h-4 w-4 shrink-0" />
            <span>Store Profile &amp; Settings</span>
          </NavLink>
        </nav>

        <div className="mt-6 flex flex-col gap-1 border-t border-slate-200 pt-4 dark:border-[#2B3B58]">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 dark:text-slate-300 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Back to Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-700 active:bg-red-100 dark:text-red-400 dark:hover:bg-red-500/15 dark:hover:text-red-300"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-300/80 bg-[#F8FAFC]/95 backdrop-blur-md dark:border-[#2B3B58] dark:bg-[#131D31]/95">
          <div className="mx-auto flex w-full max-w-[1408px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="rounded-lg border border-slate-300 bg-[#EFF3F8] p-1.5 text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 lg:hidden dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="truncate text-sm font-bold text-slate-900 sm:text-base dark:text-slate-100">
                Seller Management Studio
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded-lg border border-slate-300 bg-[#EFF3F8] px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 sm:inline-flex dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
                <span>Storefront</span>
              </Link>
              <ThemeToggle />
              <Link
                to="/seller/profile"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-[#EFF3F8] px-2.5 py-1 text-sm font-medium text-slate-800 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]"
              >
                <span className="hidden max-w-[140px] truncate sm:inline">
                  {user?.fullName || user?.email}
                </span>
                <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/25 dark:text-cyan-200">
                  Seller
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1408px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="mt-auto border-t border-slate-300/80 bg-[#F8FAFC] dark:border-[#2B3B58] dark:bg-[#0B1221]">
          <div className="mx-auto flex w-full max-w-[1408px] items-center justify-between px-4 py-3.5 text-xs text-slate-600 sm:px-6 lg:px-8 dark:text-slate-400">
            <span>© {new Date().getFullYear()} {appName} Seller Studio.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
