import { Eye, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR, getDiscountPercent, getSavingsAmount } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export function ProductCard({ product, onQuickView }) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();
  const { wishlistIds, toggleWishlist } = useAuth();
  const { showToast } = useToast();

  const qtyInCart = getItemQuantity(product.id);
  const discountPct = getDiscountPercent(product.mrp, product.price);
  const savings = getSavingsAmount(product.mrp, product.price);
  const isWishlisted = wishlistIds.includes(product.id);
  const isOutOfStock = product.stock <= 0;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (addItem(product, 1)) {
      showToast(`Added "${product.shortTitle || product.title}" to cart`);
    }
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    showToast(
      added ? 'Saved to your wishlist' : 'Removed from wishlist',
      added ? 'success' : 'info',
    );
  };

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card-hover"
    >
      {/* Visual Stage */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onQuickView(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onQuickView(product);
          }
        }}
        aria-label={`View details for ${product.title}`}
        className="relative aspect-[4/4.3] w-full cursor-pointer overflow-hidden bg-surface-soft"
      >
        <ProductVisual product={product} />

        {/* Discount & Status Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-20 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <span className="inline-flex w-fit items-center rounded-md bg-accent-600 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-sm">
              {discountPct}% OFF
            </span>
          )}
          {product.badge && (
            <span className="inline-flex w-fit items-center rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-900 shadow-sm backdrop-blur-sm">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist & Quick View Buttons */}
        <div className="absolute right-2.5 top-2.5 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
            className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition ${
              isWishlisted
                ? 'border-accent-500/30 bg-accent-50 text-accent-600'
                : 'border-white/80 bg-white/90 text-slate-500 hover:text-accent-600'
            }`}
          >
            <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label={`Quick view ${product.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/80 bg-white/90 text-slate-600 opacity-0 shadow-sm backdrop-blur-sm transition hover:text-brand-700 group-hover:opacity-100 focus:opacity-100"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-brand-950/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-brand-900 shadow">
              Currently Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-brand-600">
            {product.categoryName}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded bg-saffron-100/80 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
            <Star className="h-3 w-3 fill-saffron-500 text-saffron-500" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="text-left focus:outline-none"
        >
          <h3 className="line-clamp-2 text-[14px] font-semibold leading-snug text-brand-900 transition group-hover:text-brand-600 sm:text-[15px]">
            {product.title}
          </h3>
        </button>

        <p className="mt-1 truncate text-xs text-slate-500">{product.authorOrBrand}</p>

        {/* Pricing + Action Footer */}
        <div className="mt-auto pt-3.5">
          <div className="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-lg font-bold text-brand-900">
              {formatINR(product.price)}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(product.mrp)}
                </span>
                <span className="text-[11px] font-semibold text-emerald-700">
                  Save {formatINR(savings)}
                </span>
              </>
            )}
          </div>

          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="flex w-full cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-400 sm:text-sm"
            >
              Out of Stock
            </button>
          ) : qtyInCart > 0 ? (
            <div className="flex w-full items-center justify-between overflow-hidden rounded-xl border border-brand-600 bg-brand-50">
              <button
                type="button"
                onClick={() => updateQuantity(product.id, qtyInCart - 1)}
                aria-label={`Decrease quantity of ${product.title}`}
                className="flex h-10 w-11 items-center justify-center text-brand-700 transition hover:bg-brand-100"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold text-brand-900">
                {qtyInCart} in cart
              </span>
              <button
                type="button"
                onClick={() => {
                  if (qtyInCart >= product.stock) {
                    showToast(`Only ${product.stock} left in sample stock`, 'info');
                    return;
                  }
                  updateQuantity(product.id, qtyInCart + 1);
                }}
                aria-label={`Increase quantity of ${product.title}`}
                className="flex h-10 w-11 items-center justify-center text-brand-700 transition hover:bg-brand-100"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.99] sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
