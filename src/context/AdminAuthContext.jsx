import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { apiRequest, clearCsrfToken, setCsrfToken } from '../lib/api';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [admin, setAdmin] = useState(null);
  const [checkingSession, setCheckingSession] = useState(isAdminRoute);
  const checkedRef = useRef(false);

  const checkSession = useCallback(async () => {
    setCheckingSession(true);
    try {
      const data = await apiRequest('/api/admin/me');
      if (data?.csrfToken) setCsrfToken(data.csrfToken);
      setAdmin(data?.admin || null);
    } catch {
      clearCsrfToken();
      setAdmin(null);
    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdminRoute) {
      setCheckingSession(false);
      return;
    }
    if (!checkedRef.current) {
      checkedRef.current = true;
      checkSession();
    }
  }, [isAdminRoute, checkSession]);

  const login = async (email, password) => {
    const data = await apiRequest('/api/admin/login', {
      method: 'POST',
      body: { email, password },
    });
    if (data?.csrfToken) setCsrfToken(data.csrfToken);
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/admin/logout', { method: 'POST' });
    } catch {
      // Clear local state even if network hiccups
    } finally {
      clearCsrfToken();
      setAdmin(null);
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        checkingSession,
        login,
        logout,
        checkSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
