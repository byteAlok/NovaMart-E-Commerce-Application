import { orderSummaryRepository } from '../repositories/orderSummary.repository.js';
import { activityRepository } from '../repositories/activity.repository.js';
import { cacheService } from '../cache/cache.service.js';
import { AppError } from '../middlewares/error.middleware.js';

function buildPagination(page, limit, totalItems) {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

export const orderHistoryService = {
  async recordEntry(payload) {
    const [order, event] = await Promise.all([
      orderSummaryRepository.upsertOrderSummary(payload),
      activityRepository.appendEvent({
        orderId: payload.orderId,
        userId: payload.userId,
        eventType: payload.eventType,
        actorService: payload.actorService,
        description: payload.description,
        metadata: payload.metadata,
      }),
    ]);

    await cacheService.del(`order-history:order:${payload.orderId}`);
    return { order, event };
  },

  async getUserOrders(userId, queryParams) {
    const { items, totalItems } = await orderSummaryRepository.findByUserId(userId, queryParams);
    return {
      items,
      pagination: buildPagination(queryParams.page, queryParams.limit, totalItems),
    };
  },

  async getSellerOrders(sellerId, queryParams) {
    const { items, totalItems } = await orderSummaryRepository.findBySellerId(sellerId, queryParams);
    const filteredOrders = items.map((order) => ({
      ...order,
      items: (order.items || []).filter((item) => item.sellerId === sellerId),
    }));
    return {
      items: filteredOrders,
      pagination: buildPagination(queryParams.page, queryParams.limit, totalItems),
    };
  },

  async getOrderDetail(orderId, user) {
    const detail = await cacheService.getOrSet(`order-history:order:${orderId}`, async () => {
      const [order, timeline] = await Promise.all([
        orderSummaryRepository.findByOrderId(orderId),
        activityRepository.findByOrderId(orderId),
      ]);
      if (!order) return null;
      return { order, timeline };
    });

    if (!detail) {
      throw new AppError(404, 'NOT_FOUND', 'Order history record not found');
    }

    const isBuyerOwner = detail.order.userId === user.id;
    const isIncludedSeller =
      user.role === 'seller' &&
      Array.isArray(detail.order.sellerIds) &&
      detail.order.sellerIds.includes(user.id);

    if (!isBuyerOwner && !isIncludedSeller) {
      throw new AppError(403, 'FORBIDDEN', 'You do not have permission to view this order history');
    }

    if (!isBuyerOwner && isIncludedSeller) {
      return {
        ...detail,
        order: {
          ...detail.order,
          items: (detail.order.items || []).filter((item) => item.sellerId === user.id),
        },
      };
    }

    return detail;
  },
};
