import { httpClient } from './httpClient.js';

export const checkoutApi = {
  startCheckout(payload = {}) {
    return httpClient.post('checkout', '/api/v1/checkout/start', payload);
  },

  placeOrder(payload) {
    return httpClient.post('checkout', '/api/v1/checkout/place-order', payload);
  },

  getOrder(orderId) {
    return httpClient.get('checkout', `/api/v1/checkout/orders/${orderId}`);
  },
};
