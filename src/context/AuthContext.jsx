import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getStoredUser,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
} from '../services/authService';
import { fetchOrderHistory } from '../services/orderService';

const WISHLIST_STORAGE_KEY = 'vpb_wishlist_ids';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [orders, setOrders] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const refreshOrders = useCallback(async () => {
    const list = await fetchOrderHistory();
    setOrders(Array.isArray(list) ? list : []);
  }, []);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const login = useCallback(async (credentials) => {
    const loggedIn = await loginCustomer(credentials);
    setUser(loggedIn);
    await refreshOrders();
    return loggedIn;
  }, [refreshOrders]);

  const register = useCallback(async (details) => {
    const registered = await registerCustomer(details);
    setUser(registered);
    return registered;
  }, []);

  const logout = useCallback(() => {
    logoutCustomer();
    setUser(null);
  }, []);

  const toggleWishlist = useCallback((productId) => {
    let added = false;
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [...prev, productId];
    });
    return added;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        orders,
        wishlistIds,
        login,
        register,
        logout,
        toggleWishlist,
        refreshOrders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
