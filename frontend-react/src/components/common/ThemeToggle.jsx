import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme.js';

export function ThemeToggle({ compact = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-[#EFF3F8] px-2.5 py-1.5 text-xs font-semibold text-slate-900 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-800 active:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:border-cyan-400/80 dark:hover:bg-[#263859] dark:hover:text-cyan-200 dark:active:bg-[#2E446B] dark:focus-visible:ring-cyan-400/40"
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0 text-amber-400 transition group-hover:text-amber-300" />
      ) : (
        <Moon className="h-4 w-4 shrink-0 text-indigo-600 transition group-hover:text-indigo-800" />
      )}
      {!compact && <span className="hidden xl:inline">{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
