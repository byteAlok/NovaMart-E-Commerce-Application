import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Armchair,
  BookOpen,
  Car,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Dumbbell,
  Gamepad2,
  Package,
  ShieldCheck,
  Shirt,
  ShoppingBasket,
  Sparkles,
  Store,
  Tag,
  Truck,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { productApi } from '../../api/product.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useCart } from '../../hooks/useCart.js';
import { TOP_CATEGORIES, normalizeStandardCategories } from '../../utils/constants.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { Alert } from '../../components/common/Alert.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { ProductCard } from '../../components/product/ProductCard.jsx';

const CATEGORY_ICONS = {
  electronics: Cpu,
  fashion: Shirt,
  'home-kitchen': UtensilsCrossed,
  'beauty-personal-care': Sparkles,
  'grocery-food': ShoppingBasket,
  furniture: Armchair,
  'sports-fitness': Dumbbell,
  'books-stationery': BookOpen,
  'toys-games': Gamepad2,
  automotive: Car,
};

const HERO_BANNERS = [
  {
    id: 'electronics-hero',
    badge: 'ELECTRONICS SHOWCASE',
    title: 'Next-Gen Electronics & Smart Tech',
    subtitle:
      'Shop wireless audio, smartphones, laptops, and smart devices from verified NovaMart sellers.',
    ctaLabel: 'Shop Electronics',
    categorySlug: 'electronics',
    image: '/images/hero-electronics.jpg',
    bgClass: 'from-indigo-950 via-slate-900 to-cyan-950',
  },
  {
    id: 'fashion-hero',
    badge: 'FASHION COLLECTION',
    title: 'Modern Apparel, Footwear & Everyday Style',
    subtitle:
      'Explore fresh outerwear, sneakers, watches, and essentials curated for every season.',
    ctaLabel: 'Explore Fashion',
    categorySlug: 'fashion',
    image: '/images/hero-fashion.jpg',
    bgClass: 'from-violet-950 via-indigo-950 to-slate-900',
  },
  {
    id: 'home-kitchen-hero',
    badge: 'HOME & KITCHEN FEST',
    title: 'Elevate Your Home, Kitchen & Living Space',
    subtitle:
      'Discover modern kitchen appliances, cookware, lighting, and daily household essentials.',
    ctaLabel: 'Shop Home & Kitchen',
    categorySlug: 'home-kitchen',
    image: '/images/hero-home.jpg',
    bgClass: 'from-slate-900 via-teal-950 to-indigo-950',
  },
];

const PROMO_CARDS = [
  {
    tag: 'ELECTRONICS',
    title: 'Smart Devices & Tech Upgrades',
    desc: 'Browse verified smartphones, keyboards, laptops, and smart accessories.',
    cta: 'Shop Electronics',
    categorySlug: 'electronics',
    gradient: 'from-indigo-700 via-indigo-800 to-blue-900',
    image: '/images/prod-laptop.jpg',
  },
  {
    tag: 'FASHION',
    title: 'Everyday Apparel & Footwear',
    desc: 'Curated clothing, sneakers, watches, and daily style essentials.',
    cta: 'Explore Fashion',
    categorySlug: 'fashion',
    gradient: 'from-violet-700 via-purple-800 to-indigo-900',
    image: '/images/prod-jacket.jpg',
  },
  {
    tag: 'HOME & KITCHEN',
    title: 'Modern Home & Kitchen Gear',
    desc: 'Upgrade your kitchen counter and dining experience with quality essentials.',
    cta: 'Shop Home & Kitchen',
    categorySlug: 'home-kitchen',
    gradient: 'from-teal-700 via-cyan-800 to-slate-900',
    image: '/images/prod-espresso.jpg',
  },
];

export function HomePage() {
  const { isSeller } = useAuth();
  const { addToCart } = useCart();

  const [activeSlide, setActiveSlide] = useState(0);
  const [categories, setCategories] = useState(TOP_CATEGORIES);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const loadStorefrontData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catRes, prodRes] = await Promise.all([
        productApi.listCategories(),
        productApi.listProducts({ page: 1, limit: 100, sortBy: 'createdAt', sortOrder: 'desc' }),
      ]);
      setCategories(normalizeStandardCategories(catRes.data || []));
      setProducts(prodRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefrontData();
  }, [loadStorefrontData]);

  const categoryIdBySlug = useMemo(
    () => new Map(categories.map((cat) => [cat.slug, cat.id])),
    [categories],
  );

  const productsByCategory = useMemo(() => {
    const grouped = new Map(categories.map((c) => [c.id, []]));
    for (const product of products) {
      if (grouped.has(product.categoryId)) {
        grouped.get(product.categoryId).push(product);
      }
    }
    return grouped;
  }, [categories, products]);

  const featuredProducts = useMemo(() => products.slice(0, 8), [products]);

  const handleAddToCart = async (product) => {
    setToast(null);
    try {
      await addToCart(product, 1);
      setToast({ type: 'success', message: `Added "${product.title}" to your cart.` });
    } catch (err) {
      setToast({ type: 'danger', message: extractErrorMessage(err) });
    }
  };

  const getCategoryUrl = (slug) => {
    const id = categoryIdBySlug.get(slug);
    return id ? `/products?categoryId=${id}` : '/products';
  };

  const currentHero = HERO_BANNERS[activeSlide];

  return (
    <div className="space-y-6 lg:space-y-8">
      {toast && <Alert type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* 1. Hero Promotional Banner Carousel */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-300/70 shadow-md dark:border-[#2B3B58]">
        <div
          className={`relative grid min-h-[290px] items-center bg-gradient-to-r ${currentHero.bgClass} sm:min-h-[360px] lg:min-h-[400px] md:grid-cols-12`}
        >
          <img
            src={currentHero.image}
            alt={currentHero.title}
            className="absolute inset-0 h-full w-full object-cover object-right opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1221]/95 via-[#0F172A]/80 to-[#0F172A]/25" />

          <div className="relative z-10 space-y-4 px-8 py-10 text-white sm:px-14 md:col-span-7 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3.5 py-1 text-xs font-extrabold tracking-wider text-amber-300 uppercase backdrop-blur-xs">
              <Zap className="h-3.5 w-3.5" />
              {currentHero.badge}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-tight">
              {currentHero.title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {currentHero.subtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={getCategoryUrl(currentHero.categorySlug)}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300"
              >
                {currentHero.ctaLabel}
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center rounded-lg border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-white/60 hover:bg-white/20"
              >
                Browse All Products
              </Link>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Previous banner"
          onClick={() =>
            setActiveSlide((prev) => (prev - 1 + HERO_BANNERS.length) % HERO_BANNERS.length)
          }
          className="absolute top-1/2 left-0 z-20 -translate-y-1/2 rounded-r-lg border border-l-0 border-white/20 bg-slate-900/75 px-2.5 py-5 text-white backdrop-blur-xs transition hover:bg-slate-900"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="Next banner"
          onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_BANNERS.length)}
          className="absolute top-1/2 right-0 z-20 -translate-y-1/2 rounded-l-lg border border-r-0 border-white/20 bg-slate-900/75 px-2.5 py-5 text-white backdrop-blur-xs transition hover:bg-slate-900"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {HERO_BANNERS.map((banner, idx) => (
            <button
              key={banner.id}
              type="button"
              aria-label={`Show slide ${idx + 1}`}
              onClick={() => setActiveSlide(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === activeSlide ? 'w-7 bg-amber-400' : 'w-2 bg-white/45 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 3. Live Latest Products */}
      <section className="rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs sm:p-6 dark:border-[#2B3B58] dark:bg-[#18243A]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#2B3B58]">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-slate-100">
              Latest Marketplace Products
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Live inventory retrieved directly from the NovaMart Product Service
            </p>
          </div>
          <Link
            to="/products"
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white uppercase shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            View All Products
          </Link>
        </div>

        {loading ? (
          <Loader message="Loading live marketplace products..." />
        ) : error ? (
          <Alert type="danger" title="Unable to load live products" message={error} />
        ) : featuredProducts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-[#EFF3F8] p-8 text-center dark:border-[#36496C] dark:bg-[#202E49]">
            <Package className="mx-auto mb-2.5 h-10 w-10 text-slate-400 dark:text-slate-500" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No active products available yet.
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Products added by verified sellers will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Promotional Offer 3-Card Banner Grid */}
      <section className="grid gap-4 md:grid-cols-3">
        {PROMO_CARDS.map((promo) => (
          <Link
            key={promo.title}
            to={getCategoryUrl(promo.categorySlug)}
            className={`group relative flex items-center justify-between overflow-hidden rounded-xl border border-white/15 bg-gradient-to-r ${promo.gradient} p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-[#36496C]`}
          >
            <div className="z-10 max-w-[65%] space-y-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-cyan-200 uppercase">
                <Tag className="h-3 w-3" /> {promo.tag}
              </span>
              <h3 className="text-base font-extrabold leading-snug text-white sm:text-lg">
                {promo.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-200">{promo.desc}</p>
              <span className="inline-block pt-1 text-xs font-bold text-amber-300 group-hover:underline">
                {promo.cta} →
              </span>
            </div>
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 p-2 shadow-md transition duration-300 group-hover:scale-105">
              <img
                src={promo.image}
                alt={promo.title}
                className="h-full w-full object-contain"
              />
            </div>
          </Link>
        ))}
      </section>

      {/* 5. Top 10 Standardized Category Product Sections (Live Product Mapping Only) */}
      <div className="space-y-6">
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.slug] || Tag;
          const catProducts = (productsByCategory.get(cat.id) || []).slice(0, 4);

          return (
            <section
              key={cat.id}
              className="rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs sm:p-6 dark:border-[#2B3B58] dark:bg-[#18243A]"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#2B3B58]">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cat.iconBgClass || 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-slate-100">
                        {cat.name}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${cat.badgeClass || 'bg-slate-200 text-slate-700 dark:bg-[#253552] dark:text-slate-200'}`}
                      >
                        {(productsByCategory.get(cat.id) || []).length}{' '}
                        {(productsByCategory.get(cat.id) || []).length === 1 ? 'Product' : 'Products'}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  to={`/products?categoryId=${cat.id}`}
                  className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white uppercase shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  View All
                </Link>
              </div>

              {loading ? (
                <Loader message={`Loading ${cat.name} products...`} />
              ) : catProducts.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {catProducts.map((product) => (
                    <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-[#EFF3F8] px-4 py-5 text-sm dark:border-[#36496C] dark:bg-[#202E49]">
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 shrink-0 text-slate-400 dark:text-slate-400" />
                    <span className="text-xs font-medium text-slate-700 sm:text-sm dark:text-slate-300">
                      No products listed in <strong>{cat.name}</strong> yet.
                    </span>
                  </div>
                  <Link
                    to={isSeller ? '/seller/products/new' : '/products'}
                    className="rounded-lg border border-slate-300 bg-[#F9FBFD] px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50 dark:border-[#36496C] dark:bg-[#18243A] dark:text-cyan-300 dark:hover:border-cyan-400 dark:hover:bg-[#263859]"
                  >
                    {isSeller ? 'Add Product to Category' : 'Browse All Products'}
                  </Link>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* 6. Seller Callout & Marketplace Trust Banner */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-5 rounded-xl border border-indigo-900/30 bg-gradient-to-r from-[#131D31] via-[#1C2A47] to-[#23325A] p-6 text-white shadow-sm sm:flex-row sm:items-center lg:col-span-8 dark:border-[#36496C]">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/15 px-3 py-1 text-xs font-extrabold text-cyan-200">
              <Store className="h-3.5 w-3.5" /> NOVAMART SELLER STUDIO
            </span>
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">
              Launch Your Online Storefront in Minutes
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-200">
              Register as a verified seller, publish products across all 10 categories, and fulfill customer orders cleanly.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              to="/seller/register"
              className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300"
            >
              Start Selling
            </Link>
            <Link
              to="/seller/login"
              className="rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/60 hover:bg-white/10"
            >
              Seller Login
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1 dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <strong className="block text-sm text-slate-900 dark:text-slate-100">
                Express Delivery
              </strong>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Free shipping on orders over $100
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <strong className="block text-sm text-slate-900 dark:text-slate-100">
                OTP Verified Accounts
              </strong>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Secure JWT &amp; multi-method checkout
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-400/20 dark:text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <strong className="block text-sm text-slate-900 dark:text-slate-100">
                Curated Quality
              </strong>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Verified buyer ratings &amp; reviews
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
