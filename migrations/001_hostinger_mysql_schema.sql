-- ADDU GLOBAL - Hostinger MySQL 8 Relational Database Schema
-- Import via Hostinger hPanel phpMyAdmin or MySQL CLI before deploying Node.js app.

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `uid` VARCHAR(128) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `display_name` VARCHAR(160) DEFAULT '',
  `role` VARCHAR(40) NOT NULL DEFAULT 'viewer',
  `permissions` JSON NOT NULL,
  `password_hash` VARCHAR(255) DEFAULT '',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_uid` (`uid`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `login_activity` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `email` VARCHAR(190) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'success',
  `ip_address` VARCHAR(64) DEFAULT '',
  `user_agent` VARCHAR(255) DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_login_activity_user` (`user_id`),
  KEY `idx_login_activity_created` (`created_at`),
  CONSTRAINT `fk_login_activity_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(140) NOT NULL,
  `slug` VARCHAR(160) NOT NULL,
  `type` VARCHAR(24) NOT NULL,
  `description` TEXT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `seo_title` VARCHAR(255) DEFAULT '',
  `seo_description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`),
  KEY `idx_categories_type_order` (`type`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(190) NOT NULL,
  `slug` VARCHAR(190) NOT NULL,
  `type` VARCHAR(24) NOT NULL,
  `category_id` INT UNSIGNED NULL,
  `category_name` VARCHAR(140) NOT NULL,
  `short_description` TEXT NOT NULL,
  `description` LONGTEXT NOT NULL,
  `origin_country` VARCHAR(100) NOT NULL DEFAULT 'India',
  `origin_region` VARCHAR(120) NOT NULL DEFAULT 'India',
  `varieties` JSON NOT NULL,
  `packaging_options` JSON NOT NULL,
  `export_destinations` JSON NOT NULL,
  `specifications` JSON NOT NULL,
  `availability_status` VARCHAR(80) NOT NULL DEFAULT 'In Season',
  `available_quantity` VARCHAR(100) NOT NULL DEFAULT '20 MT / Week',
  `unit_of_measurement` VARCHAR(60) NOT NULL DEFAULT 'MT',
  `status` VARCHAR(40) NOT NULL DEFAULT 'Active',
  `show_price` TINYINT(1) NOT NULL DEFAULT 0,
  `price_text` VARCHAR(120) DEFAULT '',
  `primary_image` TEXT NOT NULL,
  `gallery_images` JSON NOT NULL,
  `image_alt` VARCHAR(255) NOT NULL DEFAULT '',
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `seo_title` VARCHAR(255) DEFAULT '',
  `seo_description` TEXT NULL,
  `seo_keywords` TEXT NULL,
  `canonical_url` VARCHAR(255) DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_products_slug` (`slug`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_published_order` (`is_published`, `sort_order`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `buyers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `company_name` VARCHAR(190) NOT NULL,
  `contact_person` VARCHAR(160) NOT NULL,
  `country` VARCHAR(100) NOT NULL,
  `city` VARCHAR(100) DEFAULT '',
  `email` VARCHAR(190) NOT NULL,
  `whatsapp_number` VARCHAR(60) DEFAULT '',
  `website` VARCHAR(255) DEFAULT '',
  `business_type` VARCHAR(80) NOT NULL DEFAULT 'Importer & Wholesaler',
  `interested_products` JSON NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Active',
  `notes` TEXT NULL,
  `follow_up_history` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_buyers_country_status` (`country`, `status`),
  KEY `idx_buyers_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `enquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `enquiry_reference` VARCHAR(64) NOT NULL DEFAULT '',
  `full_name` VARCHAR(160) NOT NULL,
  `company_name` VARCHAR(190) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `whatsapp_number` VARCHAR(60) NOT NULL,
  `country` VARCHAR(100) NOT NULL,
  `product_id` INT UNSIGNED NULL,
  `product_name` VARCHAR(190) NOT NULL,
  `required_quantity` VARCHAR(140) NOT NULL,
  `target_price` VARCHAR(120) DEFAULT '',
  `packaging_preference` VARCHAR(160) NOT NULL,
  `message` TEXT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'New',
  `internal_notes` TEXT NULL,
  `follow_up_date` VARCHAR(40) DEFAULT '',
  `source` VARCHAR(60) NOT NULL DEFAULT 'website',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_enquiries_status_created` (`status`, `created_at`),
  KEY `idx_enquiries_product` (`product_id`),
  CONSTRAINT `fk_enquiries_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `contact_leads` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(160) NOT NULL,
  `company` VARCHAR(190) DEFAULT '',
  `email` VARCHAR(190) NOT NULL,
  `phone` VARCHAR(60) DEFAULT '',
  `country` VARCHAR(100) DEFAULT '',
  `message` TEXT NOT NULL,
  `lead_source` VARCHAR(80) NOT NULL DEFAULT 'website_contact',
  `follow_up_status` VARCHAR(40) NOT NULL DEFAULT 'New',
  `internal_notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_contact_leads_status` (`follow_up_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `export_orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_reference` VARCHAR(64) NOT NULL,
  `buyer_id` INT UNSIGNED NULL,
  `enquiry_id` INT UNSIGNED NULL,
  `buyer_name` VARCHAR(160) NOT NULL,
  `company_name` VARCHAR(190) NOT NULL,
  `products` JSON NOT NULL,
  `quantity` VARCHAR(140) NOT NULL,
  `price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `currency` VARCHAR(16) NOT NULL DEFAULT 'USD',
  `shipping_details` JSON NOT NULL,
  `payment_status` VARCHAR(40) NOT NULL DEFAULT 'Pending',
  `order_status` VARCHAR(40) NOT NULL DEFAULT 'Confirmed',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_export_orders_ref` (`order_reference`),
  KEY `idx_export_orders_buyer` (`buyer_id`),
  KEY `idx_export_orders_enquiry` (`enquiry_id`),
  KEY `idx_export_orders_status` (`order_status`, `payment_status`),
  CONSTRAINT `fk_export_orders_buyer` FOREIGN KEY (`buyer_id`) REFERENCES `buyers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_export_orders_enquiry` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hero_banners` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `eyebrow` VARCHAR(160) NOT NULL DEFAULT 'WELCOME TO ADDU GLOBAL',
  `headline` VARCHAR(255) NOT NULL,
  `supporting_headline` VARCHAR(255) NOT NULL DEFAULT 'FRESH FRUITS & VEGETABLES EXPORT FROM INDIA',
  `description` TEXT NOT NULL,
  `service_label` VARCHAR(160) NOT NULL DEFAULT 'GLOBAL B2B PRODUCE EXPORT',
  `corridor_label` VARCHAR(160) NOT NULL DEFAULT 'India → Dubai, UAE & Worldwide',
  `desktop_image` TEXT NOT NULL,
  `mobile_image` TEXT NULL,
  `image_position` VARCHAR(80) NOT NULL DEFAULT 'center center',
  `overlay_opacity` INT NOT NULL DEFAULT 64,
  `overlay_color` VARCHAR(32) NOT NULL DEFAULT '#0B4654',
  `primary_cta_text` VARCHAR(120) NOT NULL DEFAULT 'EXPLORE OUR PRODUCTS',
  `primary_cta_url` VARCHAR(255) NOT NULL DEFAULT '#catalogue',
  `secondary_cta_text` VARCHAR(120) NOT NULL DEFAULT 'GET EXPORT QUOTE',
  `secondary_cta_url` VARCHAR(255) NOT NULL DEFAULT '#contact-enquiry',
  `whatsapp_number` VARCHAR(60) NOT NULL DEFAULT '+91 97558 48187',
  `status` VARCHAR(32) NOT NULL DEFAULT 'published',
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blogs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL,
  `excerpt` TEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `category` VARCHAR(120) NOT NULL DEFAULT 'Export Insights',
  `cover_image` TEXT NOT NULL,
  `image_alt` VARCHAR(255) NOT NULL DEFAULT '',
  `author_name` VARCHAR(140) NOT NULL DEFAULT 'Addu Global Export Desk',
  `read_time` VARCHAR(60) NOT NULL DEFAULT '4 min read',
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `seo_title` VARCHAR(255) DEFAULT '',
  `seo_description` TEXT NULL,
  `seo_keywords` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blogs_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(190) NOT NULL,
  `category` VARCHAR(120) NOT NULL DEFAULT 'Export Showcase',
  `caption` TEXT NULL,
  `image_url` TEXT NOT NULL,
  `image_alt` VARCHAR(255) NOT NULL DEFAULT '',
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `gallery_images` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(190) NOT NULL,
  `description` TEXT NULL,
  `category` VARCHAR(120) NOT NULL DEFAULT 'Products',
  `file_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(512) NOT NULL,
  `image_url` VARCHAR(512) NOT NULL,
  `alt_text` VARCHAR(255) NOT NULL DEFAULT '',
  `file_size` INT UNSIGNED NOT NULL DEFAULT 0,
  `mime_type` VARCHAR(80) NOT NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `status` VARCHAR(32) NOT NULL DEFAULT 'Draft',
  `uploaded_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gallery_images_status_order` (`status`, `display_order`, `id`),
  KEY `idx_gallery_images_category` (`category`),
  KEY `idx_gallery_images_uploaded_by` (`uploaded_by`),
  CONSTRAINT `fk_gallery_images_user` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `testimonials` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_name` VARCHAR(160) NOT NULL,
  `role` VARCHAR(120) DEFAULT '',
  `company` VARCHAR(190) NOT NULL,
  `country` VARCHAR(100) NOT NULL,
  `quote` TEXT NOT NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `is_published` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `section_key` VARCHAR(80) NOT NULL,
  `data` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_site_settings_key` (`section_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `media_assets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `filename` VARCHAR(255) NOT NULL,
  `url` TEXT NOT NULL,
  `mime_type` VARCHAR(80) NOT NULL,
  `size_bytes` INT NOT NULL,
  `alt_text` VARCHAR(255) DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(190) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_newsletter_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `research_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `prompt` TEXT NOT NULL,
  `summary` LONGTEXT NOT NULL,
  `verified_facts` JSON NOT NULL,
  `ai_suggestions` JSON NOT NULL,
  `extracted_product` JSON NOT NULL,
  `seo_title` VARCHAR(255) NOT NULL DEFAULT '',
  `seo_description` TEXT NULL,
  `keywords` JSON NOT NULL,
  `sources` JSON NOT NULL,
  `created_by_uid` VARCHAR(128) DEFAULT '',
  `converted_product_id` INT UNSIGNED NULL,
  `converted_blog_id` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
