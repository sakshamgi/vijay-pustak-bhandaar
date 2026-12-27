-- MySQL 8+ schema aligned with Vijay Pustak Bhandaar React frontend DTOs

CREATE DATABASE IF NOT EXISTS vijay_pustak_bhandaar
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vijay_pustak_bhandaar;

CREATE TABLE categories (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  subtitle VARCHAR(180),
  description TEXT,
  image_url VARCHAR(255),
  accent_color VARCHAR(16),
  display_order INT DEFAULT 0
);

CREATE TABLE products (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(64) NOT NULL UNIQUE,
  category_id VARCHAR(64) NOT NULL,
  title VARCHAR(220) NOT NULL,
  short_title VARCHAR(120),
  author_or_brand VARCHAR(160),
  mrp DECIMAL(10, 2) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  rating DECIMAL(2, 1) DEFAULT 0.0,
  review_count INT DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  featured BOOLEAN DEFAULT FALSE,
  badge VARCHAR(48),
  visual_type ENUM('photo', 'book') DEFAULT 'book',
  image_url VARCHAR(255),
  cover_theme_json JSON,
  description TEXT,
  specs_json JSON,
  tags_json JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('CUSTOMER', 'ADMIN') DEFAULT 'CUSTOMER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE coupons (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  description VARCHAR(200),
  discount_type ENUM('percent', 'flat') NOT NULL,
  discount_value DECIMAL(10, 2) NOT NULL,
  min_order DECIMAL(10, 2) DEFAULT 0,
  max_discount DECIMAL(10, 2),
  active BOOLEAN DEFAULT TRUE
);

CREATE TABLE orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  user_id BIGINT NULL,
  customer_name VARCHAR(140) NOT NULL,
  customer_contact VARCHAR(180),
  fulfillment ENUM('pickup', 'delivery') NOT NULL DEFAULT 'pickup',
  delivery_address TEXT,
  notes TEXT,
  coupon_code VARCHAR(40),
  mrp_total DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  discount_total DECIMAL(10, 2) NOT NULL DEFAULT 0,
  delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
  grand_total DECIMAL(10, 2) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  sku VARCHAR(64) NOT NULL,
  title VARCHAR(220) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL,
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE inquiries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(40) NOT NULL UNIQUE,
  name VARCHAR(140) NOT NULL,
  contact VARCHAR(180),
  topic VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(32) DEFAULT 'NEW',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
