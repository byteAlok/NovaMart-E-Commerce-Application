import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, Tag, X } from 'lucide-react';

/**
 * Searchable flat dropdown displaying the standardized Top 10 categories.
 */
export function CategorySelect({
  id,
  categories = [],
  value,
  onChange,
  includeAllOption = false,
  allLabel = 'All Categories',
  placeholder = 'Choose a category',
  required = false,
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const selectedCategory = useMemo(
    () => categories.find((cat) => cat.id === value) || null,
    [categories, value],
  );

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.slug?.toLowerCase().includes(q) ||
        cat.description?.toLowerCase().includes(q),
    );
  }, [categories, query]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchInputRef.current?.focus(), 20);
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative">
      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value || ''}
          onChange={() => {}}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0 opacity-0"
        />
      )}

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          open
            ? 'border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:ring-indigo-400/25'
            : 'border-slate-300 hover:border-slate-400 dark:border-[#36496C] dark:hover:border-indigo-400/60'
        } bg-[#F8FAFC] text-slate-900 dark:bg-[#202E49] dark:text-slate-100`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Tag className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <span
            className={`truncate ${
              selectedCategory || includeAllOption
                ? 'font-medium text-slate-900 dark:text-slate-100'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {selectedCategory ? selectedCategory.name : includeAllOption ? allLabel : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform dark:text-slate-400 ${
            open ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-300 bg-[#F9FBFD] shadow-2xl dark:border-[#36496C] dark:bg-[#18243A]"
        >
          {/* Search Input */}
          <div className="border-b border-slate-200 bg-[#EFF3F8] p-2.5 dark:border-[#2B3B58] dark:bg-[#131D31]">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-lg border border-slate-300 bg-[#F9FBFD] py-1.5 pr-7 pl-8 text-xs text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Flat Options List */}
          <div className="max-h-72 space-y-0.5 overflow-y-auto p-1.5">
            {includeAllOption && !query.trim() && (
              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => handleSelect('')}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                  !value
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#202E49]'
                }`}
              >
                <span>{allLabel}</span>
                {!value && <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />}
              </button>
            )}

            {filteredCategories.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No categories matched &quot;{query}&quot;
              </p>
            ) : (
              filteredCategories.map((cat) => {
                const isSelected = cat.id === value;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(cat.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition ${
                      isSelected
                        ? 'bg-indigo-50 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-100'
                        : 'text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-[#202E49]'
                    }`}
                  >
                    <span className="truncate text-xs font-semibold">{cat.name}</span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-indigo-600 dark:text-cyan-300" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
