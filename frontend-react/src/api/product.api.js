import { httpClient } from './httpClient.js';

export const productApi = {
  listCategories() {
    return httpClient.get('product', '/api/v1/categories', { auth: false });
  },

  listProducts(query = {}) {
    return httpClient.get('product', '/api/v1/products', { auth: false, query });
  },

  listSellerProducts(query = {}) {
    return httpClient.get('product', '/api/v1/products/seller/me', { query });
  },

  getProduct(productId) {
    return httpClient.get('product', `/api/v1/products/${productId}`, { auth: false });
  },

  createProduct(payload) {
    return httpClient.post('product', '/api/v1/products', payload);
  },

  updateProduct(productId, payload) {
    return httpClient.put('product', `/api/v1/products/${productId}`, payload);
  },

  deleteProduct(productId) {
    return httpClient.delete('product', `/api/v1/products/${productId}`);
  },

  uploadImages(productId, files) {
    const formData = new FormData();
    for (const file of files) {
      formData.append('images', file);
    }
    return httpClient.post('product', `/api/v1/products/${productId}/images`, formData);
  },

  deleteImage(productId, imageId) {
    return httpClient.delete('product', `/api/v1/products/${productId}/images/${imageId}`);
  },

  listReviews(productId, query = {}) {
    return httpClient.get('product', `/api/v1/products/${productId}/reviews`, {
      auth: false,
      query,
    });
  },

  createReview(productId, payload) {
    return httpClient.post('product', `/api/v1/products/${productId}/reviews`, payload);
  },

  updateReview(productId, reviewId, payload) {
    return httpClient.put('product', `/api/v1/products/${productId}/reviews/${reviewId}`, payload);
  },

  deleteReview(productId, reviewId) {
    return httpClient.delete('product', `/api/v1/products/${productId}/reviews/${reviewId}`);
  },
};
