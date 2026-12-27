import { CheckCircle2, Heart, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR, getDiscountPercent, getSavingsAmount } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function QuickViewModal({ product, onClose }) {
  const { addItem, openCart } = useCart();
  const { wishlistIds, toggleWishlist } = useAuth();
  const { showToast } = useToast();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const discountPct = getDiscountPercent(product.mrp, product.price);
  const savings = getSavingsAmount(product.mrp, product.price);
  const isWishlisted = wishlistIds.includes(product.id);
  const isOutOfStock = product.stock <= 0;

  const handleAdd = (shouldOpenCart = false) => {
    if (addItem(product, qty)) {
      showToast(`Added ${qty} × "${product.shortTitle || product.title}" to cart`);
      onClose();
      if (shouldOpenCart) openCart();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="relative z-10 grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl md:grid-cols-2 animate-fade-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-3.5 top-3.5 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-surface-border bg-white/95 text-slate-600 shadow-sm transition hover:bg-surface-soft hover:text-brand-900"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Visual */}
        <div className="group relative aspect-square bg-surface-soft md:aspect-auto md:min-h-[420px]">
          <ProductVisual product={product} />
          {discountPct > 0 && (
            <span className="absolute left-4 top-4 rounded-lg bg-accent-600 px-2.5 py-1 text-xs font-bold text-white shadow">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Right: Info */}
        <div className="flex flex-col p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">
              {product.categoryName}
            </span>
            <span className="text-slate-400">SKU: {product.sku}</span>
          </div>

          <h2
            id="quickview-title"
            className="mt-3 font-display text-2xl font-bold leading-snug text-brand-900"
          >
            {product.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-500">
            {product.authorOrBrand}
          </p>

          <div className="mt-3 flex items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1 rounded-md bg-saffron-100 px-2 py-0.5 font-semibold text-amber-800">
              <Star className="h-3.5 w-3.5 fill-saffron-500 text-saffron-500" />
              {product.rating.toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">
              {product.reviewCount} demo reviews
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold">
              {isOutOfStock ? (
                <span className="text-accent-600">Out of stock</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  In stock ({product.stock})
                </span>
              )}
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-baseline gap-2.5 border-y border-surface-border py-4">
            <span className="text-3xl font-bold text-brand-900">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-sm text-slate-400 line-through">
                  MRP {formatINR(product.mrp)}
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  You save {formatINR(savings)}
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          {/* Specs */}
          {product.specs && (
            <dl className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl bg-surface-soft p-3.5 text-xs">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key}>
                  <dt className="font-medium text-slate-500">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-brand-900">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* Actions */}
          <div className="mt-auto pt-6">
            {!isOutOfStock && (
              <div className="mb-3 flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-surface-border bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-surface-soft"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[36px] text-center text-sm font-bold text-brand-900">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center text-slate-600 hover:bg-surface-soft"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const added = toggleWishlist(product.id);
                    showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', added ? 'success' : 'info');
                  }}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                    isWishlisted
                      ? 'border-accent-500/40 bg-accent-50 text-accent-600'
                      : 'border-surface-border bg-white text-slate-700 hover:bg-surface-soft'
                  }`}
                >
                  <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
                  {isWishlisted ? 'Saved' : 'Save'}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAdd(false)}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                <ShoppingBag className="h-4 w-4" />
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="flex h-11 items-center justify-center rounded-xl bg-brand-900 px-4 text-sm font-semibold text-white transition hover:bg-brand-800"
                >
                  Buy Now (Cart)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
