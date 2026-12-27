import { BadgePercent, BookOpenCheck, ShieldCheck, Store } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: BookOpenCheck,
    title: 'Wide Academic Range',
    description: 'School textbooks, competitive exam prep & daily stationery.',
  },
  {
    icon: BadgePercent,
    title: 'Clear MRP Savings',
    description: 'Transparent prices and instant discounts shown upfront.',
  },
  {
    icon: Store,
    title: 'In-Store Pickup',
    description: 'Free pickup option at Ratanpura, Mau, Uttar Pradesh.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality Essentials',
    description: 'Trusted books, smooth paper notebooks & dependable tools.',
  },
];

export function TrustStrip() {
  return (
    <section
      aria-label="Store highlights"
      className="border-b border-surface-border bg-white"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
        {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-brand-900">{title}</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
