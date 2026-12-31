import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchCurrentUser,
  loginOwner,
  logoutOwner,
  registerRestaurant,
  resendVerificationOtp,
  verifyOwnerEmail,
} from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const response = await fetchCurrentUser();
      setUser(response?.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setIsCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Registration now requires email OTP verification before creating a session.
  const register = useCallback(async (payload) => {
    const response = await registerRestaurant(payload);
    return response?.data || null;
  }, []);

  const verifyEmail = useCallback(async (payload) => {
    const response = await verifyOwnerEmail(payload);
    const verifiedUser = response?.data?.user || null;
    setUser(verifiedUser);
    return verifiedUser;
  }, []);

  const resendOtp = useCallback(async (payload) => {
    const response = await resendVerificationOtp(payload);
    return response?.data || null;
  }, []);

  const login = useCallback(async (payload) => {
    const response = await loginOwner(payload);
    const loggedInUser = response?.data?.user || null;
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutOwner();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      restaurant: user?.restaurant || null,
      isAuthenticated: Boolean(user),
      isCheckingSession,
      register,
      verifyEmail,
      resendOtp,
      login,
      logout,
      refreshSession: checkSession,
    }),
    [user, isCheckingSession, register, verifyEmail, resendOtp, login, logout, checkSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
