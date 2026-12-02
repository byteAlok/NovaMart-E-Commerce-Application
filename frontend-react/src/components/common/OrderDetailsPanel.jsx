import { Clock, CreditCard, MapPin, Package, ReceiptText, User } from 'lucide-react';
import { ORDER_STATUS_META, PAYMENT_METHODS, PAYMENT_STATUS_META } from '../../utils/constants.js';
import { formatCurrency, formatDateTime } from '../../utils/formatters.js';
import { Loader } from './Loader.jsx';
import { StatusBadge } from './StatusBadge.jsx';

function formatPaymentMethod(method) {
  if (!method) return 'Not recorded';
  const match = PAYMENT_METHODS.find((m) => m.value === method);
  return match ? match.label : method.toUpperCase();
}

export function OrderDetailsPanel({ detail, loading, audience = 'customer' }) {
  if (loading) {
    return (
      <div className="py-6">
        <Loader message="Loading full order details..." />
      </div>
    );
  }

  if (!detail?.order) {
    return (
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {audience === 'seller'
          ? 'Select a customer order to inspect delivery address, item breakdown, payment info, and activity logs.'
          : 'Select an order to inspect delivery address, itemized charges, payment info, and activity events.'}
      </p>
    );
  }

  const { order, timeline = [] } = detail;
  const oMeta = ORDER_STATUS_META[order.orderStatus] || {
    label: order.orderStatus,
    tone: 'neutral',
  };
  const pMeta = PAYMENT_STATUS_META[order.paymentStatus] || {
    label: order.paymentStatus,
    tone: 'neutral',
  };
  const addr = order.shippingAddress;

  return (
    <div className="space-y-4">
      {/* Order Identity & Status */}
      <div className="space-y-2 border-b border-slate-200 pb-3 dark:border-[#2B3B58]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
            {order.orderNumber || order.orderId}
          </strong>
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge label={oMeta.label} tone={oMeta.tone} />
            <StatusBadge label={`Pay: ${pMeta.label}`} tone={pMeta.tone} />
          </div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Placed on {formatDateTime(order.createdAt)}
        </p>
      </div>

      {/* Customer & Delivery Address */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-[#EFF3F8] p-3.5 text-xs dark:border-[#36496C] dark:bg-[#202E49]">
        <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
          <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
          <span>
            {audience === 'seller' ? 'Customer & Delivery Address' : 'Delivery Address'}
          </span>
        </div>

        {order.userEmail && (
          <p className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <User className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
            <span className="truncate">{order.userEmail}</span>
          </p>
        )}

        {addr ? (
          <div className="space-y-0.5 text-slate-700 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {addr.recipientName}
              {addr.phone ? ` • ${addr.phone}` : ''}
            </p>
            <p>{addr.streetLine1}</p>
            {addr.streetLine2 && <p>{addr.streetLine2}</p>}
            <p>
              {addr.city}, {addr.state} {addr.postalCode}
            </p>
            {addr.country && <p className="uppercase">{addr.country}</p>}
          </div>
        ) : (
          <p className="text-slate-500 dark:text-slate-400">
            Delivery address details were not recorded for this legacy order.
          </p>
        )}
      </div>

      {/* Line Items */}
      {order.items?.length > 0 && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-[#EFF3F8] p-3.5 text-xs dark:border-[#36496C] dark:bg-[#202E49]">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
            <Package className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            <span>
              {audience === 'seller' ? 'Your Ordered Items' : 'Ordered Items'} ({order.items.length})
            </span>
          </div>
          <div className="divide-y divide-slate-200/80 dark:divide-[#2B3B58]">
            {order.items.map((item, idx) => (
              <div
                key={item.productId || idx}
                className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <strong className="block truncate font-semibold text-slate-900 dark:text-slate-100">
                    {item.productTitle}
                  </strong>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">
                    {formatCurrency(item.unitPrice, order.currency)} × {item.quantity}
                  </span>
                </div>
                <strong className="shrink-0 font-bold text-slate-900 dark:text-slate-100">
                  {formatCurrency(item.lineTotal, order.currency)}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment & Price Breakdown */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-[#EFF3F8] p-3.5 text-xs dark:border-[#36496C] dark:bg-[#202E49]">
        <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
          <ReceiptText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Payment &amp; Price Summary</span>
        </div>

        <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1">
              <CreditCard className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              Payment Method
            </span>
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {formatPaymentMethod(order.paymentMethod)}
            </strong>
          </div>

          {order.paymentId && (
            <div className="flex items-center justify-between gap-2">
              <span>Payment ID</span>
              <span className="max-w-[170px] truncate font-mono text-[11px] text-slate-800 dark:text-slate-200">
                {order.paymentId}
              </span>
            </div>
          )}

          {order.subtotal !== null && order.subtotal !== undefined && (
            <div className="flex justify-between pt-1">
              <span>Items Subtotal</span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {formatCurrency(order.subtotal, order.currency)}
              </span>
            </div>
          )}

          {order.taxAmount !== null && order.taxAmount !== undefined && (
            <div className="flex justify-between">
              <span>Estimated Tax</span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {formatCurrency(order.taxAmount, order.currency)}
              </span>
            </div>
          )}

          {order.shippingFee !== null && order.shippingFee !== undefined && (
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                {Number(order.shippingFee) === 0
                  ? 'Free'
                  : formatCurrency(order.shippingFee, order.currency)}
              </span>
            </div>
          )}

          <div className="flex justify-between border-t border-slate-300/80 pt-2 text-sm font-extrabold text-slate-900 dark:border-[#36496C] dark:text-slate-100">
            <span>Order Total</span>
            <span>{formatCurrency(order.totalAmount, order.currency)}</span>
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="border-t border-slate-200 pt-3 dark:border-[#2B3B58]">
        <div className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-600 uppercase dark:text-slate-300">
          <Clock className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
          <span>Activity Timeline</span>
        </div>
        {timeline.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-400">No timeline events recorded.</p>
        ) : (
          <ul className="space-y-3 border-l-2 border-indigo-400 pl-4 dark:border-cyan-400/60">
            {timeline.map((evt) => (
              <li key={evt.id} className="relative space-y-0.5 text-sm">
                <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-indigo-600 dark:bg-cyan-400" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {evt.eventType}
                  </strong>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-[#253552] dark:text-slate-200">
                    {evt.actorService}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">{evt.description}</p>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  {formatDateTime(evt.occurredAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
