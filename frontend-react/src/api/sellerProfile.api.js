import { httpClient } from './httpClient.js';

export const sellerProfileApi = {
  getProfile() {
    return httpClient.get('sellerProfile', '/api/v1/sellers/profile');
  },

  updateProfile(payload) {
    return httpClient.put('sellerProfile', '/api/v1/sellers/profile', payload);
  },

  uploadLogo(file) {
    const formData = new FormData();
    formData.append('logo', file);
    return httpClient.post('sellerProfile', '/api/v1/sellers/profile/logo', formData);
  },

  getPublicStore(sellerId) {
    return httpClient.get('sellerProfile', `/api/v1/sellers/${sellerId}/store`, { auth: false });
  },
};
