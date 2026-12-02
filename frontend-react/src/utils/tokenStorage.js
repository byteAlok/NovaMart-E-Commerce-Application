const ACCESS_TOKEN_KEY = 'ecommerce_access_token';
const USER_KEY = 'ecommerce_auth_user';
const GUEST_ID_KEY = 'ecommerce_guest_id';

function decodeJwtPayload(token) {
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  if (!token) return true;
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') return false;
  return Date.now() >= payload.exp * 1000;
}

export const tokenStorage = {
  getToken() {
    const token = localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!token) return null;
    if (isTokenExpired(token)) {
      this.clearAuth();
      return null;
    }
    return token;
  },

  setToken(token) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clearAuth() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getGuestId() {
    return localStorage.getItem(GUEST_ID_KEY);
  },

  getOrCreateGuestId() {
    let guestId = localStorage.getItem(GUEST_ID_KEY);
    if (!guestId) {
      guestId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
          });
      localStorage.setItem(GUEST_ID_KEY, guestId);
    }
    return guestId;
  },

  clearGuestId() {
    localStorage.removeItem(GUEST_ID_KEY);
  },
};
