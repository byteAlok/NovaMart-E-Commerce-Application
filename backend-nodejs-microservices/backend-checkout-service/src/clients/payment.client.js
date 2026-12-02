import { env } from '../config/env.js';
import { AppError } from '../middlewares/error.middleware.js';
import { logger } from '../utils/logger.js';

export const paymentClient = {
  async createPayment(authToken, { orderId, userId, amount, currency, paymentMethod, simulateStatus }) {
    const url = `${env.services.paymentUrl}/api/v1/payments`;
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
          'x-internal-api-key': env.internalApiKey,
        },
        body: JSON.stringify({
          orderId,
          userId,
          amount,
          currency,
          paymentMethod,
          simulateStatus,
        }),
        signal: AbortSignal.timeout(env.services.timeoutMs),
      });
    } catch (err) {
      logger.error('Payment service request failed', { url, error: err.message });
      throw new AppError(503, 'SERVICE_UNAVAILABLE', 'Payment service is currently unavailable');
    }

    if (!response.ok) {
      logger.error('Payment service returned error status', { url, status: response.status });
      throw new AppError(502, 'BAD_GATEWAY', 'Payment service failed to process request');
    }

    const payload = await response.json();
    return payload.data;
  },
};
