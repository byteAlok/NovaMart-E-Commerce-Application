import { httpClient } from './httpClient.js';

export const cartApi = {
  getCart() {
    return httpClient.get('cart', '/api/v1/cart', { useGuestFallback: true });
  },

  addItem(item) {
    return httpClient.post('cart', '/api/v1/cart/items', item, { useGuestFallback: true });
  },

  updateItemQuantity(productId, quantity) {
    return httpClient.put(
      'cart',
      `/api/v1/cart/items/${productId}`,
      { quantity },
      { useGuestFallback: true },
    );
  },

  removeItem(productId) {
    return httpClient.delete('cart', `/api/v1/cart/items/${productId}`, {
      useGuestFallback: true,
    });
  },

  clearCart() {
    return httpClient.delete('cart', '/api/v1/cart', { useGuestFallback: true });
  },

  mergeGuestCart(guestId) {
    return httpClient.post('cart', '/api/v1/cart/merge', { guestId });
  },
};
