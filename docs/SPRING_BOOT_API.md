# Java Spring Boot + MySQL Integration Guide

The React frontend isolates all data calls inside `src/services/`. By default it runs in mock mode so the storefront works standalone without a server.

## Switching to the Spring Boot Backend

1. Copy `.env.example` to `.env`:
   ```env
   VITE_USE_MOCK_API=false
   VITE_API_BASE_URL=http://localhost:8080/api
   ```
2. Run your Spring Boot (Maven) server on port `8080` with CORS allowed for `http://localhost:5173` (or rely on the built-in Vite `/api` proxy in `vite.config.js`).
3. Create the database tables using `docs/schema.sql`.

## REST API Contract

| Feature | Method & Endpoint | Frontend Service |
| --- | --- | --- |
| List Categories | `GET /api/categories` | `productService.fetchCategories()` |
| Filter & Search Products | `GET /api/products?category=&q=&sort=&inStock=&minDiscount=` | `productService.fetchProducts()` |
| Product Details | `GET /api/products/{id}` | `productService.fetchProductById()` |
| Validate Promo Code | `POST /api/coupons/validate` | `cartService.validateCoupon()` |
| Sync Cart (Authenticated) | `PUT /api/cart` | `cartService.syncCartWithServer()` |
| Register Customer | `POST /api/auth/register` | `authService.registerCustomer()` |
| Login (JWT) | `POST /api/auth/login` | `authService.loginCustomer()` |
| Place Order | `POST /api/orders` | `orderService.placeOrder()` |
| Order History | `GET /api/orders/me` | `orderService.fetchOrderHistory()` |
| Contact / Book Inquiry | `POST /api/inquiries` | `inquiryService.submitInquiry()` |

## Sample `ProductResponse` DTO

```json
{
  "id": 1,
  "sku": "VPB-SCH-101",
  "title": "NCERT Mathematics Textbook — Class 10",
  "shortTitle": "Mathematics",
  "authorOrBrand": "NCERT • English Medium",
  "categoryId": "school-books",
  "categoryName": "School Books",
  "mrp": 165,
  "price": 145,
  "rating": 4.8,
  "reviewCount": 64,
  "stock": 28,
  "featured": true,
  "badge": "Bestseller",
  "visualType": "book",
  "image": null,
  "coverTheme": {
    "bg": "#1E3A5F",
    "accent": "#F59E0B",
    "spine": "#12253E",
    "series": "CLASS X • CBSE / UP",
    "edition": "Latest Syllabus"
  },
  "description": "Complete Class 10 Mathematics textbook...",
  "specs": { "Medium": "English", "Binding": "Paperback" },
  "tags": ["ncert", "maths", "class 10"]
}
```
