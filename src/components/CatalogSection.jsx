import { Filter, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from './ProductCard';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount-desc', label: 'Biggest Discount' },
  { value: 'rating-desc', label: 'Highest Rated' },
];

export function CatalogSection({
  categories,
  products,
  totalCount,
  productCounts,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  inStockOnly,
  onToggleInStock,
  discountOnly,
  onToggleDiscountOnly,
  onResetFilters,
  onQuickView,
}) {
  const hasActiveFilters =
    activeCategory !== 'all' ||
    searchQuery.trim().length > 0 ||
    inStockOnly ||
    discountOnly ||
    sortBy !== 'featured';

  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      {/* Header Row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Full Catalog
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
            Explore All Products
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Showing <span className="font-semibold text-brand-900">{products.length}</span> of{' '}
            {totalCount} demonstration catalog items.
          </p>
        </div>

        {/* Inline Catalog Search + Sort */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by title, exam, brand..."
              aria-label="Filter catalog products"
              className="w-full rounded-xl border border-surface-border bg-white py-2 pl-9 pr-8 text-sm text-brand-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 sm:w-56"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear filter search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-white px-3 py-2 text-sm text-slate-600">
            <span className="sr-only">Sort products</span>
            <Filter className="h-4 w-4 shrink-0 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-transparent text-sm font-medium text-brand-900 focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Category Filter Pills & Quick Toggles */}
      <div className="mb-7 space-y-3">
        <div
          role="tablist"
          aria-label="Product category filters"
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => onCategoryChange('all')}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeCategory === 'all'
                ? 'border-brand-900 bg-brand-900 text-white shadow-sm'
                : 'border-surface-border bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
            }`}
          >
            All ({totalCount})
          </button>

          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                    : 'border-surface-border bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700'
                }`}
              >
                {cat.name} ({productCounts[cat.id] ?? 0})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleInStock}
            aria-pressed={inStockOnly}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              inStockOnly
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-surface-border bg-white text-slate-600 hover:bg-surface-soft'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                inStockOnly ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            />
            In Stock Only
          </button>

          <button
            type="button"
            onClick={onToggleDiscountOnly}
            aria-pressed={discountOnly}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              discountOnly
                ? 'border-accent-600 bg-accent-50 text-accent-700'
                : 'border-surface-border bg-white text-slate-600 hover:bg-surface-soft'
            }`}
          >
            20%+ Discount
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Product Grid / Empty State */}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-brand-900">
            No matching products found
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Try clearing your search term, selecting a different category, or resetting active filters.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <RotateCcw className="h-4 w-4" />
            Show All Products
          </button>
        </div>
      )}

      {/* Subtle sample-data transparency note */}
      <p className="mt-8 text-center text-xs text-slate-400">
        Sample demonstration catalog shown with illustrative INR pricing and stock counts. Ready to connect with the Spring Boot + MySQL inventory API.
      </p>
    </section>
  );
}
