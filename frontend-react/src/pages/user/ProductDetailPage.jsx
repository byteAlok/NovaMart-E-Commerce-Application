import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Package, ShoppingCart, Star, Store } from 'lucide-react';
import { productApi } from '../../api/product.api.js';
import { sellerProfileApi } from '../../api/sellerProfile.api.js';
import { resolveAssetUrl } from '../../config/loadConfig.js';
import { useCart } from '../../hooks/useCart.js';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters.js';
import { ProductReviews } from '../../components/product/ProductReviews.jsx';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { MediaImage } from '../../components/common/MediaImage.jsx';

export function ProductDetailPage() {
  const { productId } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [storeInfo, setStoreInfo] = useState(null);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productApi.getProduct(productId);
      const prod = res.data;
      setProduct(prod);

      if (prod?.sellerId) {
        sellerProfileApi
          .getPublicStore(prod.sellerId)
          .then((storeRes) => setStoreInfo(storeRes.data))
          .catch(() => setStoreInfo(null));
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    setSelectedImgIdx(0);
    setQuantity(1);
    loadProduct();
  }, [loadProduct]);

  const handleAddToCart = async () => {
    if (!product || adding) return;
    setAdding(true);
    setToast(null);
    try {
      await addToCart(product, quantity);
      setToast({ type: 'success', message: `Added ${quantity} × "${product.title}" to cart.` });
    } catch (err) {
      setToast({ type: 'danger', message: extractErrorMessage(err) });
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Loader message="Loading product details..." />;
  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Products
        </Link>
        <Alert type="danger" message={error} />
      </div>
    );
  }
  if (!product) return null;

  const images = product.images || [];
  const activeImageUrl = resolveAssetUrl('product', images[selectedImgIdx]?.url);
  const inStock = product.stockQuantity > 0;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Catalog
        </Link>
      </div>

      {toast && <Alert type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <div className="grid gap-8 rounded-2xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs sm:p-8 lg:grid-cols-12 dark:border-[#2B3B58] dark:bg-[#18243A]">
        {/* Image Gallery */}
        <div className="space-y-3 lg:col-span-5">
          <div className="flex h-80 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#EFF3F8] p-5 sm:h-96 dark:border-[#36496C] dark:bg-slate-200/95">
            <MediaImage
              src={activeImageUrl}
              alt={product.title}
              fallbackIcon={Package}
              iconClassName="h-16 w-16"
              fallbackClassName="text-slate-400 dark:text-slate-500"
              className="h-full w-full object-contain"
            />
          </div>

          {images.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setSelectedImgIdx(idx)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 bg-[#EFF3F8] p-1 transition dark:bg-slate-200/95 ${
                    idx === selectedImgIdx
                      ? 'border-indigo-600 dark:border-cyan-400'
                      : 'border-slate-300 hover:border-slate-400 dark:border-[#36496C]'
                  }`}
                >
                  <MediaImage
                    src={resolveAssetUrl('product', img.url)}
                    alt={`${product.title} ${idx + 1}`}
                    fallbackIcon={Package}
                    iconClassName="h-5 w-5"
                    fallbackClassName="text-slate-400 dark:text-slate-500"
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            {product.categoryName && (
              <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                {product.categoryName}
              </span>
            )}
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Product Code: {product.sku}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-slate-100">
            {product.title}
          </h1>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white dark:bg-emerald-500/20 dark:text-emerald-300">
              {Number(product.averageRating || 0).toFixed(1)}
              <Star className="h-3 w-3 fill-current" />
            </span>
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {product.reviewCount || 0} Ratings &amp; Reviews
            </span>
          </div>

          <div className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {formatCurrency(product.price, product.currency)}
          </div>

          <div>
            <span
              className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${
                inStock
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
              }`}
            >
              {inStock ? `${product.stockQuantity} units available` : 'Currently out of stock'}
            </span>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {product.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center gap-2">
              <label
                htmlFor="detail-qty"
                className="text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                Quantity
              </label>
              <input
                id="detail-qty"
                type="number"
                min={1}
                max={Math.min(99, Math.max(1, product.stockQuantity))}
                placeholder="Qty"
                value={quantity}
                disabled={!inStock}
                onChange={(e) => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
                className="w-20 rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400"
              />
            </div>

            <button
              type="button"
              disabled={!inStock || adding}
              onClick={handleAddToCart}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>{adding ? 'Adding to Cart...' : 'Add to Cart'}</span>
            </button>

            <Link
              to="/cart"
              className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Go to Cart
            </Link>
          </div>

          {storeInfo && (
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-[#EFF3F8] p-3.5 dark:border-[#36496C] dark:bg-[#202E49]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-300 bg-indigo-100 text-indigo-600 dark:border-[#36496C] dark:bg-indigo-500/20 dark:text-cyan-300">
                <MediaImage
                  src={resolveAssetUrl('sellerProfile', storeInfo.logoUrl)}
                  alt={storeInfo.storeName}
                  fallbackIcon={Store}
                  iconClassName="h-5 w-5"
                  fallbackClassName="text-indigo-600 dark:text-cyan-300"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <strong className="block text-sm text-slate-900 dark:text-slate-100">
                  Sold by {storeInfo.storeName}
                </strong>
                {storeInfo.storeSettings?.shippingPolicy && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {storeInfo.storeSettings.shippingPolicy}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <ProductReviews productId={productId} onStatsChanged={loadProduct} />
    </div>
  );
}
