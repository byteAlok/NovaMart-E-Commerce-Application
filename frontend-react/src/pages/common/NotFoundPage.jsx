import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState.jsx';

export function NotFoundPage() {
  return (
    <div className="py-12">
      <EmptyState
        title="Page Not Found"
        description="The page you are looking for does not exist or has been moved."
        action={
          <Link
            to="/"
            className="inline-flex rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Back to Marketplace
          </Link>
        }
      />
    </div>
  );
}
