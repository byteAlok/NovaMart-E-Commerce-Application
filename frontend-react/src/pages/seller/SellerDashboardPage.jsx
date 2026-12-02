import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ClipboardList,
  Store,
  PlusCircle,
  AlertTriangle,
  ArrowRight,
  Edit2,
} from 'lucide-react';
import { productApi } from '../../api/product.api.js';
import { orderHistoryApi } from '../../api/orderHistory.api.js';
import { sellerProfileApi } from '../../api/sellerProfile.api.js';
import { ORDER_STATUS_META } from '../../utils/constants.js';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../../utils/formatters.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function SellerDashboardPage() {
  const [sellerProfile, setSellerProfile] = useState(null);
  const [needsStoreSetup, setNeedsStoreSetup] = useState(false);
  const [productCount, setProductCount] = useState(0);
  const [recentProducts, setRecentProducts] = useState([]);
  const [orderCount, setOrderCount] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError(null);
      try {
        const [prodRes, ordRes] = await Promise.all([
          productApi.listSellerProducts({ page: 1, limit: 5 }),
          orderHistoryApi.getSellerOrders({ page: 1, limit: 5 }),
        ]);

        if (!active) return;
        setRecentProducts(prodRes.data || []);
        setProductCount(prodRes.meta?.pagination?.totalItems || 0);
        setRecentOrders(ordRes.data || []);
        setOrderCount(ordRes.meta?.pagination?.totalItems || 0);

        try {
          const profRes = await sellerProfileApi.getProfile();
          if (active) setSellerProfile(profRes.data);
        } catch (profErr) {
          if (active && profErr.statusCode === 404) {
            setNeedsStoreSetup(true);
          }
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader message="Loading Seller Dashboard..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            Seller Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {sellerProfile
              ? `Storefront: ${sellerProfile.storeName}`
              : 'Manage your store, products, and incoming orders.'}
          </p>
        </div>
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          <PlusCircle size={17} />
          <span>Add Product</span>
        </Link>
      </div>

      {error && <Alert type="danger" message={error} onClose={() => setError(null)} />}

      {needsStoreSetup && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/95 px-4 py-3 text-sm text-amber-950 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-100"
        >
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-300" />
          <div>
            <strong className="block font-semibold">Store Profile Not Configured</strong>
            <p className="mt-0.5 opacity-95">
              Complete your store profile before uploading a logo.{' '}
              <Link
                to="/seller/profile"
                className="font-bold text-indigo-700 underline underline-offset-2 hover:text-indigo-800 dark:text-cyan-300 dark:hover:text-cyan-200"
              >
                Set up Store Profile
              </Link>
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Package size={24} />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Listed Products
            </span>
            <strong className="mt-0.5 block text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              {productCount}
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            <ClipboardList size={24} />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Seller Orders
            </span>
            <strong className="mt-0.5 block text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              {orderCount}
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
            <Store size={24} />
          </div>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Store Status
            </span>
            <strong className="mt-0.5 block text-lg font-extrabold capitalize text-slate-900 dark:text-slate-100">
              {sellerProfile ? sellerProfile.verificationStatus : 'Pending Setup'}
            </strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#2B3B58]">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Recent Products
            </h2>
            <Link
              to="/seller/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <p className="py-4 text-sm text-slate-600 dark:text-slate-400">
              No products added yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-[#2B3B58]">
              {recentProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {p.title}
                    </strong>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      Product Code: {p.sku} • Stock: {p.stockQuantity}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <strong className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(p.price, p.currency)}
                    </strong>
                    <Link
                      to={`/seller/products/${p.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-[#EFF3F8] px-2.5 py-1 text-xs font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-700 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
                    >
                      <Edit2 size={12} />
                      <span>Edit</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#2B3B58]">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Recent Orders
            </h2>
            <Link
              to="/seller/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="py-4 text-sm text-slate-600 dark:text-slate-400">
              No orders received yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-[#2B3B58]">
              {recentOrders.map((ord) => {
                const meta = ORDER_STATUS_META[ord.orderStatus] || {
                  label: ord.orderStatus,
                  tone: 'neutral',
                };
                return (
                  <div
                    key={ord.orderId}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {ord.orderNumber || ord.orderId}
                      </strong>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {formatDateTime(ord.createdAt)}
                      </p>
                    </div>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
