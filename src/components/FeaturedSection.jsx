import { ArrowRight, Sparkles, Tag } from 'lucide-react';
import { ProductCard } from './ProductCard';

export function FeaturedSection({ products, onQuickView, onExploreDeals }) {
  const featured = products.filter((p) => p.featured).slice(0, 8);

  return (
    <section
      id="featured"
      className="border-y border-surface-border bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-accent-600">
              <Sparkles className="h-3.5 w-3.5" />
              Handpicked Picks
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
              Featured Books &amp; Stationery
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-500">
              Popular student essentials, exam prep bestsellers, and everyday value bundles from our sample catalog.
            </p>
          </div>

          <button
            type="button"
            onClick={onExploreDeals}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs font-semibold text-brand-800 transition hover:bg-brand-100 sm:text-sm"
          >
            <Tag className="h-4 w-4 text-accent-600" />
            See 20%+ Discount Deals
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={onQuickView}
            />
          ))}
        </div>

        {/* Clean Promotional Mid-Page Banner */}
        <div className="relative mt-12 overflow-hidden rounded-3xl bg-brand-900 bg-subtle-dots px-6 py-8 text-white shadow-lg sm:mt-14 sm:px-10 sm:py-10">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-brand-600/35 blur-2xl" aria-hidden="true" />
          <div className="absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-saffron-400/20 blur-2xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center rounded-full bg-saffron-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-saffron-400">
                Extra Demo Savings
              </span>
              <h3 className="mt-2.5 font-display text-2xl font-bold sm:text-3xl">
                Save an extra 10% on study bundles
              </h3>
              <p className="mt-2 text-sm text-brand-100">
                Use promo code <span className="rounded bg-white/15 px-2 py-0.5 font-mono font-bold text-white">STUDY10</span> in your cart on orders of ₹500+, or <span className="rounded bg-white/15 px-2 py-0.5 font-mono font-bold text-white">WELCOME50</span> for ₹50 off ₹300+.
              </p>
            </div>
            <button
              type="button"
              onClick={onExploreDeals}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-900 shadow transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              Shop Discounted Items
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
