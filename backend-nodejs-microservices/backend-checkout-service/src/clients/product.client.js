import { env } from '../config/env.js';
import { AppError } from '../middlewares/error.middleware.js';
import { logger } from '../utils/logger.js';

function mapStockItems(items) {
  return (items || []).map((item) => ({
    productId: item.productId,
    quantity: Number(item.quantity),
  }));
}

async function callProductInternal(endpoint, items) {
  const url = `${env.services.productUrl}${endpoint}`;
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-api-key': env.internalApiKey,
      },
      body: JSON.stringify({ items: mapStockItems(items) }),
      signal: AbortSignal.timeout(env.services.timeoutMs),
    });
  } catch (err) {
    logger.error('Product service request failed', { url, error: err.message });
    throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Product service is currently unavailable');
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    if (response.status === 409 || response.status === 400 || response.status === 422) {
      throw new AppError(
        response.status,
        body?.error?.code || 'CONFLICT',
        body?.message || 'Insufficient product stock',
        body?.error?.details || [],
      );
    }
    logger.error('Product service returned error status', { url, status: response.status });
    throw new AppError(502, 'BAD_GATEWAY', 'Product inventory update failed');
  }

  return body?.data;
}

export const productClient = {
  async checkStock(items) {
    const result = await callProductInternal('/api/v1/products/internal/check-stock', items);
    if (result && result.available === false) {
      const firstIssue = result.insufficientItems?.[0];
      const msg = firstIssue
        ? `${firstIssue.title}: ${firstIssue.reason}`
        : 'One or more cart items are out of stock';
      throw new AppError(409, 'CONFLICT', msg, result.insufficientItems || []);
    }
    return result;
  },

  async deductStock(items) {
    return callProductInternal('/api/v1/products/internal/deduct-stock', items);
  },
};
