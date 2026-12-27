import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { syncCartWithServer, validateCoupon } from '../services/cartService';

const CART_STORAGE_KEY = 'vpb_cart_items';
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [fulfillment, setFulfillment] = useState('pickup'); // 'pickup' | 'delivery'
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
    syncCartWithServer(items).catch(() => {
      // backend sync optional when offline/mock
    });
  }, [items]);

  const addItem = useCallback((product, qty = 1) => {
    if (!product || product.stock <= 0) return false;
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + qty);
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty } : item,
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          sku: product.sku,
          title: product.title,
          shortTitle: product.shortTitle,
          authorOrBrand: product.authorOrBrand,
          categoryName: product.categoryName,
          price: product.price,
          mrp: product.mrp,
          stock: product.stock,
          visualType: product.visualType,
          image: product.image,
          imageFocus: product.imageFocus,
          coverTheme: product.coverTheme,
          quantity: Math.min(product.stock, qty),
        },
      ];
    });
    return true;
  }, []);

  const updateQuantity = useCallback((productId, nextQty) => {
    setItems((prev) => {
      if (nextQty <= 0) {
        return prev.filter((item) => item.id !== productId);
      }
      return prev.map((item) =>
        item.id === productId
          ? { ...item, quantity: Math.min(item.stock ?? 99, nextQty) }
          : item,
      );
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const getItemQuantity = useCallback(
    (productId) => items.find((item) => item.id === productId)?.quantity ?? 0,
    [items],
  );

  const summary = useMemo(() => {
    const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
    const mrpTotal = items.reduce((acc, item) => acc + item.mrp * item.quantity, 0);
    const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const productDiscount = Math.max(0, mrpTotal - subtotal);

    let couponDiscount = 0;
    let couponStillValid = false;
    if (appliedCoupon && subtotal >= appliedCoupon.minOrder) {
      const raw =
        appliedCoupon.type === 'percent'
          ? Math.round((subtotal * appliedCoupon.value) / 100)
          : appliedCoupon.value;
      couponDiscount = Math.min(raw, appliedCoupon.maxDiscount ?? raw);
      couponStillValid = true;
    }

    const afterCoupon = Math.max(0, subtotal - couponDiscount);
    const { freeDeliveryThreshold, standardDeliveryFee } = STORE_CONFIG.deliveryConfig;
    const deliveryFee =
      items.length === 0 || fulfillment === 'pickup' || afterCoupon >= freeDeliveryThreshold
        ? 0
        : standardDeliveryFee;
    const amountForFreeDelivery =
      fulfillment === 'delivery' ? Math.max(0, freeDeliveryThreshold - afterCoupon) : 0;

    const grandTotal = afterCoupon + deliveryFee;
    const totalSavings = productDiscount + couponDiscount;

    return {
      itemCount,
      mrpTotal,
      subtotal,
      productDiscount,
      couponDiscount,
      couponStillValid,
      deliveryFee,
      amountForFreeDelivery,
      grandTotal,
      totalSavings,
    };
  }, [items, appliedCoupon, fulfillment]);

  // Clear applied coupon gracefully if cart drops below minimum threshold
  useEffect(() => {
    if (appliedCoupon && !summary.couponStillValid) {
      setAppliedCoupon(null);
    }
  }, [appliedCoupon, summary.couponStillValid]);

  const applyCoupon = useCallback(
    async (code) => {
      const res = await validateCoupon(code, summary.subtotal);
      if (res.valid) {
        setAppliedCoupon(res.coupon);
      }
      return res;
    },
    [summary.subtotal],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        fulfillment,
        setFulfillment,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        isOpen,
        setIsOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        getItemQuantity,
        summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
