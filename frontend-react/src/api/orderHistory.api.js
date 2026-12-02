import { httpClient } from './httpClient.js';

export const orderHistoryApi = {
  getUserOrders(query = {}) {
    return httpClient.get('orderHistory', '/api/v1/order-history/orders', { query });
  },

  getOrderDetail(orderId) {
    return httpClient.get('orderHistory', `/api/v1/order-history/orders/${orderId}`);
  },

  getSellerOrders(query = {}) {
    return httpClient.get('orderHistory', '/api/v1/order-history/seller/orders', { query });
  },
};
