-- Incremental MySQL 8+ extensions on top of docs/schema.sql
-- Do NOT re-create existing tables from docs/schema.sql; apply docs/schema.sql first.

USE vijay_pustak_bhandaar;

-- Helpful indexes on existing tables
CREATE INDEX idx_products_category_stock ON products (category_id, stock);
CREATE INDEX idx_products_featured ON products (featured);
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_inquiries_status ON inquiries (status);

-- Extend orders with payment tracking, idempotency, and audit timestamp
ALTER TABLE orders
  ADD COLUMN mrp_discount_total DECIMAL(10, 2) NOT NULL DEFAULT 0 AFTER subtotal,
  ADD COLUMN coupon_discount_total DECIMAL(10, 2) NOT NULL DEFAULT 0 AFTER mrp_discount_total,
  ADD COLUMN payment_status VARCHAR(32) NOT NULL DEFAULT 'UNPAID' AFTER status,
  ADD COLUMN payment_method VARCHAR(32) NULL AFTER payment_status,
  ADD COLUMN razorpay_order_id VARCHAR(80) NULL UNIQUE AFTER payment_method,
  ADD COLUMN razorpay_payment_id VARCHAR(80) NULL UNIQUE AFTER razorpay_order_id,
  ADD COLUMN idempotency_key VARCHAR(120) NULL UNIQUE AFTER razorpay_payment_id,
  ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- Extend order_items with MRP snapshot for accurate historical savings
ALTER TABLE order_items
  ADD COLUMN unit_mrp DECIMAL(10, 2) NOT NULL DEFAULT 0 AFTER unit_price;

-- Persistent shopping carts
CREATE TABLE IF NOT EXISTS shopping_carts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cart_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  cart_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_cart_product (cart_id, product_id),
  CONSTRAINT fk_cart_item_cart FOREIGN KEY (cart_id) REFERENCES shopping_carts(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_item_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT chk_cart_item_qty CHECK (quantity > 0)
);

-- Customer saved addresses
CREATE TABLE IF NOT EXISTS customer_addresses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  label VARCHAR(60) NOT NULL DEFAULT 'Home',
  recipient_name VARCHAR(140) NOT NULL,
  contact_number VARCHAR(40),
  address_line1 VARCHAR(220) NOT NULL,
  address_line2 VARCHAR(220),
  town_or_city VARCHAR(100) NOT NULL,
  district VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(16),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_addresses_user (user_id),
  CONSTRAINT fk_address_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Server-backed wishlist
CREATE TABLE IF NOT EXISTS wishlist_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_wishlist_user_product (user_id, product_id),
  CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Track coupon usage timestamp if needed later
ALTER TABLE coupons
  ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER active;
