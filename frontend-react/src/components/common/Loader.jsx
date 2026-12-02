export function Loader({ fullPage = false, message = 'Loading...' }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 text-slate-600 dark:text-slate-300 ${
        fullPage ? 'min-h-[60vh]' : 'py-12'
      }`}
      role="status"
      aria-live="polite"
    >
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-[#36496C] dark:border-t-cyan-400" />
      {message && <span className="text-sm font-medium">{message}</span>}
    </div>
  );
}
