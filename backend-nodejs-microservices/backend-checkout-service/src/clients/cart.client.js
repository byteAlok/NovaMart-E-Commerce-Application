import { env } from '../config/env.js';
import { AppError } from '../middlewares/error.middleware.js';
import { logger } from '../utils/logger.js';

export const cartClient = {
  async getCart(authToken) {
    const url = `${env.services.cartUrl}/api/v1/cart`;
    let response;
    try {
      response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        signal: AbortSignal.timeout(env.services.timeoutMs),
      });
    } catch (err) {
      logger.error('Cart service request failed', { url, error: err.message });
      throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Cart service is currently unavailable');
    }

    if (!response.ok) {
      logger.error('Cart service returned error status', { url, status: response.status });
      throw new AppError(502, 'BAD_GATEWAY', 'Failed to retrieve cart from cart service');
    }

    const payload = await response.json();
    return payload.data;
  },

  async clearCart(authToken) {
    const url = `${env.services.cartUrl}/api/v1/cart`;
    try {
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
        signal: AbortSignal.timeout(env.services.timeoutMs),
      });
      if (!response.ok) {
        logger.warn('Failed to clear cart after order placement', { status: response.status });
      }
    } catch (err) {
      logger.warn('Cart clear request failed after order placement', { error: err.message });
    }
  },
};
