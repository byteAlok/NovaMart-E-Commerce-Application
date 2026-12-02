import { env } from '../config/env.js';
import { AppError } from '../middlewares/error.middleware.js';
import { logger } from '../utils/logger.js';

/**
 * REST client for communicating with Notification Service over internal API key auth.
 */
export const notificationClient = {
  async sendOtpEmail({ recipientEmail, recipientName, otp, expiresInMinutes }) {
    const url = `${env.notificationServiceUrl}/api/v1/notifications/otp-email`;

    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-api-key': env.internalApiKey,
        },
        body: JSON.stringify({
          recipientEmail,
          recipientName,
          otp,
          expiresInMinutes,
        }),
        signal: AbortSignal.timeout(env.serviceRequestTimeoutMs),
      });
    } catch (err) {
      logger.error('Notification service request failed', {
        url,
        error: err.message,
      });
      throw new AppError(
        503,
        'SERVICE_UNAVAILABLE',
        'Notification service is currently unavailable',
      );
    }

    if (!response.ok) {
      let bodyText = '';
      try {
        bodyText = await response.text();
      } catch {
        bodyText = '';
      }
      logger.error('Notification service returned error status', {
        url,
        status: response.status,
        body: bodyText,
      });
      throw new AppError(
        502,
        'BAD_GATEWAY',
        'Failed to dispatch verification email via notification service',
      );
    }

    return response.json();
  },
};
