import { MapPin } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { BrandLogo } from './BrandLogo';

export function Footer({ categories, onSelectCategory, onNavigate }) {
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <BrandLogo variant="dark" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-200">
              Independent bookstore and stationery destination for students, educators, exam aspirants, and families in Ratanpura, Mau, Uttar Pradesh.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs text-brand-100 ring-1 ring-white/10">
              <MapPin className="h-4 w-4 shrink-0 text-saffron-400" />
              <span>{STORE_CONFIG.locationFull}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-200">
              {[
                { label: 'Home', target: 'home' },
                { label: 'Categories', target: 'categories' },
                { label: 'Featured Picks', target: 'featured' },
                { label: 'All Products', target: 'catalog' },
                { label: 'Contact Us', target: 'contact' },
              ].map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.target)}
                    className="transition hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-200">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="text-left transition hover:text-white"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Architecture & Demo Note */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
              Platform Status
            </h3>
            <div className="mt-4 rounded-2xl bg-white/5 p-4 text-xs leading-relaxed text-brand-200 ring-1 ring-white/10">
              <p className="font-semibold text-white">React Storefront Preview</p>
              <p className="mt-1.5">
                Built with React, Vite &amp; Tailwind CSS. Structured service layer ready to connect with a <span className="text-white">Java Spring Boot (Maven)</span> REST API and <span className="text-white">MySQL</span> database.
              </p>
              <p className="mt-2 text-brand-300">
                Sample products and pricing shown for demonstration.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-brand-300 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {STORE_CONFIG.name}. All rights reserved.
          </p>
          <p>{STORE_CONFIG.locationFull}</p>
        </div>
      </div>
    </footer>
  );
}
