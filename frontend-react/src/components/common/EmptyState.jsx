import { PackageOpen } from 'lucide-react';

export function EmptyState({ icon: Icon = PackageOpen, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F9FBFD] px-6 py-16 text-center shadow-xs dark:border-[#36496C] dark:bg-[#18243A]">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-300">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
