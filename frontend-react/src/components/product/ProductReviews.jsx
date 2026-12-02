import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Trash2, Edit2 } from 'lucide-react';
import { productApi } from '../../api/product.api.js';
import { useAuth } from '../../hooks/useAuth.js';
import { extractErrorMessage, formatDate } from '../../utils/formatters.js';
import { Alert } from '../common/Alert.jsx';
import { Loader } from '../common/Loader.jsx';
import { Pagination } from '../common/Pagination.jsx';

export function ProductReviews({ productId, onStatsChanged }) {
  const { isAuthenticated, user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productApi.listReviews(productId, { page, limit: 5 });
      setReviews(res.data?.reviews || []);
      setSummary(res.data?.summary || null);
      setPagination(res.meta?.pagination || null);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [productId, page]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const userReview = reviews.find((r) => r.userId === user?.id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg(null);
    try {
      if (editingReviewId) {
        await productApi.updateReview(productId, editingReviewId, { rating, title, comment });
        setFormMsg({ type: 'success', text: 'Review updated successfully.' });
      } else {
        await productApi.createReview(productId, { rating, title, comment });
        setFormMsg({ type: 'success', text: 'Review submitted successfully.' });
      }
      setEditingReviewId(null);
      setTitle('');
      setComment('');
      setRating(5);
      await loadReviews();
      if (onStatsChanged) onStatsChanged();
    } catch (err) {
      setFormMsg({ type: 'danger', text: extractErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (review) => {
    setEditingReviewId(review.id);
    setRating(review.rating);
    setTitle(review.title);
    setComment(review.comment);
    setFormMsg(null);
  };

  const handleDelete = async (reviewId) => {
    setFormMsg(null);
    try {
      await productApi.deleteReview(productId, reviewId);
      setFormMsg({ type: 'success', text: 'Review deleted.' });
      await loadReviews();
      if (onStatsChanged) onStatsChanged();
    } catch (err) {
      setFormMsg({ type: 'danger', text: extractErrorMessage(err) });
    }
  };

  const fieldClass =
    'w-full rounded-lg border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-indigo-400';
  const optionClass = 'bg-[#F8FAFC] text-slate-900 dark:bg-[#202E49] dark:text-slate-100';

  return (
    <section className="space-y-5 rounded-xl border border-slate-200/90 bg-[#F9FBFD] p-5 shadow-xs sm:p-6 dark:border-[#2B3B58] dark:bg-[#18243A]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#2B3B58]">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Ratings &amp; Reviews
        </h2>
        {summary && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-sm font-bold text-white dark:bg-emerald-500/20 dark:text-emerald-300">
              {Number(summary.averageRating || 0).toFixed(1)}
              <Star className="h-3.5 w-3.5 fill-current" />
            </span>
            <span className="text-sm text-slate-600 dark:text-slate-300">
              {summary.reviewCount} verified ratings
            </span>
          </div>
        )}
      </div>

      {summary && summary.reviewCount > 0 && (
        <div className="max-w-sm space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.ratingBreakdown?.[star] || 0;
            const pct = summary.reviewCount ? Math.round((count / summary.reviewCount) * 100) : 0;
            return (
              <div key={star} className="grid grid-cols-[36px_1fr_32px] items-center gap-2 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{star} ★</span>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-[#253552]">
                  <div className="h-full bg-emerald-500 dark:bg-teal-400" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-right text-slate-600 dark:text-slate-400">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      {formMsg && <Alert type={formMsg.type} message={formMsg.text} onClose={() => setFormMsg(null)} />}

      {isAuthenticated ? (
        (!userReview || editingReviewId) && (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-slate-200 bg-[#EFF3F8] p-4 dark:border-[#2B3B58] dark:bg-[#131D31]"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {editingReviewId ? 'Edit Your Review' : 'Write a Customer Review'}
            </h3>
            <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
              <div>
                <label
                  htmlFor="review-rating"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Rating
                </label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className={fieldClass}
                >
                  <option value="" disabled className={optionClass}>
                    Select your rating
                  </option>
                  {[5, 4, 3, 2, 1].map((val) => (
                    <option key={val} value={val} className={optionClass}>
                      {val} Star{val > 1 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="review-title"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Review Title
                </label>
                <input
                  id="review-title"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize your product experience"
                  className={fieldClass}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="review-comment"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Your Review
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                minLength={5}
                maxLength={2000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe product quality, features, fit, and overall performance..."
                className={fieldClass}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                {submitting ? 'Submitting...' : editingReviewId ? 'Update Review' : 'Submit Review'}
              </button>
              {editingReviewId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingReviewId(null);
                    setTitle('');
                    setComment('');
                  }}
                  className="rounded-lg border border-slate-300 bg-[#F8FAFC] px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:border-[#36496C] dark:bg-[#202E49] dark:text-slate-100 dark:hover:bg-[#263859]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )
      ) : (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline dark:text-cyan-300">
            Sign in
          </Link>{' '}
          to submit a product review.
        </p>
      )}

      {loading ? (
        <Loader message="Loading reviews..." />
      ) : error ? (
        <Alert type="danger" message={error} />
      ) : reviews.length === 0 ? (
        <p className="text-sm text-slate-600 dark:text-slate-400">
          No reviews yet. Be the first to review this product.
        </p>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-[#2B3B58]">
          {reviews.map((rev) => (
            <article key={rev.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white dark:bg-emerald-500/20 dark:text-emerald-300">
                      {rev.rating} ★
                    </span>
                    <strong className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {rev.title}
                    </strong>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {rev.userName} • {formatDate(rev.createdAt)}
                  </p>
                </div>

                {user?.id === rev.userId && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(rev)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-[#202E49]"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(rev.id)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {rev.comment}
              </p>
            </article>
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </section>
  );
}
