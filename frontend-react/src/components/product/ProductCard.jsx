import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Package } from 'lucide-react';
import { resolveAssetUrl } from '../../config/loadConfig.js';
import { formatCurrency } from '../../utils/formatters.js';
import { MediaImage } from '../common/MediaImage.jsx';

export function ProductCard({ product, onAddToCart }) {
  const [adding, setAdding] = useState(false);

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    null;
  const resolvedImage = resolveAssetUrl('product', primaryImage);
  const inStock = product.stockQuantity > 0;

  const mrp = Number(product.compareAtPrice || product.originalPrice || 0);
  const price = Number(product.price || 0);
  const discountPct = mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!inStock || adding) return;
    setAdding(true);
    try {
      await onAddToCart(product);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-3.5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-lg dark:border-[#2B3B58] dark:bg-[#18243A] dark:hover:border-cyan-400/70 dark:hover:shadow-indigo-950/30">
      <Link
        to={`/products/${product.id}`}
        className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-[#EFF3F8] p-4 dark:bg-slate-200/95"
      >
        <MediaImage
          src={resolvedImage}
          alt={product.title}
          fallbackIcon={Package}
          iconClassName="h-12 w-12"
          fallbackClassName="text-slate-400 dark:text-slate-500"
          loading="lazy"
          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
        />

        {product.categoryName && (
          <span className="absolute top-2 left-2 rounded-md bg-indigo-700/90 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
            {product.categoryName}
          </span>
        )}

        {discountPct > 0 && (
          <span className="absolute right-2 bottom-2 rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950 shadow-xs">
            {discountPct}% OFF
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 pt-3.5">
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 transition hover:text-indigo-600 dark:text-slate-100 dark:hover:text-cyan-300"
        >
          {product.title}
        </Link>

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white dark:bg-emerald-500/20 dark:text-emerald-300">
            <span>{Number(product.averageRating || 0).toFixed(1)}</span>
            <Star className="h-3 w-3 fill-current" />
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            ({product.reviewCount || 0})
          </span>
          <span
            className={`ml-auto rounded px-2 py-0.5 text-[11px] font-semibold ${
              inStock
                ? 'bg-emerald-100/80 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                : 'bg-red-100/80 text-red-800 dark:bg-red-500/20 dark:text-red-300'
            }`}
          >
            {inStock ? `${product.stockQuantity} left` : 'Out of stock'}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-slate-200 pt-3 dark:border-[#2B3B58]">
          <div>
            <strong className="block text-lg font-extrabold text-slate-900 dark:text-slate-100">
              {formatCurrency(product.price, product.currency)}
            </strong>
            {discountPct > 0 && (
              <span className="text-xs text-slate-500 line-through dark:text-slate-400">
                {formatCurrency(mrp, product.currency)}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={!inStock || adding}
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{adding ? 'Adding...' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
