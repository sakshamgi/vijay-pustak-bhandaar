import { STORE_CONFIG } from '../config/store';
import { apiRequest } from './apiClient';

const ORDERS_STORAGE_KEY = 'vpb_demo_orders';

/**
 * Order service.
 * Maps to Spring Boot endpoints:
 *   POST /api/orders
 *   GET  /api/orders/me
 */
export async function placeOrder(orderPayload) {
  if (!STORE_CONFIG.api.useMock) {
    return apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload),
    });
  }

  const order = {
    id: `VPB-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toISOString(),
    status: 'DEMO_RECEIVED',
    ...orderPayload,
  };

  try {
    const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...existing]));
  } catch {
    // ignore storage errors
  }

  return order;
}

export async function fetchOrderHistory() {
  if (!STORE_CONFIG.api.useMock) {
    return apiRequest('/orders/me');
  }
  try {
    return JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}
