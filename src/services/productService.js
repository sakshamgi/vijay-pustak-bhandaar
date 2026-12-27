import { STORE_CONFIG } from '../config/store';
import { CATEGORIES } from '../data/categories';
import { INITIAL_PRODUCTS } from '../data/products';
import { getDiscountPercent } from '../utils/format';
import { apiRequest } from './apiClient';

/**
 * Product & Category service.
 * Maps 1:1 to Spring Boot endpoints:
 *   GET /api/categories
 *   GET /api/products?category=&q=&sort=&inStock=&minDiscount=
 *   GET /api/products/{id}
 */
export async function fetchCategories() {
  if (!STORE_CONFIG.api.useMock) {
    return apiRequest('/categories');
  }
  return CATEGORIES;
}

export async function fetchProducts(filters = {}) {
  if (!STORE_CONFIG.api.useMock) {
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'all') params.set('category', filters.category);
    if (filters.query) params.set('q', filters.query);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.inStockOnly) params.set('inStock', 'true');
    if (filters.minDiscount) params.set('minDiscount', String(filters.minDiscount));
    const qs = params.toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  }

  let results = [...INITIAL_PRODUCTS];

  if (filters.category && filters.category !== 'all') {
    results = results.filter((p) => p.categoryId === filters.category);
  }

  if (filters.query && filters.query.trim()) {
    const q = filters.query.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.authorOrBrand.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }

  if (filters.inStockOnly) {
    results = results.filter((p) => p.stock > 0);
  }

  if (filters.minDiscount) {
    results = results.filter((p) => getDiscountPercent(p.mrp, p.price) >= filters.minDiscount);
  }

  switch (filters.sort) {
    case 'price-asc':
      results.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      results.sort((a, b) => b.price - a.price);
      break;
    case 'discount-desc':
      results.sort(
        (a, b) => getDiscountPercent(b.mrp, b.price) - getDiscountPercent(a.mrp, a.price),
      );
      break;
    case 'rating-desc':
      results.sort((a, b) => b.rating - a.rating);
      break;
    default:
      results.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
      break;
  }

  return results;
}

export async function fetchProductById(id) {
  if (!STORE_CONFIG.api.useMock) {
    return apiRequest(`/products/${id}`);
  }
  return INITIAL_PRODUCTS.find((p) => p.id === Number(id)) || null;
}
