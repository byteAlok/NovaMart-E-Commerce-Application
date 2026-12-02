import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const checkoutClient = {
  async confirmOrder({ orderId, paymentId, authToken }) {
    const url = `${env.checkoutServiceUrl}/api/v1/checkout/internal/orders/${orderId}/confirm`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-api-key': env.internalApiKey,
        },
        body: JSON.stringify({ paymentId, authToken }),
        signal: AbortSignal.timeout(env.serviceRequestTimeoutMs),
      });

      if (!response.ok) {
        logger.warn('Checkout service returned non-OK status when confirming order', {
          url,
          status: response.status,
          orderId,
        });
        return null;
      }

      const payload = await response.json();
      return payload.data;
    } catch (err) {
      logger.warn('Checkout service confirmation request failed', {
        url,
        orderId,
        error: err.message,
      });
      return null;
    }
  },
};
