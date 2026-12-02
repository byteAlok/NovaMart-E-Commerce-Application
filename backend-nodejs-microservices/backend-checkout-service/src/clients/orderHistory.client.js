import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const orderHistoryClient = {
  async recordActivity(payload) {
    const url = `${env.services.orderHistoryUrl}/api/v1/order-history/records`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-api-key': env.internalApiKey,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(env.services.timeoutMs),
      });

      if (!response.ok) {
        logger.warn('Order history service returned non-OK status', {
          url,
          status: response.status,
          orderId: payload.orderId,
        });
      }
    } catch (err) {
      logger.warn('Order history service request failed', {
        url,
        orderId: payload.orderId,
        error: err.message,
      });
    }
  },
};
