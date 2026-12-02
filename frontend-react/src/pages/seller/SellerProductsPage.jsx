import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Edit2, Package, PlusCircle, Trash2 } from 'lucide-react';
import { productApi } from '../../api/product.api.js';
import { resolveAssetUrl } from '../../config/loadConfig.js';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';
import { MediaImage } from '../../components/common/MediaImage.jsx';

export function SellerProductsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (location.state?.toast) {
      setAlert(location.state.toast);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productApi.listSellerProducts({ page, limit: 10 });
      setProducts(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.title}"? This action cannot be undone.`)) return;
    setDeletingId(product.id);
    setAlert(null);
    try {
      await productApi.deleteProduct(product.id);
      setAlert({ type: 'success', message: `Deleted "${product.title}".` });
      await loadProducts();
    } catch (err) {
      setAlert({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            My Products
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage your active and draft products, stock, and images.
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

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      {loading ? (
        <Loader message="Loading your product catalog..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products listed yet"
          description="Add your first product to start selling on the marketplace."
          action={
            <Link
              to="/seller/products/new"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Add Product
            </Link>
          }
        />
      ) : (
        <div className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#EFF3F8] text-xs font-bold uppercase tracking-wide text-slate-700 dark:border-[#2B3B58] dark:bg-[#202E49] dark:text-slate-300">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Product Code</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#2B3B58]">
                {products.map((product) => {
                  const thumb = resolveAssetUrl(
                    'product',
                    product.images?.find((i) => i.isPrimary)?.url || product.images?.[0]?.url,
                  );
                  return (
                    <tr
                      key={product.id}
                      className="transition hover:bg-slate-100/80 dark:hover:bg-[#202E49]/70"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-[#EFF3F8] p-0.5 text-slate-500 dark:border-[#36496C] dark:bg-slate-200/95 dark:text-slate-600">
                            <MediaImage
                              src={thumb}
                              alt={product.title}
                              fallbackIcon={Package}
                              iconClassName="h-4 w-4"
                              fallbackClassName="text-slate-500 dark:text-slate-600"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <strong className="max-w-[260px] truncate font-semibold text-slate-900 dark:text-slate-100">
                            {product.title}
                          </strong>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {product.sku}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        {product.categoryName || '—'}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(product.price, product.currency)}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        {product.stockQuantity}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          label={product.isActive ? 'Active' : 'Inactive'}
                          tone={product.isActive ? 'success' : 'neutral'}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/seller/products/${product.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-[#EFF3F8] px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-500 hover:text-indigo-700 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            disabled={deletingId === product.id}
                            onClick={() => handleDelete(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/40 dark:bg-red-500/15 dark:text-red-300 dark:hover:bg-red-500/25"
                          >
                            <Trash2 size={13} />
                            <span>{deletingId === product.id ? 'Deleting...' : 'Delete'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
}
