import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccountModal } from './components/AccountModal';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CategorySection } from './components/CategorySection';
import { ContactSection } from './components/ContactSection';
import { FeaturedSection } from './components/FeaturedSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { QuickViewModal } from './components/QuickViewModal';
import { ToastContainer } from './components/ToastContainer';
import { TrustStrip } from './components/TrustStrip';
import { fetchCategories, fetchProducts } from './services/productService';

export default function App() {
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountOnly, setDiscountOnly] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [accountOpen, setAccountOpen] = useState(false);

  // Initial load through Spring Boot-ready service layer
  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchProducts()]).then(([cats, prods]) => {
      if (!active) return;
      setCategories(cats);
      setAllProducts(prods);
      setFilteredProducts(prods);
    });
    return () => {
      active = false;
    };
  }, []);

  // Re-query products when filters change (maps directly to Spring Boot query params)
  useEffect(() => {
    let active = true;
    fetchProducts({
      category: activeCategory,
      query: searchQuery,
      sort: sortBy,
      inStockOnly,
      minDiscount: discountOnly ? 20 : 0,
    }).then((results) => {
      if (active) setFilteredProducts(results);
    });
    return () => {
      active = false;
    };
  }, [activeCategory, searchQuery, sortBy, inStockOnly, discountOnly]);

  const productCounts = useMemo(() => {
    return allProducts.reduce((acc, p) => {
      acc[p.categoryId] = (acc[p.categoryId] || 0) + 1;
      return acc;
    }, {});
  }, [allProducts]);

  const scrollToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectCategory = useCallback(
    (categoryId) => {
      setActiveCategory(categoryId);
      setDiscountOnly(false);
      scrollToSection('catalog');
    },
    [scrollToSection],
  );

  const handleHeroAction = useCallback(
    (action) => {
      if (action.type === 'category') {
        handleSelectCategory(action.value);
      } else if (action.type === 'scroll') {
        scrollToSection(action.value);
      }
    },
    [handleSelectCategory, scrollToSection],
  );

  const handleExploreDeals = useCallback(() => {
    setActiveCategory('all');
    setSearchQuery('');
    setDiscountOnly(true);
    setSortBy('discount-desc');
    scrollToSection('catalog');
  }, [scrollToSection]);

  const handleResetFilters = useCallback(() => {
    setActiveCategory('all');
    setSearchQuery('');
    setSortBy('featured');
    setInStockOnly(false);
    setDiscountOnly(false);
  }, []);

  return (
    <div className="min-h-screen bg-surface-canvas text-brand-900">
      <Header
        products={allProducts}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => scrollToSection('catalog')}
        onNavigate={scrollToSection}
        onOpenAccount={() => setAccountOpen(true)}
        onSelectProduct={setQuickViewProduct}
      />

      <main>
        <HeroCarousel onAction={handleHeroAction} />
        <TrustStrip />

        <CategorySection
          categories={categories}
          productCounts={productCounts}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        <FeaturedSection
          products={allProducts}
          onQuickView={setQuickViewProduct}
          onExploreDeals={handleExploreDeals}
        />

        <CatalogSection
          categories={categories}
          products={filteredProducts}
          totalCount={allProducts.length}
          productCounts={productCounts}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          inStockOnly={inStockOnly}
          onToggleInStock={() => setInStockOnly((v) => !v)}
          discountOnly={discountOnly}
          onToggleDiscountOnly={() => setDiscountOnly((v) => !v)}
          onResetFilters={handleResetFilters}
          onQuickView={setQuickViewProduct}
        />

        <ContactSection />
      </main>

      <Footer
        categories={categories}
        onSelectCategory={handleSelectCategory}
        onNavigate={scrollToSection}
      />

      {/* Interactive Overlays */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <CartDrawer onExploreCatalog={() => scrollToSection('catalog')} />

      <AccountModal
        isOpen={accountOpen}
        onClose={() => setAccountOpen(false)}
        products={allProducts}
      />

      <ToastContainer />
    </div>
  );
}
