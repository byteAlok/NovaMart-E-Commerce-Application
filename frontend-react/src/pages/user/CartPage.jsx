import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2, ArrowRight, Package } from 'lucide-react';
import { useCart } from '../../hooks/useCart.js';
import { useAuth } from '../../hooks/useAuth.js';
import { resolveAssetUrl } from '../../config/loadConfig.js';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { MediaImage } from '../../components/common/MediaImage.jsx';

export function CartPage() {
  const { items, itemCount, subtotal, currency, loading, error, updateQuantity, removeItem, clearCart } =
    useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [busyProductId, setBusyProductId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const handleQuantityChange = async (productId, nextQty) => {
    if (nextQty < 1 || nextQty > 99) return;
    setBusyProductId(productId);
    setActionError(null);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemove = async (productId) => {
    setBusyProductId(productId);
    setActionError(null);
    try {
      await removeItem(productId);
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClear = async () => {
    setActionError(null);
    try {
      await clearCart();
    } catch (err) {
      setActionError(extractErrorMessage(err));
    }
  };

  if (loading && items.length === 0) {
    return <Loader message="Loading your shopping cart..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            Shopping Cart
          </h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            {itemCount} item{itemCount === 1 ? '' : 's'} •{' '}
            {isAuthenticated
              ? 'Synced to your account'
              : 'Guest cart (merges automatically on sign in)'}
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/25"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Cart
          </button>
        )}
      </div>

      {(error || actionError) && (
        <Alert type="danger" message={actionError || error} onClose={() => setActionError(null)} />
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Explore our catalog to add products before starting checkout."
          action={
            <Link
              to="/products"
              className="inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs lg:col-span-8 dark:divide-[#2B3B58] dark:border-[#2B3B58] dark:bg-[#18243A]">
            {items.map((item) => {
              const imgUrl = resolveAssetUrl('product', item.productImage);
              const isBusy = busyProductId === item.productId;
              return (
                <div
                  key={item.productId}
                  className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/products/${item.productId}`}
                    className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-[#EFF3F8] p-1.5 dark:border-[#36496C] dark:bg-slate-200/95"
                  >
                    <MediaImage
                      src={imgUrl}
                      alt={item.productTitle}
                      fallbackIcon={Package}
                      iconClassName="h-7 w-7"
                      fallbackClassName="text-slate-400 dark:text-slate-500"
                      className="h-full w-full object-contain"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/products/${item.productId}`}
                      className="block truncate text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-slate-100 dark:hover:text-cyan-300"
                    >
                      {item.productTitle}
                    </Link>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      Unit Price: {formatCurrency(item.unitPrice, item.currency)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy || item.quantity <= 1}
                      onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-[#EFF3F8] text-slate-800 hover:bg-slate-200 disabled:opacity-40 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-slate-900 dark:text-slate-100">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isBusy || item.quantity >= 99}
                      onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 bg-[#EFF3F8] text-slate-800 hover:bg-slate-200 disabled:opacity-40 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1">
                    <strong className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(item.lineTotal, item.currency)}
                    </strong>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemove(item.productId)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="sticky top-24 space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs lg:col-span-4 dark:border-[#2B3B58] dark:bg-[#18243A]">
            <h2 className="border-b border-slate-200 pb-3 text-sm font-bold tracking-wider text-slate-600 uppercase dark:border-[#2B3B58] dark:text-slate-300">
              Price Details
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">Price ({itemCount} items)</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(subtotal, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">Tax &amp; Delivery</span>
                <span className="text-slate-500 dark:text-slate-400">Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-3 text-base font-extrabold text-slate-900 dark:border-[#36496C] dark:text-slate-100">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal, currency)}</span>
              </div>
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300"
              >
                <span>Place Order</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="space-y-2">
                <Link
                  to="/login"
                  state={{ from: { pathname: '/checkout' } }}
                  className="flex w-full items-center justify-center rounded-lg bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300"
                >
                  Sign In to Checkout
                </Link>
                <p className="text-center text-xs text-slate-600 dark:text-slate-400">
                  Your guest cart will automatically merge into your account.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
