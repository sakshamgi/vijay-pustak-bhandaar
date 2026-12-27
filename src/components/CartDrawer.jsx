import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { placeOrder } from '../services/orderService';
import { formatINR } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function CartDrawer({ onExploreCatalog }) {
  const {
    items,
    fulfillment,
    setFulfillment,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    summary,
  } = useCart();
  const { user, refreshOrders } = useAuth();
  const { showToast } = useToast();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState(null);
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'success'
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    name: '',
    contact: '',
    address: '',
    notes: '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (user?.name && !customerForm.name) {
      setCustomerForm((prev) => ({ ...prev, name: user.name }));
    }
  }, [user, customerForm.name]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const handleClose = () => {
    closeCart();
    if (step === 'success') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    setCouponMessage({ ok: res.valid, text: res.message });
    if (res.valid) {
      setCouponInput('');
      showToast(`Promo code ${res.coupon.code} applied!`);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!customerForm.name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (fulfillment === 'delivery' && !customerForm.address.trim()) {
      setFormError('Please enter your delivery address in or near Mau.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName: customerForm.name.trim(),
        customerContact: customerForm.contact.trim() || 'Not provided',
        fulfillment,
        deliveryAddress:
          fulfillment === 'delivery'
            ? customerForm.address.trim()
            : STORE_CONFIG.locationFull,
        notes: customerForm.notes.trim(),
        couponCode: appliedCoupon?.code || null,
        items: items.map((i) => ({
          productId: i.id,
          sku: i.sku,
          title: i.title,
          unitPrice: i.price,
          quantity: i.quantity,
        })),
        totals: { ...summary },
      });
      setConfirmedOrder(order);
      clearCart();
      setStep('success');
      await refreshOrders();
      showToast('Demo order saved locally!');
    } catch (err) {
      setFormError(err.message || 'Could not place demo order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-brand-950/55 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-drawer animate-slide-in-right">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-surface-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-brand-700" />
            <h2 className="font-display text-lg font-bold text-brand-900">
              {step === 'checkout'
                ? 'Demo Checkout'
                : step === 'success'
                  ? 'Order Saved'
                  : `Your Cart (${summary.itemCount})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping cart"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-surface-soft hover:text-brand-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Success View */}
        {step === 'success' && confirmedOrder ? (
          <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-bold text-brand-900">
              Thank you, {confirmedOrder.customerName}!
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Your demonstration order <span className="font-mono font-semibold text-brand-900">{confirmedOrder.id}</span> has been recorded locally in your browser.
            </p>

            <div className="mt-6 w-full rounded-2xl border border-surface-border bg-surface-soft p-4 text-left text-sm">
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Fulfillment</span>
                <span className="font-semibold text-brand-900">
                  {confirmedOrder.fulfillment === 'pickup' ? 'In-Store Pickup' : 'Local Delivery'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Items</span>
                <span className="font-semibold text-brand-900">
                  {confirmedOrder.totals.itemCount}
                </span>
              </div>
              <div className="mt-2 flex justify-between border-t border-surface-border pt-2">
                <span className="font-semibold text-brand-900">Total Payable</span>
                <span className="text-base font-bold text-brand-900">
                  {formatINR(confirmedOrder.totals.grandTotal)}
                </span>
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800">
              Demo Mode: No real payment was charged. Once the Spring Boot &amp; MySQL backend is connected, this submits to <code className="font-mono">POST /api/orders</code>.
            </p>

            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full rounded-xl bg-brand-900 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              Continue Browsing
            </button>
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart View */
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="mt-5 font-display text-xl font-bold text-brand-900">
              Your bag is empty
            </h3>
            <p className="mt-2 max-w-xs text-sm text-slate-500">
              Explore school books, competitive exam guides, notebooks, and stationery to add items here.
            </p>
            <button
              type="button"
              onClick={() => {
                handleClose();
                onExploreCatalog();
              }}
              className="mt-6 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              Browse Products
            </button>
          </div>
        ) : step === 'checkout' ? (
          /* Demo Checkout Form */
          <form onSubmit={handlePlaceOrder} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                ← Back to Cart Items
              </button>

              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                Preview checkout flow — no online payment is collected in this frontend demo.
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-900" htmlFor="co-name">
                  Full Name *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerForm.name}
                  onChange={(e) => setCustomerForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-surface-border px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-900" htmlFor="co-contact">
                  Phone or Email (Optional for demo)
                </label>
                <input
                  id="co-contact"
                  type="text"
                  value={customerForm.contact}
                  onChange={(e) => setCustomerForm((p) => ({ ...p, contact: e.target.value }))}
                  placeholder="For order updates"
                  className="w-full rounded-xl border border-surface-border px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              {fulfillment === 'delivery' ? (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-brand-900" htmlFor="co-addr">
                    Delivery Address *
                  </label>
                  <textarea
                    id="co-addr"
                    rows={3}
                    required
                    value={customerForm.address}
                    onChange={(e) => setCustomerForm((p) => ({ ...p, address: e.target.value }))}
                    placeholder="Area / Landmark, Mau, Uttar Pradesh"
                    className="w-full rounded-xl border border-surface-border px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                </div>
              ) : (
                <div className="rounded-xl bg-brand-50 p-3.5 text-xs text-brand-900">
                  <p className="font-semibold">Store Pickup Location</p>
                  <p className="mt-0.5 text-slate-600">
                    {STORE_CONFIG.name}, {STORE_CONFIG.locationFull}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-900" htmlFor="co-notes">
                  Notes (Optional)
                </label>
                <input
                  id="co-notes"
                  type="text"
                  value={customerForm.notes}
                  onChange={(e) => setCustomerForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="e.g., Specific medium or edition preference"
                  className="w-full rounded-xl border border-surface-border px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-accent-600">{formError}</p>
              )}

              <div className="rounded-2xl border border-surface-border bg-surface-soft p-4 text-sm">
                <div className="flex justify-between py-1 text-slate-600">
                  <span>Items ({summary.itemCount})</span>
                  <span>{formatINR(summary.subtotal)}</span>
                </div>
                {summary.couponDiscount > 0 && (
                  <div className="flex justify-between py-1 text-emerald-700">
                    <span>Promo ({appliedCoupon.code})</span>
                    <span>−{formatINR(summary.couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between py-1 text-slate-600">
                  <span>{fulfillment === 'pickup' ? 'Store Pickup' : 'Delivery'}</span>
                  <span>{summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-surface-border pt-2.5 text-base font-bold text-brand-900">
                  <span>Total</span>
                  <span>{formatINR(summary.grandTotal)}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-surface-border bg-white p-5">
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-brand-900 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 disabled:opacity-60"
              >
                {submitting ? 'Saving Demo Order...' : `Confirm Demo Order • ${formatINR(summary.grandTotal)}`}
              </button>
            </div>
          </form>
        ) : (
          /* Cart Items & Price Breakdown */
          <>
            {/* Fulfillment Switch */}
            <div className="border-b border-surface-border bg-surface-soft/70 px-5 py-3">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-white p-1 border border-surface-border">
                <button
                  type="button"
                  onClick={() => setFulfillment('pickup')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                    fulfillment === 'pickup'
                      ? 'bg-brand-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-surface-soft'
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  Store Pickup (Free)
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('delivery')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                    fulfillment === 'delivery'
                      ? 'bg-brand-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-surface-soft'
                  }`}
                >
                  <Truck className="h-3.5 w-3.5" />
                  Delivery
                </button>
              </div>
              {fulfillment === 'delivery' && summary.amountForFreeDelivery > 0 && (
                <p className="mt-2 text-center text-[11px] font-medium text-brand-700">
                  Add <span className="font-bold">{formatINR(summary.amountForFreeDelivery)}</span> more for FREE delivery (demo rule)
                </p>
              )}
              {fulfillment === 'delivery' && summary.amountForFreeDelivery === 0 && (
                <p className="mt-2 text-center text-[11px] font-semibold text-emerald-700">
                  Unlocked FREE delivery!
                </p>
              )}
            </div>

            {/* Cart Item List */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="divide-y divide-surface-border">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3.5 py-4 first:pt-1">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-surface-border bg-surface-soft">
                      <ProductVisual product={item} size="thumb" />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-brand-900">
                          {item.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-accent-50 hover:text-accent-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {item.categoryName}
                      </p>

                      <div className="mt-auto flex items-center justify-between pt-2.5">
                        <div className="inline-flex items-center rounded-lg border border-surface-border bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.title}`}
                            className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-surface-soft"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-bold text-brand-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (item.quantity >= item.stock) {
                                showToast(`Max ${item.stock} available in sample stock`, 'info');
                                return;
                              }
                              updateQuantity(item.id, item.quantity + 1);
                            }}
                            aria-label={`Increase quantity of ${item.title}`}
                            className="flex h-7 w-7 items-center justify-center text-slate-600 hover:bg-surface-soft"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-brand-900">
                            {formatINR(item.price * item.quantity)}
                          </p>
                          {item.mrp > item.price && (
                            <p className="text-[11px] text-slate-400 line-through">
                              {formatINR(item.mrp * item.quantity)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code Box */}
              <div className="mt-4 rounded-2xl border border-surface-border bg-surface-soft/80 p-3.5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-brand-900">
                    <Tag className="h-3.5 w-3.5 text-brand-600" />
                    Have a promo code?
                  </span>
                  <span className="text-[11px] text-slate-500">STUDY10 • WELCOME50</span>
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                    <span className="font-semibold text-emerald-800">
                      {appliedCoupon.code} applied (−{formatINR(summary.couponDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponMessage(null);
                      }}
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter code"
                      aria-label="Promo code"
                      className="flex-1 rounded-lg border border-surface-border bg-white px-3 py-2 text-xs font-medium uppercase tracking-wider text-brand-900 placeholder:normal-case placeholder:tracking-normal focus:border-brand-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {couponMessage && !appliedCoupon && (
                  <p className={`mt-2 text-[11px] font-medium ${couponMessage.ok ? 'text-emerald-700' : 'text-accent-600'}`}>
                    {couponMessage.text}
                  </p>
                )}
              </div>
            </div>

            {/* Price Summary Footer */}
            <div className="border-t border-surface-border bg-white px-5 py-4 shadow-[0_-6px_20px_rgba(17,19,43,0.05)]">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-500">
                  <dt>MRP Total</dt>
                  <dd>{formatINR(summary.mrpTotal)}</dd>
                </div>
                {summary.productDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>Item Discount</dt>
                    <dd>−{formatINR(summary.productDiscount)}</dd>
                  </div>
                )}
                {summary.couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <dt>Promo ({appliedCoupon.code})</dt>
                    <dd>−{formatINR(summary.couponDiscount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <dt>{fulfillment === 'pickup' ? 'Store Pickup' : 'Delivery Charge'}</dt>
                  <dd className={summary.deliveryFee === 0 ? 'font-semibold text-emerald-700' : ''}>
                    {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-surface-border pt-2.5 text-base font-bold text-brand-900">
                  <dt>Grand Total</dt>
                  <dd>{formatINR(summary.grandTotal)}</dd>
                </div>
              </dl>

              {summary.totalSavings > 0 && (
                <p className="mt-2 rounded-lg bg-emerald-50 py-1.5 text-center text-xs font-semibold text-emerald-800">
                  Total savings on this order: {formatINR(summary.totalSavings)}
                </p>
              )}

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-3.5 w-full rounded-xl bg-brand-900 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setCouponMessage(null);
                  showToast('Cart cleared', 'info');
                }}
                className="mt-2 w-full py-1 text-xs font-medium text-slate-400 transition hover:text-accent-600"
              >
                Clear cart
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
