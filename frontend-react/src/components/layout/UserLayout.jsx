import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  User,
  Package,
  Store,
  LogOut,
  Menu,
  X,
  Search,
  ChevronDown,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useCart } from '../../hooks/useCart.js';
import { getConfig } from '../../config/loadConfig.js';
import { productApi } from '../../api/product.api.js';
import { BRAND_INFO, TOP_CATEGORIES, normalizeStandardCategories } from '../../utils/constants.js';
import { BrandAttribution } from '../common/BrandAttribution.jsx';
import { ThemeToggle } from '../common/ThemeToggle.jsx';

export function UserLayout() {
  const { isAuthenticated, isSeller, user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState(TOP_CATEGORIES);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    let active = true;
    productApi
      .listCategories()
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setCategories(normalizeStandardCategories(res.data));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const handleClickOutside = (event) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [accountMenuOpen]);

  const { appName } = getConfig();
  const searchParams = new URLSearchParams(location.search);
  const currentSearch = searchParams.get('search') || '';
  const currentCategoryId = searchParams.get('categoryId') || '';

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileMenuOpen(false);
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EEF2F6] text-slate-900 transition-colors duration-200 dark:bg-[#0F172A] dark:text-slate-100">
      {/* Main Marketplace Header */}
      <header className="sticky top-0 z-30 border-b border-slate-300/80 bg-[#F8FAFC]/95 shadow-xs backdrop-blur-md dark:border-[#2B3B58] dark:bg-[#131D31]/95">
        <div className="mx-auto flex w-full max-w-[1408px] items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6 lg:px-8">
          {/* NovaMart Brand Mark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="group flex shrink-0 items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm ring-1 ring-indigo-500/30 transition group-hover:scale-105 dark:from-indigo-500 dark:to-cyan-500 dark:ring-indigo-400/40">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {appName}
              </span>
              <span className="hidden items-center gap-1 text-[10px] font-bold tracking-wider text-amber-600 uppercase sm:flex dark:text-amber-300">
                Crafted by <span className="text-indigo-600 dark:text-cyan-300">AlokSDE</span>
              </span>
            </div>
          </Link>

          {/* Wide Prominent Search Bar */}
          <form onSubmit={handleSearch} className="hidden flex-1 md:flex">
            <div className="flex w-full max-w-3xl overflow-hidden rounded-xl border border-slate-300 bg-[#EFF3F8] shadow-2xs transition focus-within:border-indigo-500 focus-within:bg-[#F9FBFD] focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-[#36496C] dark:bg-[#202E49] dark:focus-within:border-indigo-400 dark:focus-within:bg-[#18243A] dark:focus-within:ring-indigo-400/25">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search electronics, fashion, laptops, home & kitchen, and more..."
                className="w-full bg-transparent px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="flex items-center gap-1.5 border-l border-slate-300 bg-indigo-50 px-4 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 hover:text-indigo-900 active:bg-indigo-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40 dark:border-[#36496C] dark:bg-[#18243A] dark:text-cyan-300 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B] dark:focus-visible:ring-cyan-400/40"
              >
                <Search className="h-4 w-4 shrink-0" />
                <span className="hidden xl:inline">Search</span>
              </button>
            </div>
          </form>

          {/* Desktop Nav Actions */}
          <div className="ml-auto hidden items-center gap-2 lg:flex xl:gap-3">
            <ThemeToggle />

            {isAuthenticated ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-[#EFF3F8] px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B] dark:focus-visible:ring-cyan-400/40"
                >
                  <User className="h-4 w-4 shrink-0 text-indigo-600 transition group-hover:text-indigo-800 dark:text-cyan-300 dark:group-hover:text-cyan-200" />
                  <span className="max-w-[140px] truncate">
                    {user?.fullName || user?.email}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-600 transition-transform duration-150 group-hover:text-indigo-800 dark:text-slate-300 dark:group-hover:text-cyan-200 ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    onMouseLeave={() => setAccountMenuOpen(false)}
                    className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-slate-300 bg-[#F9FBFD] py-1.5 text-slate-800 shadow-2xl ring-1 ring-slate-900/5 dark:border-[#36496C] dark:bg-[#1D2B44] dark:text-slate-100 dark:ring-white/10"
                  >
                    <div className="border-b border-slate-200 px-4 py-2.5 text-xs text-slate-600 dark:border-[#2B3B58] dark:text-slate-400">
                      <span>Signed in as</span>
                      {user?.fullName && (
                        <strong className="mt-0.5 block truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                          {user.fullName}
                        </strong>
                      )}
                      <span className="mt-0.5 block truncate font-medium text-slate-700 dark:text-slate-300">
                        {user?.email}
                      </span>
                    </div>
                    <Link
                      role="menuitem"
                      to="/profile"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-800 dark:text-slate-100 dark:hover:bg-[#283B5E] dark:hover:text-cyan-200"
                    >
                      <User className="h-4 w-4 text-indigo-600 dark:text-cyan-300" /> My Profile
                    </Link>
                    <Link
                      role="menuitem"
                      to="/orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-800 dark:text-slate-100 dark:hover:bg-[#283B5E] dark:hover:text-cyan-200"
                    >
                      <Package className="h-4 w-4 text-violet-600 dark:text-violet-400" /> My Orders
                    </Link>
                    {isSeller && (
                      <Link
                        role="menuitem"
                        to="/seller/dashboard"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 hover:text-indigo-900 dark:text-cyan-300 dark:hover:bg-[#283B5E] dark:hover:text-cyan-200"
                      >
                        <Store className="h-4 w-4" /> Seller Studio
                      </Link>
                    )}
                    <button
                      role="menuitem"
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 border-t border-slate-200 px-4 py-2 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-700 dark:border-[#2B3B58] dark:text-red-400 dark:hover:bg-red-500/15 dark:hover:text-red-300"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg border border-slate-300 bg-[#EFF3F8] px-4 py-1.5 text-sm font-semibold text-slate-800 transition hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B] dark:focus-visible:ring-cyan-400/40"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 active:bg-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:bg-indigo-500 dark:text-white dark:hover:bg-indigo-400 dark:active:bg-indigo-600 dark:focus-visible:ring-cyan-400/40"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <Link
              to={isSeller ? '/seller/dashboard' : '/seller/login'}
              className="group inline-flex items-center gap-1.5 rounded-lg border border-transparent px-3 py-1.5 text-sm font-semibold text-slate-800 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800 active:bg-violet-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 dark:text-slate-100 dark:hover:border-violet-400/50 dark:hover:bg-[#263859] dark:hover:text-violet-200 dark:active:bg-[#2E446B] dark:focus-visible:ring-violet-400/40"
            >
              <Store className="h-4 w-4 shrink-0 text-violet-600 transition group-hover:text-violet-800 dark:text-violet-400 dark:group-hover:text-violet-200" />
              <span>{isSeller ? 'Seller Studio' : 'Become a Seller'}</span>
            </Link>

            <Link
              to="/cart"
              className="group inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-[#EFF3F8] px-3.5 py-1.5 text-sm font-semibold text-slate-900 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B] dark:focus-visible:ring-cyan-400/40"
            >
              <div className="relative">
                <ShoppingCart className="h-5 w-5 text-indigo-600 transition group-hover:text-indigo-800 dark:text-cyan-300 dark:group-hover:text-cyan-200" />
                {itemCount > 0 && (
                  <span className="absolute -top-2 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-950">
                    {itemCount}
                  </span>
                )}
              </div>
              <span>Cart</span>
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <ThemeToggle compact />
            <Link
              to="/cart"
              className="group relative rounded-lg p-1.5 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 dark:text-slate-100 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]"
              aria-label="Cart"
            >
              <ShoppingCart className="h-5 w-5 text-indigo-600 transition group-hover:text-indigo-800 dark:text-cyan-300 dark:group-hover:text-cyan-200" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-950">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
              className="rounded-lg p-1.5 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 dark:text-slate-100 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-slate-200 px-4 py-2.5 md:hidden dark:border-[#2B3B58]">
          <form
            onSubmit={handleSearch}
            className="flex overflow-hidden rounded-lg border border-slate-300 bg-[#EFF3F8] dark:border-[#36496C] dark:bg-[#202E49]"
          >
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products, categories..."
              className="w-full bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="border-l border-slate-300 bg-indigo-50 px-3 text-indigo-700 transition hover:bg-indigo-100 hover:text-indigo-900 active:bg-indigo-200 dark:border-[#36496C] dark:bg-[#18243A] dark:text-cyan-300 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-[#F1F5F9] px-4 py-3 text-slate-800 lg:hidden dark:border-[#2B3B58] dark:bg-[#18243A] dark:text-slate-100">
            <div className="flex flex-col gap-1.5 text-sm font-medium">
              <NavLink
                to="/"
                end
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2.5 py-2 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-100 dark:hover:bg-[#202E49] dark:hover:text-cyan-200"
              >
                Marketplace Home
              </NavLink>
              <NavLink
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2.5 py-2 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-100 dark:hover:bg-[#202E49] dark:hover:text-cyan-200"
              >
                Browse All Products
              </NavLink>
              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-2.5 py-2 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-100 dark:hover:bg-[#202E49] dark:hover:text-cyan-200"
                  >
                    My Orders
                  </NavLink>
                  <NavLink
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-2.5 py-2 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-100 dark:hover:bg-[#202E49] dark:hover:text-cyan-200"
                  >
                    My Profile ({user?.fullName || user?.email})
                  </NavLink>
                  {isSeller && (
                    <NavLink
                      to="/seller/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg px-2.5 py-2 font-semibold text-indigo-700 dark:text-cyan-300"
                    >
                      Seller Studio
                    </NavLink>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg px-2.5 py-2 text-left font-medium text-red-600 dark:text-red-400"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-2.5 py-2 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-100 dark:hover:bg-[#202E49] dark:hover:text-cyan-200"
                  >
                    Customer Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-2.5 py-2 text-slate-800 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-100 dark:hover:bg-[#202E49] dark:hover:text-cyan-200"
                  >
                    Create Account
                  </Link>
                  <Link
                    to="/seller/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-2.5 py-2 font-semibold text-amber-700 dark:text-amber-300"
                  >
                    Seller Portal Login
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Horizontal Category Sub-Navigation */}
      <nav
        aria-label="Category navigation"
        className="border-b border-slate-200 bg-[#F1F5F9] dark:border-[#2B3B58] dark:bg-[#18243A]"
      >
        <div className="mx-auto flex w-full max-w-[1408px] items-center gap-1.5 overflow-x-auto px-4 py-2 text-xs font-semibold whitespace-nowrap sm:gap-2 sm:px-6 sm:text-[13px] lg:px-8">
          <Link
            to="/products"
            className={`shrink-0 rounded-lg px-3 py-1.5 transition ${
              location.pathname === '/products' && !currentCategoryId && !currentSearch
                ? 'bg-indigo-600 text-white shadow-2xs dark:bg-indigo-500/25 dark:text-cyan-300'
                : 'border border-slate-300/80 bg-[#F9FBFD] text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200'
            }`}
          >
            All Products
          </Link>
          <span
            aria-hidden="true"
            className="mx-1 h-4 w-px shrink-0 bg-slate-300 dark:bg-[#36496C]"
          />
          {categories.map((cat) => {
            const isActive = location.pathname === '/products' && currentCategoryId === cat.id;

            return (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className={`shrink-0 rounded-lg px-3 py-1.5 transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-2xs dark:bg-indigo-500/25 dark:text-cyan-300'
                    : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-[#202E49] dark:hover:text-slate-100'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Page Body */}
      <main className="flex-1 py-6 sm:py-8">
        <div className="mx-auto w-full max-w-[1408px] px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      {/* Marketplace Footer */}
      <footer className="mt-auto border-t border-slate-300/80 bg-[#F8FAFC] text-slate-600 dark:border-[#2B3B58] dark:bg-[#0B1221] dark:text-slate-300">
        <div className="mx-auto grid w-full max-w-[1408px] gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-slate-100">
              <Sparkles className="h-5 w-5 text-indigo-600 dark:text-cyan-300" />
              <span>{appName}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {BRAND_INFO.platformTitle} — multi-vendor marketplace for electronics, fashion, workspace gear, and home essentials.
            </p>
            <div className="flex flex-col gap-1.5 pt-1 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> Verified Sellers &amp; Secure Payments
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-indigo-600 dark:text-cyan-300" /> Fast Trackable Delivery
              </span>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-slate-100">
              Shop Marketplace
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">All Products</Link></li>
              {categories.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/products?categoryId=${cat.id}`}
                    className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-slate-100">
              Customer Account
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Sign In</Link></li>
              <li><Link to="/register" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Create Account</Link></li>
              <li><Link to="/cart" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Shopping Cart</Link></li>
              <li><Link to="/orders" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Order History</Link></li>
              <li><Link to="/profile" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">My Profile &amp; Addresses</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-slate-100">
              Seller Hub
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/seller/register" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Become a Seller</Link></li>
              <li><Link to="/seller/login" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Seller Studio Login</Link></li>
              <li><Link to="/seller/dashboard" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Merchant Dashboard</Link></li>
              <li><Link to="/seller/products" className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-cyan-300">Manage Catalog</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-[#2B3B58]">
          <div className="mx-auto w-full max-w-[1408px] px-4 py-4 sm:px-6 lg:px-8">
            <BrandAttribution />
          </div>
        </div>
      </footer>
    </div>
  );
}
