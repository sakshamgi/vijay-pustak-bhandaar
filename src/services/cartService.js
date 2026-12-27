import { DEMO_COUPONS, STORE_CONFIG } from '../config/store';
import { apiRequest } from './apiClient';

/**
 * Cart & coupon service.
 * Maps to Spring Boot endpoints:
 *   POST /api/coupons/validate
 *   PUT  /api/cart
 */
export async function validateCoupon(rawCode, subtotal) {
  const code = (rawCode || '').trim().toUpperCase();
  if (!code) {
    return { valid: false, message: 'Please enter a promo code.' };
  }

  if (!STORE_CONFIG.api.useMock) {
    return apiRequest('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    });
  }

  const coupon = DEMO_COUPONS.find((c) => c.code === code);
  if (!coupon) {
    return {
      valid: false,
      message: 'Invalid code. Try STUDY10 or WELCOME50.',
    };
  }

  if (subtotal < coupon.minOrder) {
    return {
      valid: false,
      message: `${coupon.code} requires a minimum cart subtotal of ₹${coupon.minOrder}.`,
    };
  }

  const rawDiscount =
    coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  const discountAmount = Math.min(rawDiscount, coupon.maxDiscount ?? rawDiscount);

  return {
    valid: true,
    coupon: { ...coupon, discountAmount },
    message: `Applied ${coupon.code} — you save ₹${discountAmount}!`,
  };
}

export async function syncCartWithServer(items) {
  if (STORE_CONFIG.api.useMock) return items;
  return apiRequest('/cart', {
    method: 'PUT',
    body: JSON.stringify({
      items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
    }),
  });
}
