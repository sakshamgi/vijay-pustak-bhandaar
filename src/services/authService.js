import { STORE_CONFIG } from '../config/store';
import { apiRequest, setAuthToken } from './apiClient';

const USER_STORAGE_KEY = 'vpb_demo_user';

/**
 * Authentication service.
 * Maps to Spring Boot JWT endpoints:
 *   POST /api/auth/login
 *   POST /api/auth/register
 *   GET  /api/auth/me
 */
export async function loginCustomer({ email, password }) {
  if (!STORE_CONFIG.api.useMock) {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) setAuthToken(res.token);
    return res.user;
  }

  if (!email?.trim() || !password?.trim()) {
    throw new Error('Please enter both email and password.');
  }

  const user = {
    id: 1,
    name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    email: email.trim().toLowerCase(),
    role: 'CUSTOMER',
    isDemo: true,
  };
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return user;
}

export async function registerCustomer({ name, email, password }) {
  if (!STORE_CONFIG.api.useMock) {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (res.token) setAuthToken(res.token);
    return res.user;
  }

  if (!name?.trim() || !email?.trim() || password?.length < 6) {
    throw new Error('Please provide your name, a valid email, and a 6+ character password.');
  }

  const user = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role: 'CUSTOMER',
    isDemo: true,
  };
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return user;
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function logoutCustomer() {
  setAuthToken(null);
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
