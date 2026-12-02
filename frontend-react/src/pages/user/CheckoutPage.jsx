import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, MapPin, CheckCircle2 } from 'lucide-react';
import { checkoutApi } from '../../api/checkout.api.js';
import { userProfileApi } from '../../api/userProfile.api.js';
import { useCart } from '../../hooks/useCart.js';
import { PAYMENT_METHODS } from '../../utils/constants.js';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';

const EMPTY_ADDRESS = {
  recipientName: '',
  phone: '',
  streetLine1: '',
  streetLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'US',
};

const fieldClass =
  'w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400';
const optionClass = 'bg-[#F8FAFC] text-slate-900 dark:bg-[#202E49] dark:text-slate-100';
const labelClass = 'mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200';

export function CheckoutPage() {
  const { refreshCart } = useCart();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [shippingAddress, setShippingAddress] = useState(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [simulateStatus, setSimulateStatus] = useState('success');

  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState(null);
  const [failedOrderInfo, setFailedOrderInfo] = useState(null);

  useEffect(() => {
    let active = true;
    async function initCheckout() {
      setLoading(true);
      setError(null);
      try {
        const [sessionRes, addressesRes] = await Promise.all([
          checkoutApi.startCheckout(),
          userProfileApi.listAddresses().catch(() => ({ data: [] })),
        ]);
        if (!active) return;

        setSession(sessionRes.data);
        const addrs = addressesRes.data || [];
        setSavedAddresses(addrs);

        const defaultAddr = addrs.find((a) => a.isDefault) || addrs[0];
        if (defaultAddr) {
          setShippingAddress({
            recipientName: defaultAddr.recipientName || '',
            phone: defaultAddr.phone || '',
            streetLine1: defaultAddr.streetLine1 || '',
            streetLine2: defaultAddr.streetLine2 || '',
            city: defaultAddr.city || '',
            state: defaultAddr.state || '',
            postalCode: defaultAddr.postalCode || '',
            country: defaultAddr.country || 'US',
          });
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    initCheckout();
    return () => {
      active = false;
    };
  }, []);

  const applySavedAddress = (addr) => {
    setShippingAddress({
      recipientName: addr.recipientName || '',
      phone: addr.phone || '',
      streetLine1: addr.streetLine1 || '',
      streetLine2: addr.streetLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'US',
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!session || placingOrder) return;

    setPlacingOrder(true);
    setError(null);
    setFailedOrderInfo(null);

    try {
      const res = await checkoutApi.placeOrder({
        checkoutSessionId: session.checkoutSessionId,
        shippingAddress: {
          ...shippingAddress,
          streetLine2: shippingAddress.streetLine2 || undefined,
        },
        paymentMethod,
        simulateStatus,
      });

      await refreshCart();
      const placedOrder = res.data?.order;
      navigate(`/payment/${placedOrder.id}`, {
        state: { order: placedOrder, justPlaced: true },
        replace: true,
      });
    } catch (err) {
      if (err.statusCode === 402 && Array.isArray(err.details) && err.details[0]?.orderId) {
        setFailedOrderInfo(err.details[0]);
      }
      setError(extractErrorMessage(err));
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <Loader message="Initializing secure checkout session..." />;

  if (!session) {
    return (
      <EmptyState
        title="Unable to start checkout"
        description={error || 'Your cart is empty. Add items before checking out.'}
        action={
          <Link
            to="/cart"
            className="inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Return to Cart
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Checkout</h1>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          Review your items, confirm shipping details, and complete payment.
        </p>
      </div>

      {error && (
        <Alert
          type="danger"
          title={failedOrderInfo ? 'Payment Failed' : 'Checkout Error'}
          message={error}
          onClose={() => setError(null)}
        />
      )}

      {failedOrderInfo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-100">
          <p>
            Order <strong>{failedOrderInfo.orderId}</strong> was recorded with{' '}
            <strong>payment_failed</strong>. You can retry payment on the Payment page.
          </p>
          <Link
            to={`/payment/${failedOrderInfo.orderId}`}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Go to Payment &amp; Retry
          </Link>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-5 lg:col-span-8">
          {savedAddresses.length > 0 && (
            <section className="space-y-3 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
              <div className="flex items-center justify-between">
                <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
                  <MapPin className="h-4 w-4 text-indigo-600 dark:text-cyan-300" /> Saved Addresses
                </h2>
                <Link
                  to="/profile"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
                >
                  Manage addresses
                </Link>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="rounded-lg border border-slate-300 bg-[#EFF3F8] px-3.5 py-2 text-left text-xs transition hover:border-indigo-500 hover:bg-indigo-50 dark:border-[#36496C] dark:bg-[#202E49] dark:hover:border-cyan-400 dark:hover:bg-[#263859]"
                  >
                    <strong className="block text-slate-900 dark:text-slate-100">{addr.label}</strong>
                    <span className="text-slate-600 dark:text-slate-300">
                      {addr.streetLine1}, {addr.city}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Delivery Address
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="ship-name" className={labelClass}>
                  Your Full Name
                </label>
                <input
                  id="ship-name"
                  required
                  placeholder="Enter recipient's full name"
                  value={shippingAddress.recipientName}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, recipientName: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="ship-phone" className={labelClass}>
                  Mobile Number
                </label>
                <input
                  id="ship-phone"
                  type="tel"
                  required
                  placeholder="Enter your 10-digit mobile number"
                  value={shippingAddress.phone}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ship-line1" className={labelClass}>
                  House/Flat Number and Street
                </label>
                <input
                  id="ship-line1"
                  required
                  placeholder="Enter house/flat number, building, and street"
                  value={shippingAddress.streetLine1}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, streetLine1: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ship-line2" className={labelClass}>
                  Area / Locality (Optional)
                </label>
                <input
                  id="ship-line2"
                  placeholder="Enter area, locality, or nearby landmark (optional)"
                  value={shippingAddress.streetLine2}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, streetLine2: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="ship-city" className={labelClass}>
                  City
                </label>
                <input
                  id="ship-city"
                  required
                  placeholder="Enter your city"
                  value={shippingAddress.city}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="ship-state" className={labelClass}>
                  State
                </label>
                <input
                  id="ship-state"
                  required
                  placeholder="Enter your state"
                  value={shippingAddress.state}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, state: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="ship-zip" className={labelClass}>
                  PIN Code
                </label>
                <input
                  id="ship-zip"
                  required
                  placeholder="Enter your 6-digit PIN code"
                  value={shippingAddress.postalCode}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, postalCode: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="ship-country" className={labelClass}>
                  Country
                </label>
                <input
                  id="ship-country"
                  required
                  placeholder="Enter your country"
                  value={shippingAddress.country}
                  onChange={(e) =>
                    setShippingAddress((prev) => ({ ...prev, country: e.target.value }))
                  }
                  className={fieldClass}
                />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              <CreditCard className="h-4 w-4 text-indigo-600 dark:text-cyan-300" /> Payment Options
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="pay-method" className={labelClass}>
                  Payment Method
                </label>
                <select
                  id="pay-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={fieldClass}
                >
                  <option value="" disabled className={optionClass}>
                    Choose a payment method
                  </option>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value} className={optionClass}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pay-sim" className={labelClass}>
                  Payment Gateway Mode (Test)
                </label>
                <select
                  id="pay-sim"
                  value={simulateStatus}
                  onChange={(e) => setSimulateStatus(e.target.value)}
                  className={fieldClass}
                >
                  <option value="success" className={optionClass}>
                    Simulate Success
                  </option>
                  <option value="failure" className={optionClass}>
                    Simulate Failure (Test Decline)
                  </option>
                </select>
              </div>
            </div>
          </section>
        </form>

        <aside className="sticky top-24 space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs lg:col-span-4 dark:border-[#2B3B58] dark:bg-[#18243A]">
          <h2 className="border-b border-slate-200 pb-3 text-sm font-bold tracking-wider text-slate-600 uppercase dark:border-[#2B3B58] dark:text-slate-300">
            Order Summary
          </h2>
          <div className="space-y-2 text-sm">
            {session.items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-2">
                <span className="truncate text-slate-700 dark:text-slate-300">
                  {item.productTitle} × {item.quantity}
                </span>
                <span className="shrink-0 font-semibold text-slate-900 dark:text-slate-100">
                  {formatCurrency(item.lineTotal, session.currency)}
                </span>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-slate-200 pt-3 text-sm dark:border-[#2B3B58]">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Subtotal</span>
              <span className="text-slate-900 dark:text-slate-100">
                {formatCurrency(session.subtotal, session.currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Tax</span>
              <span className="text-slate-900 dark:text-slate-100">
                {formatCurrency(session.taxAmount, session.currency)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">Shipping</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {session.shippingFee === 0
                  ? 'FREE'
                  : formatCurrency(session.shippingFee, session.currency)}
              </span>
            </div>
            <div className="flex justify-between border-t border-dashed border-slate-300 pt-3 text-base font-extrabold text-slate-900 dark:border-[#36496C] dark:text-slate-100">
              <span>Total Payable</span>
              <span>{formatCurrency(session.totalAmount, session.currency)}</span>
            </div>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={placingOrder}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{placingOrder ? 'Processing Order...' : 'Confirm & Pay'}</span>
          </button>
        </aside>
      </div>
    </div>
  );
}
