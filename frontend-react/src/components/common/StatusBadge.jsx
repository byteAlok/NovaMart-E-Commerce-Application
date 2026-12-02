const TONES = {
  info: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200',
  success: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  warning: 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300',
  danger: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
  neutral: 'bg-slate-200/80 text-slate-800 dark:bg-[#253552] dark:text-slate-200',
};

export function StatusBadge({ label, tone = 'neutral' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        TONES[tone] || TONES.neutral
      }`}
    >
      {label}
    </span>
  );
}
