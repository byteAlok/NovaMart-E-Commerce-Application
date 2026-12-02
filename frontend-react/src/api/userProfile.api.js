import { httpClient } from './httpClient.js';

export const userProfileApi = {
  getProfile() {
    return httpClient.get('userProfile', '/api/v1/users/profile');
  },

  updateProfile(payload) {
    return httpClient.put('userProfile', '/api/v1/users/profile', payload);
  },

  uploadPhoto(file) {
    const formData = new FormData();
    formData.append('photo', file);
    return httpClient.post('userProfile', '/api/v1/users/profile/photo', formData);
  },

  listAddresses() {
    return httpClient.get('userProfile', '/api/v1/users/addresses');
  },

  addAddress(payload) {
    return httpClient.post('userProfile', '/api/v1/users/addresses', payload);
  },

  updateAddress(addressId, payload) {
    return httpClient.put('userProfile', `/api/v1/users/addresses/${addressId}`, payload);
  },

  setDefaultAddress(addressId) {
    return httpClient.patch('userProfile', `/api/v1/users/addresses/${addressId}/default`);
  },

  deleteAddress(addressId) {
    return httpClient.delete('userProfile', `/api/v1/users/addresses/${addressId}`);
  },
};
