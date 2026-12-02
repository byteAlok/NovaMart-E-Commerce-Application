import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const orderHistoryClient = {
  async recordPaymentActivity({
    orderId,
    userId,
    totalAmount,
    currency,
    paymentStatus,
    paymentMethod,
    paymentId,
    eventType,
    description,
    metadata,
  }) {
    const url = `${env.orderHistoryServiceUrl}/api/v1/order-history/records`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-api-key': env.internalApiKey,
        },
        body: JSON.stringify({
          orderId,
          userId,
          totalAmount,
          currency,
          paymentStatus,
          paymentMethod,
          paymentId,
          eventType,
          actorService: 'payment-service',
          description,
          metadata,
        }),
        signal: AbortSignal.timeout(env.serviceRequestTimeoutMs),
      });

      if (!response.ok) {
        logger.warn('Order history service returned error for payment activity', {
          url,
          status: response.status,
          orderId,
        });
      }
    } catch (err) {
      logger.warn('Order history service request failed for payment activity', {
        url,
        orderId,
        error: err.message,
      });
    }
  },
};
