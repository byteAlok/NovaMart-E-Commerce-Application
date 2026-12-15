import { httpClient } from './httpClient.js';

export const authApi = {
  register({ email, password, fullName, role }) {
    return httpClient.post(
      'auth',
      '/api/v1/auth/register',
      { email, password, fullName, role },
      { auth: false },
    );
  },

  verifyOtp({ email, otp, role }) {
    return httpClient.post(
      'auth',
      '/api/v1/auth/verify-otp',
      { email, otp, ...(role ? { role } : {}) },
      { auth: false },
    );
  },

  resendOtp({ email, role }) {
    return httpClient.post(
      'auth',
      '/api/v1/auth/resend-otp',
      { email, ...(role ? { role } : {}) },
      { auth: false },
    );
  },

  login({ email, password, role }) {
    return httpClient.post(
      'auth',
      '/api/v1/auth/login',
      { email, password, ...(role ? { role } : {}) },
      { auth: false },
    );
  },

  logout() {
    return httpClient.post('auth', '/api/v1/auth/logout');
  },

  me() {
    return httpClient.get('auth', '/api/v1/auth/me');
  },
};
