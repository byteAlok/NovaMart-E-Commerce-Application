import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { productApi } from '../../api/product.api.js';
import { useCart } from '../../hooks/useCart.js';
import { PRODUCT_SORT_OPTIONS, normalizeStandardCategories } from '../../utils/constants.js';
import { extractErrorMessage } from '../../utils/formatters.js';
import { ProductCard } from '../../components/product/ProductCard.jsx';
import { Alert } from '../../components/common/Alert.jsx';
import { CategorySelect } from '../../components/common/CategorySelect.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';

const filterInputClass =
  'w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400';
const filterOptionClass = 'bg-[#F8FAFC] text-slate-900 dark:bg-[#202E49] dark:text-slate-100';
const filterLabelClass = 'mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200';

export function ProductListPage() {
  const { addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') || '';
  const urlCategory = searchParams.get('categoryId') || '';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12,
    search: urlSearch,
    categoryId: urlCategory,
    minPrice: '',
    maxPrice: '',
    inStock: '',
    sort: 'createdAt:desc',
  });

  useEffect(() => {
    setSearchInput(urlSearch);
    setFilters((prev) => ({
      ...prev,
      search: urlSearch,
      categoryId: urlCategory,
      page: 1,
    }));
  }, [urlSearch, urlCategory]);

  useEffect(() => {
    productApi
      .listCategories()
      .then((res) => setCategories(normalizeStandardCategories(res.data || [])))
      .catch(() => setCategories([]));
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [sortBy, sortOrder] = filters.sort.split(':');
    try {
      const res = await productApi.listProducts({
        page: filters.page,
        limit: filters.limit,
        search: filters.search,
        categoryId: filters.categoryId,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        inStock: filters.inStock,
        sortBy,
        sortOrder,
      });
      setProducts(res.data || []);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    const nextParams = new URLSearchParams(searchParams);
    if (trimmed) nextParams.set('search', trimmed);
    else nextParams.delete('search');
    setSearchParams(nextParams);
  };

  const handleAddToCart = async (product) => {
    setToast(null);
    try {
      await addToCart(product, 1);
      setToast({ type: 'success', message: `Added "${product.title}" to cart.` });
    } catch (err) {
      setToast({ type: 'danger', message: extractErrorMessage(err) });
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({});
    setFilters({
      page: 1,
      limit: 12,
      search: '',
      categoryId: '',
      minPrice: '',
      maxPrice: '',
      inStock: '',
      sort: 'createdAt:desc',
    });
  };

  const activeCategory = categories.find((c) => c.id === filters.categoryId) || null;

  return (
    <div className="space-y-4">
      {/* Top Search & Sort Header */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200/90 bg-[#F9FBFD] px-4 py-2.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-3 dark:border-[#2B3B58] dark:bg-[#18243A]">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h1 className="text-lg leading-tight font-extrabold text-slate-900 sm:text-xl dark:text-slate-100">
            {filters.search
              ? `Results for "${filters.search}"`
              : activeCategory
                ? activeCategory.name
                : 'All Products'}
          </h1>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {pagination ? `${pagination.totalItems} product(s) found` : 'Live catalog from Product Service'}
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 sm:max-w-sm lg:max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products by name or keyword..."
              className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-1.5 pr-3 pl-8 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-bold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Search
          </button>
        </form>
      </div>

      {toast && <Alert type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      {/* Sidebar Filters + Product Grid */}
      <div className="grid items-start gap-6 lg:grid-cols-[270px_1fr]">
        <aside className="space-y-4 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs dark:border-[#2B3B58] dark:bg-[#18243A]">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#2B3B58]">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
              <SlidersHorizontal className="h-4 w-4 text-indigo-600 dark:text-cyan-300" /> Filters
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
            >
              <RotateCcw className="h-3 w-3" /> Clear All
            </button>
          </div>

          <div>
            <label htmlFor="filter-category" className={filterLabelClass}>
              Category
            </label>
            <CategorySelect
              id="filter-category"
              categories={categories}
              value={filters.categoryId}
              includeAllOption
              allLabel="All Categories"
              placeholder="Choose a category"
              onChange={(nextId) => {
                const nextParams = new URLSearchParams(searchParams);
                if (nextId) nextParams.set('categoryId', nextId);
                else nextParams.delete('categoryId');
                setSearchParams(nextParams);
                setFilters((prev) => ({ ...prev, categoryId: nextId, page: 1 }));
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="filter-min" className={filterLabelClass}>
                Minimum Price
              </label>
              <input
                id="filter-min"
                type="number"
                min="0"
                step="0.01"
                value={filters.minPrice}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, minPrice: e.target.value, page: 1 }))
                }
                placeholder="Min price"
                className={filterInputClass}
              />
            </div>
            <div>
              <label htmlFor="filter-max" className={filterLabelClass}>
                Maximum Price
              </label>
              <input
                id="filter-max"
                type="number"
                min="0"
                step="0.01"
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, maxPrice: e.target.value, page: 1 }))
                }
                placeholder="Max price"
                className={filterInputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-stock" className={filterLabelClass}>
              Stock Availability
            </label>
            <select
              id="filter-stock"
              value={filters.inStock}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, inStock: e.target.value, page: 1 }))
              }
              className={filterInputClass}
            >
              <option value="" className={filterOptionClass}>
                All Items
              </option>
              <option value="true" className={filterOptionClass}>
                In Stock Only
              </option>
              <option value="false" className={filterOptionClass}>
                Out of Stock
              </option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-sort" className={filterLabelClass}>
              Sort By
            </label>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value, page: 1 }))}
              className={filterInputClass}
            >
              {PRODUCT_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className={filterOptionClass}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </aside>

        <div className="space-y-5">
          {loading ? (
            <div className="rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-6 dark:border-[#2B3B58] dark:bg-[#18243A]">
              <Loader message="Loading live products..." />
            </div>
          ) : error ? (
            <Alert type="danger" title="Could not load products" message={error} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products matched your filters"
              description="Try clearing your search query or adjusting price and category filters."
              action={
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  Reset All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
                ))}
              </div>
              <div className="rounded-xl border border-slate-200/90 bg-[#F9FBFD] px-5 py-4 dark:border-[#2B3B58] dark:bg-[#18243A]">
                <Pagination
                  pagination={pagination}
                  onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
