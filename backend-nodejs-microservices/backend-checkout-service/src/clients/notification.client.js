import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const notificationClient = {
  async sendOrderConfirmation({ recipientEmail, orderId, orderNumber, totalAmount, currency, items }) {
    const url = `${env.services.notificationUrl}/api/v1/notifications/order-confirmation`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-api-key': env.internalApiKey,
        },
        body: JSON.stringify({
          recipientEmail,
          orderId,
          orderNumber,
          totalAmount,
          currency,
          items,
        }),
        signal: AbortSignal.timeout(env.services.timeoutMs),
      });

      if (!response.ok) {
        logger.warn('Notification service failed to send order confirmation', {
          url,
          status: response.status,
          orderId,
        });
      }
    } catch (err) {
      logger.warn('Notification service request failed during order confirmation', {
        url,
        orderId,
        error: err.message,
      });
    }
  },
};
