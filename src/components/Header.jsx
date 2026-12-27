import { MapPin, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/format';
import { BrandLogo } from './BrandLogo';
import { ProductVisual } from './ProductVisual';

const NAV_LINKS = [
  { label: 'Home', target: 'home' },
  { label: 'Categories', target: 'categories' },
  { label: 'Featured', target: 'featured' },
  { label: 'All Products', target: 'catalog' },
  { label: 'Contact', target: 'contact' },
];

export function Header({
  products,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onOpenAccount,
  onSelectProduct,
}) {
  const { summary, openCart } = useCart();
  const { user, wishlistIds } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchWrapRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.authorOrBrand.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchFocused(false);
    setMobileMenuOpen(false);
    onSearchSubmit();
  };

  const handleNavClick = (target) => {
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Subtle Bookstore Announcement Strip */}
      <div className="bg-brand-950 text-[11px] text-brand-100 sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <p className="truncate font-medium">
            Welcome to <span className="font-semibold text-white">{STORE_CONFIG.name}</span> — Demo storefront with code{' '}
            <span className="rounded bg-saffron-400/20 px-1.5 py-0.5 font-semibold text-saffron-400">
              STUDY10
            </span>{' '}
            for 10% off (₹500+)
          </p>
          <span className="hidden shrink-0 items-center gap-1.5 text-brand-200 sm:inline-flex">
            <MapPin className="h-3.5 w-3.5 text-saffron-400" />
            {STORE_CONFIG.locationShort}
          </span>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <nav
        aria-label="Primary navigation"
        className={`border-b bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? 'border-surface-border shadow-nav' : 'border-surface-border/70'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Left: Mobile menu + Brand Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-brand-900 transition hover:bg-surface-soft lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <BrandLogo />
            </button>
          </div>

          {/* Center-Left: Desktop Nav Links */}
          <div className="hidden items-center gap-1 xl:flex">
            {NAV_LINKS.map((link) => (
              <button
                key={link.target}
                type="button"
                onClick={() => handleNavClick(link.target)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Center: Desktop Search Bar with Instant Suggestions */}
          <div ref={searchWrapRef} className="relative hidden flex-1 max-w-md lg:block">
            <form onSubmit={handleSubmit} role="search" className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                placeholder="Search NCERT, exam books, pens, notebooks..."
                aria-label="Search books and stationery"
                className="w-full rounded-full border border-surface-border bg-surface-soft py-2.5 pl-10 pr-9 text-sm text-brand-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {/* Instant Search Dropdown */}
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-surface-border bg-white shadow-card-hover">
                {suggestions.length > 0 ? (
                  <>
                    <ul className="divide-y divide-surface-border/70">
                      {suggestions.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              onSelectProduct(item);
                            }}
                            className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-brand-50/70"
                          >
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-surface-border bg-surface-soft">
                              <ProductVisual product={item} size="thumb" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-brand-900">
                                {item.title}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {item.categoryName} • {formatINR(item.price)}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="flex w-full items-center justify-center border-t border-surface-border bg-surface-soft px-4 py-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
                    >
                      View all results for &ldquo;{searchQuery.trim()}&rdquo;
                    </button>
                  </>
                ) : (
                  <p className="px-4 py-5 text-center text-sm text-slate-500">
                    No items match &ldquo;{searchQuery.trim()}&rdquo;.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right: Account & Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Open account modal"
              className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-transparent px-2.5 text-sm font-medium text-brand-900 transition hover:border-surface-border hover:bg-surface-soft sm:px-3"
            >
              <User className="h-5 w-5 text-brand-800" />
              <span className="hidden sm:inline max-w-[90px] truncate">
                {user ? user.name.split(' ')[0] : 'Account'}
              </span>
              {wishlistIds.length > 0 && (
                <span className="hidden h-2 w-2 rounded-full bg-accent-600 sm:inline-block" title={`${wishlistIds.length} saved`} />
              )}
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart with ${summary.itemCount} items`}
              className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-brand-900 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 sm:px-4"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">Cart</span>
              <span
                className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold transition ${
                  summary.itemCount > 0
                    ? 'bg-saffron-400 text-brand-950'
                    : 'bg-white/20 text-white'
                }`}
              >
                {summary.itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Tablet/Desktop Secondary Nav Row when xl hidden */}
        <div className="hidden border-t border-surface-border/60 bg-white lg:block xl:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-6 px-6 py-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.target}
                type="button"
                onClick={() => handleNavClick(link.target)}
                className="text-sm font-medium text-slate-600 transition hover:text-brand-700"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Search Bar (always visible below navbar on < lg) */}
        <div className="border-t border-surface-border/60 bg-white px-4 py-2.5 lg:hidden">
          <form onSubmit={handleSubmit} role="search" className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search books, notebooks, pens..."
              aria-label="Search books and stationery"
              className="w-full rounded-full border border-surface-border bg-surface-soft py-2 pl-10 pr-9 text-sm text-brand-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>

        {/* Mobile Slide-Down Navigation Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-surface-border bg-white px-4 pb-4 pt-2 shadow-lg lg:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.target}
                  type="button"
                  onClick={() => handleNavClick(link.target)}
                  className="rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-brand-900 transition hover:bg-brand-50 hover:text-brand-700"
                >
                  {link.label}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-soft px-3.5 py-2.5 text-xs text-slate-600">
              <MapPin className="h-4 w-4 shrink-0 text-brand-600" />
              <span>{STORE_CONFIG.locationFull}</span>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
