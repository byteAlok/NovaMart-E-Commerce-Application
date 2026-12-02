import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { orderRepository } from '../repositories/order.repository.js';
import { checkoutSessionRepository } from '../repositories/checkoutSession.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { cartClient } from '../clients/cart.client.js';
import { productClient } from '../clients/product.client.js';
import { paymentClient } from '../clients/payment.client.js';
import { orderHistoryClient } from '../clients/orderHistory.client.js';
import { notificationClient } from '../clients/notification.client.js';
import { AppError } from '../middlewares/error.middleware.js';

function roundMoney(amount) {
  return Number(Number(amount).toFixed(2));
}

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = String(crypto.randomInt(100000, 999999));
  return `ORD-${datePart}-${randomPart}`;
}

async function confirmAndRecordOrder({
  orderId,
  orderNumber,
  userId,
  userEmail,
  items,
  totalAmount,
  currency,
  paymentId,
  paymentMethod = null,
  authToken,
  checkoutSessionId = null,
}) {
  await productClient.deductStock(items);

  const confirmedOrder = await orderRepository.updateOrderPaymentStatus(orderId, {
    status: 'confirmed',
    paymentStatus: 'paid',
    paymentId,
  });

  if (checkoutSessionId) {
    await checkoutSessionRepository.updateSessionStatus(checkoutSessionId, {
      status: 'completed',
      orderId,
    });
    await cacheService.del(`checkout:session:${checkoutSessionId}`);
  }

  await cacheService.set(`checkout:order:${orderId}`, confirmedOrder);

  const sellerIds = [...new Set((items || []).map((item) => item.sellerId).filter(Boolean))];

  await Promise.all([
    authToken ? cartClient.clearCart(authToken) : Promise.resolve(),
    orderHistoryClient.recordActivity({
      orderId,
      orderNumber,
      userId,
      userEmail,
      sellerIds,
      items,
      shippingAddress: confirmedOrder?.shippingAddress || null,
      subtotal: confirmedOrder?.subtotal ?? null,
      taxAmount: confirmedOrder?.taxAmount ?? null,
      shippingFee: confirmedOrder?.shippingFee ?? null,
      totalAmount,
      currency,
      orderStatus: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod,
      paymentId,
      eventType: 'ORDER_CONFIRMED',
      actorService: 'checkout-service',
      description: `Order ${orderNumber} confirmed and payment completed`,
    }),
    notificationClient.sendOrderConfirmation({
      recipientEmail: userEmail,
      orderId,
      orderNumber,
      totalAmount,
      currency,
      items,
    }),
  ]);

  return confirmedOrder;
}

export const checkoutService = {
  async startCheckout({ user, authToken, currency }) {
    const cart = await cartClient.getCart(authToken);
    if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
      throw new AppError(422, 'UNPROCESSABLE_ENTITY', 'Cannot start checkout with an empty cart');
    }

    const items = cart.items.map((item) => ({
      productId: item.productId,
      sellerId: item.sellerId,
      productTitle: item.productTitle,
      unitPrice: roundMoney(item.unitPrice),
      quantity: Number(item.quantity),
      lineTotal: roundMoney(Number(item.unitPrice) * Number(item.quantity)),
    }));

    await productClient.checkStock(items);

    const subtotal = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));
    const taxAmount = roundMoney(subtotal * env.checkout.taxRate);
    const shippingFee =
      subtotal >= env.checkout.freeShippingThreshold ? 0 : roundMoney(env.checkout.shippingFee);
    const totalAmount = roundMoney(subtotal + taxAmount + shippingFee);

    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + env.checkout.sessionTtlMinutes * 60 * 1000);

    await checkoutSessionRepository.createSession({
      sessionId,
      userId: user.id,
      items,
      subtotal,
      taxAmount,
      shippingFee,
      totalAmount,
      currency: currency || cart.currency || 'USD',
      status: 'initiated',
      expiresAt,
    });

    const sessionResponse = {
      checkoutSessionId: sessionId,
      items,
      subtotal,
      taxAmount,
      shippingFee,
      totalAmount,
      currency: currency || cart.currency || 'USD',
      expiresAt: expiresAt.toISOString(),
    };

    await cacheService.set(`checkout:session:${sessionId}`, { ...sessionResponse, userId: user.id });
    return sessionResponse;
  },

  async placeOrder({ user, authToken, payload }) {
    const session = await checkoutSessionRepository.findBySessionId(payload.checkoutSessionId);
    if (!session) {
      throw new AppError(404, 'NOT_FOUND', 'Checkout session not found');
    }
    if (session.userId !== user.id) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have access to this checkout session');
    }
    if (session.status === 'completed') {
      throw new AppError(409, 'CONFLICT', 'Order has already been placed for this checkout session');
    }
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      throw new AppError(422, 'UNPROCESSABLE_ENTITY', 'Checkout session has expired');
    }

    await productClient.checkStock(session.items);

    const orderId = crypto.randomUUID();
    const orderNumber = generateOrderNumber();

    await orderRepository.createOrder({
      id: orderId,
      orderNumber,
      userId: user.id,
      userEmail: user.email,
      subtotal: session.subtotal,
      taxAmount: session.taxAmount,
      shippingFee: session.shippingFee,
      totalAmount: session.totalAmount,
      currency: session.currency,
      shippingAddress: payload.shippingAddress,
      items: session.items,
    });

    const payment = await paymentClient.createPayment(authToken, {
      orderId,
      userId: user.id,
      amount: session.totalAmount,
      currency: session.currency,
      paymentMethod: payload.paymentMethod,
      simulateStatus: payload.simulateStatus,
    });

    const sellerIds = [...new Set(session.items.map((item) => item.sellerId))];

    if (payment.status !== 'succeeded') {
      await orderRepository.updateOrderPaymentStatus(orderId, {
        status: 'payment_failed',
        paymentStatus: 'failed',
        paymentId: payment.paymentId,
      });
      await checkoutSessionRepository.updateSessionStatus(payload.checkoutSessionId, {
        status: 'failed',
        orderId,
      });

      await orderHistoryClient.recordActivity({
        orderId,
        orderNumber,
        userId: user.id,
        userEmail: user.email,
        sellerIds,
        items: session.items,
        shippingAddress: payload.shippingAddress,
        subtotal: session.subtotal,
        taxAmount: session.taxAmount,
        shippingFee: session.shippingFee,
        totalAmount: session.totalAmount,
        currency: session.currency,
        orderStatus: 'payment_failed',
        paymentStatus: 'failed',
        paymentMethod: payload.paymentMethod,
        paymentId: payment.paymentId,
        eventType: 'ORDER_PAYMENT_FAILED',
        actorService: 'checkout-service',
        description: payment.failureReason || 'Payment failed during checkout',
      });

      throw new AppError(402, 'PAYMENT_FAILED', 'Payment failed during checkout', [
        {
          orderId,
          paymentId: payment.paymentId,
          paymentStatus: 'failed',
          reason: payment.failureReason || 'Payment gateway declined transaction',
        },
      ]);
    }

    const confirmedOrder = await confirmAndRecordOrder({
      orderId,
      orderNumber,
      userId: user.id,
      userEmail: user.email,
      items: session.items,
      totalAmount: session.totalAmount,
      currency: session.currency,
      paymentId: payment.paymentId,
      paymentMethod: payload.paymentMethod,
      authToken,
      checkoutSessionId: payload.checkoutSessionId,
    });

    return { order: confirmedOrder };
  },

  async confirmOrderAfterPayment({ orderId, paymentId, authToken }) {
    const existing = await orderRepository.findById(orderId);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Order not found');
    }
    if (existing.status === 'confirmed') {
      await cacheService.set(`checkout:order:${orderId}`, existing);
      return { order: existing, alreadyConfirmed: true };
    }

    const confirmedOrder = await confirmAndRecordOrder({
      orderId: existing.id,
      orderNumber: existing.orderNumber,
      userId: existing.userId,
      userEmail: existing.userEmail,
      items: existing.items,
      totalAmount: existing.totalAmount,
      currency: existing.currency,
      paymentId: paymentId || existing.paymentId,
      authToken,
    });

    return { order: confirmedOrder, alreadyConfirmed: false };
  },

  async getOrderById(userId, orderId) {
    const order = await cacheService.getOrSet(`checkout:order:${orderId}`, () =>
      orderRepository.findById(orderId),
    );
    if (!order) {
      throw new AppError(404, 'NOT_FOUND', 'Order not found');
    }
    if (order.userId !== userId) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission to view this order');
    }
    return order;
  },
};
