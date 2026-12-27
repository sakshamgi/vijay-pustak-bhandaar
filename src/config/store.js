/**
 * Centralized store metadata for Vijay Pustak Bhandaar.
 * Intentionally avoids inventing phone numbers, exact street address, email, or store hours.
 * Update these fields with verified business details before production launch.
 */
export const STORE_CONFIG = {
  name: 'Vijay Pustak Bhandaar',
  nameHindi: 'विजय पुस्तक भण्डार',
  tagline: 'Your trusted bookstore & stationery house',
  town: 'Ratanpura',
  district: 'Mau',
  state: 'Uttar Pradesh',
  country: 'India',
  locationShort: 'Ratanpura, Mau, Uttar Pradesh',
  locationFull: 'Ratanpura, Mau, Uttar Pradesh, India',
  // Set these values once verified — never hardcode placeholders as fake real details
  phone: null,
  email: null,
  streetAddress: null,
  openingHours: null,
  deliveryConfig: {
    freeDeliveryThreshold: 999,
    standardDeliveryFee: 40,
    pickupLabel: 'In-Store Pickup — Ratanpura, Mau (Free)',
  },
  api: {
    useMock: (import.meta.env.VITE_USE_MOCK_API ?? 'true') !== 'false',
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  },
};

export const DEMO_COUPONS = [
  {
    code: 'STUDY10',
    description: '10% off on orders of ₹500 or more',
    type: 'percent',
    value: 10,
    minOrder: 500,
    maxDiscount: 200,
  },
  {
    code: 'WELCOME50',
    description: 'Flat ₹50 off on orders of ₹300 or more',
    type: 'flat',
    value: 50,
    minOrder: 300,
    maxDiscount: 50,
  },
];
