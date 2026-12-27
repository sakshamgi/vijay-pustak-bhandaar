import { ArrowUpRight } from 'lucide-react';

export function CategorySection({ categories, productCounts, activeCategory, onSelectCategory }) {
  return (
    <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
            Browse by Shelf
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-brand-900 sm:text-3xl">
            Shop by Category
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-slate-500">
            Quickly jump to textbooks, exam preparation guides, registers, art kits, and everyday desk supplies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-900"
        >
          View all products
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat.id;
          const count = productCounts[cat.id] ?? 0;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`group flex flex-col overflow-hidden rounded-2xl border bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover ${
                isSelected
                  ? 'border-brand-600 ring-2 ring-brand-200 shadow-card-hover'
                  : 'border-surface-border shadow-card hover:border-brand-200'
              }`}
            >
              <div className={`relative aspect-square w-full overflow-hidden bg-gradient-to-br ${cat.tint}`}>
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-brand-900 shadow-sm backdrop-blur-sm">
                  {count} items
                </span>
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="text-[13px] font-bold leading-snug text-brand-900 group-hover:text-brand-700 sm:text-sm">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                  {cat.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
