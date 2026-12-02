export function formatCurrency(amount, currency = 'INR') {
  const numeric = Number(amount ?? 0);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'INR',
    }).format(Number.isFinite(numeric) ? numeric : 0);
  } catch {
    return `${currency || 'INR'} ${numeric.toFixed(2)}`;
  }
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;
  if (Array.isArray(err.details) && err.details.length > 0) {
    const first = err.details[0];
    if (first?.message) return first.message;
  }
  return err.message || fallback;
}
