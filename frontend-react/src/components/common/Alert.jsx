import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const STYLES = {
  info: 'border-indigo-200 bg-indigo-50/90 text-indigo-950 dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-100',
  success:
    'border-emerald-300 bg-emerald-50/90 text-emerald-950 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-100',
  warning:
    'border-amber-300 bg-amber-50/95 text-amber-950 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-100',
  danger:
    'border-red-300 bg-red-50/90 text-red-950 dark:border-red-400/40 dark:bg-red-500/15 dark:text-red-100',
};

const ICONS = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export function Alert({ type = 'info', title, message, onClose }) {
  if (!message && !title) return null;
  const Icon = ICONS[type] || Info;
  const toneClass = STYLES[type] || STYLES.info;

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${toneClass}`}
      role="alert"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1 space-y-0.5">
        {title && <strong className="block font-semibold">{title}</strong>}
        {message && <p className="leading-relaxed">{message}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="rounded p-0.5 opacity-75 transition hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
