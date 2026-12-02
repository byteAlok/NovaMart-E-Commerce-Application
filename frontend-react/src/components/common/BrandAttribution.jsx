import { BRAND_INFO } from '../../utils/constants.js';

/**
 * Main website footer bar displaying NovaMart copyright and single AlokSDE attribution link.
 */
export function BrandAttribution() {
  return (
    <div className="flex flex-col items-start justify-between gap-2 text-xs text-slate-600 sm:flex-row sm:items-center sm:pr-4 lg:pr-8 dark:text-slate-400">
      <span className="font-medium text-slate-700 dark:text-slate-200">
        © {new Date().getFullYear()} {BRAND_INFO.platformTitle}.
      </span>
      <a
        href={BRAND_INFO.websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-indigo-600 transition hover:underline dark:text-cyan-300"
      >
        {BRAND_INFO.attribution}
      </a>
    </div>
  );
}
