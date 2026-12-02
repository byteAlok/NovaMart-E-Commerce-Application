import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { checkoutApi } from '../../api/checkout.api.js';
import { paymentApi } from '../../api/payment.api.js';
import { useCart } from '../../hooks/useCart.js';
import { ORDER_STATUS_META, PAYMENT_METHODS, PAYMENT_STATUS_META } from '../../utils/constants.js';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../../utils/formatters.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function PaymentPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const { refreshCart } = useCart();

  const [order, setOrder] = useState(location.state?.order || null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [retryMethod, setRetryMethod] = useState('card');
  const [error, setError] = useState(null);
  const [infoMsg, setInfoMsg] = useState(
    location.state?.justPlaced ? 'Your order has been placed and confirmed!' : null,
  );

  const loadPaymentData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [orderRes, payRes] = await Promise.all([
        checkoutApi.getOrder(orderId),
        paymentApi.getPaymentByOrderId(orderId).catch(() => ({ data: null })),
      ]);
      setOrder(orderRes.data);
      setPayment(payRes.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadPaymentData();
  }, [loadPaymentData]);

  const handleRetryPayment = async () => {
    if (!order || retrying) return;
    setRetrying(true);
    setError(null);
    setInfoMsg(null);
    try {
      const res = await paymentApi.createPayment({
        orderId: order.id,
        amount: order.totalAmount,
        currency: order.currency,
        paymentMethod: retryMethod,
        simulateStatus: 'success',
      });
      setPayment(res.data);
      await Promise.all([loadPaymentData(), refreshCart()]);
      setInfoMsg('Payment succeeded! Your order is confirmed.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setRetrying(false);
    }
  };

  if (loading) return <Loader message="Loading payment status..." />;

  const statusKey = payment?.status || order?.paymentStatus || 'pending';
  const statusMeta = PAYMENT_STATUS_META[statusKey] || { label: statusKey, tone: 'neutral' };
  const isPaid = statusKey === 'succeeded' || statusKey === 'paid';
  const resolvedOrderStatus = order?.status || (isPaid ? 'confirmed' : 'pending_payment');
  const orderStatusMeta = ORDER_STATUS_META[resolvedOrderStatus] || {
    label: resolvedOrderStatus,
    tone: 'neutral',
  };
  const optionClass = 'bg-[#F8FAFC] text-slate-900 dark:bg-[#202E49] dark:text-slate-100';

  return (
    <div className="mx-auto max-w-3xl space-y-5 py-2">
      {infoMsg && <Alert type="success" message={infoMsg} onClose={() => setInfoMsg(null)} />}
      {error && <Alert type="danger" message={error} onClose={() => setError(null)} />}

      <div className="space-y-5 rounded-2xl border border-slate-200/90 bg-[#F9FBFD] p-6 shadow-xs sm:p-8 dark:border-[#2B3B58] dark:bg-[#18243A]">
        <div className="flex items-center gap-4">
          {isPaid ? (
            <CheckCircle2 className="h-12 w-12 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <XCircle className="h-12 w-12 shrink-0 text-red-600 dark:text-red-400" />
          )}
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              {resolvedOrderStatus === 'confirmed' || isPaid
                ? 'Order Confirmed'
                : 'Payment Status'}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <span>Order {order?.orderNumber || orderId}</span>
              <StatusBadge label={`Order: ${orderStatusMeta.label}`} tone={orderStatusMeta.tone} />
              <StatusBadge label={`Pay: ${statusMeta.label}`} tone={statusMeta.tone} />
            </div>
          </div>
        </div>

        {payment && (
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-[#EFF3F8] p-4 sm:grid-cols-2 md:grid-cols-3 dark:border-[#36496C] dark:bg-[#202E49]">
            <div>
              <span className="block text-xs text-slate-600 dark:text-slate-400">Payment ID</span>
              <strong className="break-all text-xs font-semibold text-slate-900 dark:text-slate-100">
                {payment.paymentId}
              </strong>
            </div>
            <div>
              <span className="block text-xs text-slate-600 dark:text-slate-400">
                Gateway Reference
              </span>
              <strong className="text-sm text-slate-900 dark:text-slate-100">
                {payment.gatewayReference}
              </strong>
            </div>
            <div>
              <span className="block text-xs text-slate-600 dark:text-slate-400">Amount</span>
              <strong className="text-sm text-slate-900 dark:text-slate-100">
                {formatCurrency(payment.amount, payment.currency)}
              </strong>
            </div>
            <div>
              <span className="block text-xs text-slate-600 dark:text-slate-400">Method</span>
              <strong className="text-sm uppercase text-slate-900 dark:text-slate-100">
                {payment.paymentMethod}
              </strong>
            </div>
            <div>
              <span className="block text-xs text-slate-600 dark:text-slate-400">Processed At</span>
              <strong className="text-sm text-slate-900 dark:text-slate-100">
                {formatDateTime(payment.createdAt)}
              </strong>
            </div>
            {payment.failureReason && (
              <div>
                <span className="block text-xs text-slate-600 dark:text-slate-400">
                  Failure Reason
                </span>
                <strong className="text-sm text-red-600 dark:text-red-400">
                  {payment.failureReason}
                </strong>
              </div>
            )}
          </div>
        )}

        {!isPaid && order && (
          <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50/90 p-4 dark:border-amber-400/40 dark:bg-amber-400/15">
            <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200">Retry Payment</h3>
            <div className="flex flex-wrap gap-3">
              <select
                aria-label="Choose payment method"
                value={retryMethod}
                onChange={(e) => setRetryMethod(e.target.value)}
                className="rounded-lg border border-amber-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100"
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
              <button
                type="button"
                disabled={retrying}
                onClick={handleRetryPayment}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <RefreshCw className={`h-4 w-4 ${retrying ? 'animate-spin' : ''}`} />
                <span>{retrying ? 'Processing...' : 'Retry Payment (Success)'}</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4 dark:border-[#2B3B58]">
          <Link
            to="/orders"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            View Order History
          </Link>
          <Link
            to="/products"
            className="rounded-lg border border-slate-300 bg-[#EFF3F8] px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200/70 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
