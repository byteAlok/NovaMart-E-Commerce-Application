import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, FileText, MapPin } from 'lucide-react';
import { orderHistoryApi } from '../../api/orderHistory.api.js';
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../utils/constants.js';
import { extractErrorMessage, formatCurrency, formatDateTime } from '../../utils/formatters.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { OrderDetailsPanel } from '../../components/common/OrderDetailsPanel.jsx';

export function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await orderHistoryApi.getSellerOrders({
        page,
        limit: 10,
        status: statusFilter,
      });
      setOrders(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  const handleInspect = useCallback(async (orderId) => {
    setDetailLoading(true);
    setError(null);
    try {
      const res = await orderHistoryApi.getOrderDetail(orderId);
      setSelectedDetail(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (orders.length > 0 && !orders.some((o) => o.orderId === selectedDetail?.order?.orderId)) {
      handleInspect(orders[0].orderId);
    } else if (orders.length === 0) {
      setSelectedDetail(null);
    }
  }, [orders, selectedDetail?.order?.orderId, handleInspect]);

  const optionClass = 'bg-[#F8FAFC] text-slate-900 dark:bg-[#202E49] dark:text-slate-100';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            Seller Orders
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            View customer orders containing your products and inspect activity logs.
          </p>
        </div>
        <select
          aria-label="Filter seller orders by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:focus:border-indigo-400"
        >
          <option value="" className={optionClass}>
            All Order Statuses
          </option>
          <option value="confirmed" className={optionClass}>
            Confirmed
          </option>
          <option value="pending_payment" className={optionClass}>
            Pending Payment
          </option>
          <option value="payment_failed" className={optionClass}>
            Payment Failed
          </option>
        </select>
      </div>

      {error && <Alert type="danger" message={error} onClose={() => setError(null)} />}

      {loading ? (
        <Loader message="Loading seller orders..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No seller orders yet"
          description="Orders containing your products will appear here once customers check out."
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_420px]">
          <div className="space-y-4">
            {orders.map((order) => {
              const oMeta = ORDER_STATUS_META[order.orderStatus] || {
                label: order.orderStatus,
                tone: 'neutral',
              };
              const pMeta = PAYMENT_STATUS_META[order.paymentStatus] || {
                label: order.paymentStatus,
                tone: 'neutral',
              };
              const isSelected = selectedDetail?.order?.orderId === order.orderId;
              const addr = order.shippingAddress;

              return (
                <article
                  key={order.orderId}
                  className={`space-y-4 rounded-xl border bg-[#F9FBFD] p-5 shadow-xs transition dark:bg-[#18243A] ${
                    isSelected
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20 dark:border-cyan-400 dark:ring-cyan-400/25'
                      : 'border-slate-200/90 dark:border-[#2B3B58]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-[#2B3B58]">
                    <div>
                      <strong className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {order.orderNumber || order.orderId}
                      </strong>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        Buyer: {addr?.recipientName ? `${addr.recipientName} (${order.userEmail || order.userId})` : order.userEmail || order.userId} • {formatDateTime(order.createdAt)}
                      </p>
                      {addr && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                          <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
                          <span>
                            {addr.city}, {addr.state} {addr.postalCode}
                            {addr.phone ? ` • ${addr.phone}` : ''}
                          </span>
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge label={oMeta.label} tone={oMeta.tone} />
                      <StatusBadge label={`Pay: ${pMeta.label}`} tone={pMeta.tone} />
                    </div>
                  </div>

                  {order.items?.length > 0 && (
                    <div className="space-y-2 rounded-lg border border-slate-200 bg-[#EFF3F8] p-3.5 text-sm dark:border-[#36496C] dark:bg-[#202E49]">
                      {order.items.map((item, idx) => (
                        <div
                          key={item.productId || idx}
                          className="flex items-center justify-between gap-4 text-slate-700 dark:text-slate-300"
                        >
                          <span>
                            {item.productTitle} × {item.quantity}
                          </span>
                          <strong className="font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(item.lineTotal, order.currency)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      Order Total:{' '}
                      <strong className="text-slate-900 dark:text-slate-100">
                        {formatCurrency(order.totalAmount, order.currency)}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleInspect(order.orderId)}
                      className="rounded-lg border border-slate-300 bg-[#EFF3F8] px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:border-indigo-500 hover:bg-indigo-50 dark:border-[#36496C] dark:bg-[#202E49] dark:text-cyan-300 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200"
                    >
                      {isSelected ? 'Viewing Full Details' : 'View Full Details'}
                    </button>
                  </div>
                </article>
              );
            })}
            <div className="rounded-xl border border-slate-200/90 bg-[#F9FBFD] px-5 py-4 dark:border-[#2B3B58] dark:bg-[#18243A]">
              <Pagination pagination={pagination} onPageChange={setPage} />
            </div>
          </div>

          <aside className="sticky top-20 space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
            <h2 className="flex items-center gap-2 border-b border-slate-200 pb-3 text-base font-bold text-slate-900 dark:border-[#2B3B58] dark:text-slate-100">
              <FileText size={18} className="text-indigo-600 dark:text-cyan-300" />
              <span>Full Order Details</span>
            </h2>
            <OrderDetailsPanel detail={selectedDetail} loading={detailLoading} audience="seller" />
          </aside>
        </div>
      )}
    </div>
  );
}
