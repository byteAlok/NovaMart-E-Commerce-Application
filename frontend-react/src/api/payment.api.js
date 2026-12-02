import { httpClient } from './httpClient.js';

export const paymentApi = {
  createPayment(payload) {
    return httpClient.post('payment', '/api/v1/payments', payload);
  },

  getPaymentById(paymentId) {
    return httpClient.get('payment', `/api/v1/payments/${paymentId}`);
  },

  getPaymentByOrderId(orderId) {
    return httpClient.get('payment', `/api/v1/payments/order/${orderId}`);
  },
};
