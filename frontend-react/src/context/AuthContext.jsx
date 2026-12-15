import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth.api.js';
import { cartApi } from '../api/cart.api.js';
import { setUnauthorizedHandler } from '../api/httpClient.js';
import { tokenStorage } from '../utils/tokenStorage.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.getToken()));
  const [authVersion, setAuthVersion] = useState(0);

  const clearSession = useCallback(() => {
    tokenStorage.clearAuth();
    setUser(null);
    setAuthVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const token = tokenStorage.getToken();

    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .me()
      .then((res) => {
        if (!active) return;
        tokenStorage.setUser(res.data);
        setUser(res.data);
      })
      .catch(() => {
        if (!active) return;
        tokenStorage.clearAuth();
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const register = useCallback(async (payload) => {
    return authApi.register(payload);
  }, []);

  const verifyOtp = useCallback(async (payload) => {
    return authApi.verifyOtp(payload);
  }, []);

  const resendOtp = useCallback(async (payload) => {
    return authApi.resendOtp(payload);
  }, []);

  const login = useCallback(async ({ email, password, role }) => {
    const res = await authApi.login({ email, password, role });
    const { accessToken, user: loggedInUser } = res.data;

    tokenStorage.setToken(accessToken);
    tokenStorage.setUser(loggedInUser);
    setUser(loggedInUser);

    // Merge guest cart into customer cart if a guest session existed
    const guestId = tokenStorage.getGuestId();
    if (guestId && loggedInUser?.role === 'user') {
      try {
        await cartApi.mergeGuestCart(guestId);
        tokenStorage.clearGuestId();
      } catch {
        // Non-fatal if guest cart was empty or unavailable
      }
    }

    setAuthVersion((v) => v + 1);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (tokenStorage.getToken()) {
        await authApi.logout();
      }
    } catch {
      // Proceed with local cleanup even if backend session already expired
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshMe = useCallback(async () => {
    const res = await authApi.me();
    tokenStorage.setUser(res.data);
    setUser(res.data);
    return res.data;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user && tokenStorage.getToken()),
      isSeller: user?.role === 'seller',
      isUser: user?.role === 'user',
      loading,
      authVersion,
      register,
      verifyOtp,
      resendOtp,
      login,
      logout,
      refreshMe,
    }),
    [user, loading, authVersion, register, verifyOtp, resendOtp, login, logout, refreshMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
