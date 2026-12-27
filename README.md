# Vijay Pustak Bhandaar — E-Commerce Storefront

A modern, responsive React + Vite + Tailwind CSS storefront for **Vijay Pustak Bhandaar** (Ratanpura, Mau, Uttar Pradesh, India), inspired by the clean bookstore aesthetic of Book Sadan with original branding.

## Features Implemented

- **Bookstore-Style Homepage**: Announcement bar, sticky navbar, 3-slide editorial hero carousel, bookstore highlights strip, categories shelf, featured products & promo banner, full searchable/filterable catalog, contact section, and footer.
- **Categories (6)**: School Books, Competitive Exam Books, Stationery, Notebooks, Art & Craft, and Office Supplies.
- **Search & Filters**: Header instant search suggestions dropdown, catalog inline search, category tabs with live item counts, `In Stock Only`, `20%+ Discount`, sorting (`Featured`, `Price`, `Discount`, `Rating`), and one-click reset.
- **Shopping Cart Drawer**: Persistent cart (`localStorage`), quantity `−`/`+` steppers, remove/clear actions, free store pickup vs. delivery toggle, working demo promo codes (`STUDY10`, `WELCOME50`), full INR price breakdown & savings calculation, and demo checkout flow.
- **Product Quick View & Account**: Detailed product modal with specs/SKU/quantity selector; Account modal with demo Sign In / Register, saved Wishlist, and local Order History.
- **Contact & Inquiry Form**: Displays verified store location (**Ratanpura, Mau, Uttar Pradesh, India**) without inventing phone numbers, exact street address, or store hours; includes a working book/stationery inquiry form.
- **Spring Boot + MySQL Ready**: Clean `src/services/` API layer with `VITE_USE_MOCK_API` toggle and JWT bearer token hook, plus `docs/SPRING_BOOT_API.md` and `docs/schema.sql`.

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Updating Store Details

Edit `src/config/store.js` to add the shop's verified phone number, email, exact street address, and opening hours.

## Connecting the Java Spring Boot Backend

See [docs/SPRING_BOOT_API.md](./docs/SPRING_BOOT_API.md) and [docs/schema.sql](./docs/schema.sql). Copy `.env.example` to `.env` and set `VITE_USE_MOCK_API=false` once the backend is running on `http://localhost:8080/api`.
