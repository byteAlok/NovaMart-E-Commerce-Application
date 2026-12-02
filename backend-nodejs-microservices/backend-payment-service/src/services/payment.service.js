import crypto from 'node:crypto';
import { paymentRepository } from '../repositories/payment.repository.js';
import { gatewayLogRepository } from '../repositories/gatewayLog.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { orderHistoryClient } from '../clients/orderHistory.client.js';
import { checkoutClient } from '../clients/checkout.client.js';
import { AppError } from '../middlewares/error.middleware.js';

function executeMockGateway({ amount, currency, paymentMethod, simulateStatus }) {
  const start = Date.now();
  const suffix = crypto.randomInt(100000, 999999);
  const gatewayReference = `MOCK-PAY-${suffix}`;
  const gatewayTransactionId = `MOCK-TXN-${suffix}`;
  const succeeded = simulateStatus !== 'failure';

  const responsePayload = succeeded
    ? {
        approved: true,
        gatewayReference,
        gatewayTransactionId,
        amount,
        currency,
        paymentMethod,
      }
    : {
        approved: false,
        gatewayReference,
        gatewayTransactionId,
        declineCode: 'MOCK_DECLINED',
        failureReason: 'Mock payment gateway simulated payment failure',
      };

  return {
    succeeded,
    status: succeeded ? 'succeeded' : 'failed',
    gatewayReference,
    gatewayTransactionId,
    failureReason: succeeded ? null : responsePayload.failureReason,
    statusCode: succeeded ? 200 : 402,
    durationMs: Math.max(1, Date.now() - start),
    responsePayload,
  };
}

export const paymentService = {
  async createPayment({
    userId,
    orderId,
    amount,
    currency,
    paymentMethod,
    simulateStatus = 'success',
    isInternalCaller = false,
    authToken = null,
  }) {
    const paymentId = crypto.randomUUID();
    const transactionId = crypto.randomUUID();

    const gatewayResult = executeMockGateway({
      amount,
      currency,
      paymentMethod,
      simulateStatus,
    });

    const payment = await paymentRepository.createPaymentWithTransaction({
      paymentId,
      transactionId,
      orderId,
      userId,
      amount,
      currency,
      paymentMethod,
      status: gatewayResult.status,
      gatewayReference: gatewayResult.gatewayReference,
      failureReason: gatewayResult.failureReason,
      gatewayTransactionId: gatewayResult.gatewayTransactionId,
    });

    await gatewayLogRepository.createLog({
      paymentId,
      orderId,
      provider: 'mock_gateway',
      requestPayload: { orderId, userId, amount, currency, paymentMethod, simulateStatus },
      responsePayload: gatewayResult.responsePayload,
      statusCode: gatewayResult.statusCode,
      durationMs: gatewayResult.durationMs,
    });

    await Promise.all([
      cacheService.set(`payment:${paymentId}`, payment),
      cacheService.set(`payment:order:${orderId}`, payment),
      orderHistoryClient.recordPaymentActivity({
        orderId,
        userId,
        totalAmount: amount,
        currency,
        paymentStatus: gatewayResult.succeeded ? 'paid' : 'failed',
        paymentMethod,
        paymentId,
        eventType: gatewayResult.succeeded ? 'PAYMENT_SUCCEEDED' : 'PAYMENT_FAILED',
        description: gatewayResult.succeeded
          ? `Payment ${paymentId} succeeded via mock_gateway (${gatewayResult.gatewayReference})`
          : `Payment ${paymentId} failed via mock_gateway`,
        metadata: {
          gatewayReference: gatewayResult.gatewayReference,
          paymentMethod,
        },
      }),
    ]);

    if (gatewayResult.succeeded && !isInternalCaller) {
      await checkoutClient.confirmOrder({ orderId, paymentId, authToken });
    }

    return payment;
  },

  async getPaymentById(paymentId, requester) {
    const payment = await cacheService.getOrSet(`payment:${paymentId}`, () =>
      paymentRepository.findById(paymentId),
    );
    if (!payment) {
      throw new AppError(404, 'NOT_FOUND', 'Payment not found');
    }
    if (!requester.isInternal && payment.userId !== requester.userId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission to view this payment');
    }

    return payment;
  },

  async getPaymentByOrderId(orderId, requester) {
    const payment = await cacheService.getOrSet(`payment:order:${orderId}`, () =>
      paymentRepository.findLatestByOrderId(orderId),
    );
    if (!payment) {
      throw new AppError(404, 'NOT_FOUND', 'Payment not found for this order');
    }
    if (!requester.isInternal && payment.userId !== requester.userId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission to view this payment');
    }

    return payment;
  },
};
