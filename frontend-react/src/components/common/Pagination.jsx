import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, totalItems, hasPrevPage, hasNextPage } = pagination;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-[#2B3B58]">
      <span className="text-sm text-slate-600 dark:text-slate-300">
        Page <strong className="text-slate-900 dark:text-slate-100">{page}</strong> of{' '}
        <strong className="text-slate-900 dark:text-slate-100">{totalPages}</strong> ({totalItems}{' '}
        items)
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>
        <button
          type="button"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-[#263859] dark:hover:text-cyan-200"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
