var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server.ts
import "dotenv/config";
import crypto4 from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import multer from "multer";
import { asc as asc3, desc as desc3, eq as eq3 } from "drizzle-orm";

// src/db/index.ts
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  blogs: () => blogs,
  buyers: () => buyers,
  categories: () => categories,
  categoriesRelations: () => categoriesRelations,
  contactLeads: () => contactLeads,
  enquiries: () => enquiries,
  exportOrders: () => exportOrders,
  galleryImages: () => galleryImages,
  galleryItems: () => galleryItems,
  heroBanners: () => heroBanners,
  loginActivity: () => loginActivity,
  mediaAssets: () => mediaAssets,
  newsletterSubscribers: () => newsletterSubscribers,
  products: () => products,
  productsRelations: () => productsRelations,
  researchLogs: () => researchLogs,
  siteSettings: () => siteSettings,
  testimonials: () => testimonials,
  users: () => users
});
import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  displayName: text("display_name").default(""),
  role: text("role").notNull().default("viewer"),
  // 'super_admin' | 'admin' | 'editor' | 'viewer'
  permissions: jsonb("permissions").$type().notNull().default([]),
  passwordHash: text("password_hash").default(""),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var loginActivity = pgTable("login_activity", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  email: text("email").notNull(),
  status: text("status").notNull().default("success"),
  ipAddress: text("ip_address").default(""),
  userAgent: text("user_agent").default(""),
  createdAt: timestamp("created_at").defaultNow()
});
var categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull(),
  // 'fruit' | 'vegetable'
  description: text("description").default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  seoTitle: text("seo_title").default(""),
  seoDescription: text("seo_description").default(""),
  createdAt: timestamp("created_at").defaultNow()
});
var products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type").notNull(),
  // 'fruit' | 'vegetable'
  categoryId: integer("category_id").references(() => categories.id, {
    onDelete: "set null"
  }),
  categoryName: text("category_name").notNull(),
  shortDescription: text("short_description").notNull(),
  description: text("description").notNull(),
  originCountry: text("origin_country").notNull().default("India"),
  originRegion: text("origin_region").notNull().default("India"),
  varieties: jsonb("varieties").$type().notNull().default([]),
  packagingOptions: jsonb("packaging_options").$type().notNull().default([]),
  exportDestinations: jsonb("export_destinations").$type().notNull().default([]),
  specifications: jsonb("specifications").$type().notNull().default({}),
  availabilityStatus: text("availability_status").notNull().default("In Season"),
  availableQuantity: text("available_quantity").notNull().default("20 MT / Week"),
  unitOfMeasurement: text("unit_of_measurement").notNull().default("MT"),
  status: text("status").notNull().default("Active"),
  showPrice: boolean("show_price").notNull().default(false),
  priceText: text("price_text").default(""),
  primaryImage: text("primary_image").notNull(),
  galleryImages: jsonb("gallery_images").$type().notNull().default([]),
  imageAlt: text("image_alt").notNull().default(""),
  isPublished: boolean("is_published").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  seoTitle: text("seo_title").default(""),
  seoDescription: text("seo_description").default(""),
  seoKeywords: text("seo_keywords").default(""),
  canonicalUrl: text("canonical_url").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var buyers = pgTable("buyers", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactPerson: text("contact_person").notNull(),
  country: text("country").notNull(),
  city: text("city").default(""),
  email: text("email").notNull(),
  whatsappNumber: text("whatsapp_number").default(""),
  website: text("website").default(""),
  businessType: text("business_type").notNull().default("Importer & Wholesaler"),
  interestedProducts: jsonb("interested_products").$type().notNull().default([]),
  status: text("status").notNull().default("Active"),
  // 'Active' | 'Prospect' | 'VIP' | 'Inactive'
  notes: text("notes").default(""),
  followUpHistory: jsonb("follow_up_history").$type().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  enquiryReference: text("enquiry_reference").default(""),
  fullName: text("full_name").notNull(),
  companyName: text("company_name").notNull(),
  email: text("email").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  country: text("country").notNull(),
  productId: integer("product_id"),
  productName: text("product_name").notNull(),
  requiredQuantity: text("required_quantity").notNull(),
  targetPrice: text("target_price").default(""),
  packagingPreference: text("packaging_preference").notNull(),
  message: text("message").default(""),
  status: text("status").notNull().default("New"),
  // 'New' | 'Contacted' | 'Quoted' | 'Negotiation' | 'Converted' | 'Closed'
  internalNotes: text("internal_notes").default(""),
  followUpDate: text("follow_up_date").default(""),
  source: text("source").notNull().default("website"),
  // 'website' | 'product_page' | 'whatsapp_assistant'
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var contactLeads = pgTable("contact_leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  company: text("company").default(""),
  email: text("email").notNull(),
  phone: text("phone").default(""),
  country: text("country").default(""),
  message: text("message").notNull(),
  leadSource: text("lead_source").notNull().default("website_contact"),
  followUpStatus: text("follow_up_status").notNull().default("New"),
  // 'New' | 'Contacted' | 'Qualified' | 'Closed'
  internalNotes: text("internal_notes").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var exportOrders = pgTable("export_orders", {
  id: serial("id").primaryKey(),
  orderReference: text("order_reference").notNull().unique(),
  buyerId: integer("buyer_id").references(() => buyers.id, { onDelete: "set null" }),
  enquiryId: integer("enquiry_id").references(() => enquiries.id, { onDelete: "set null" }),
  buyerName: text("buyer_name").notNull(),
  companyName: text("company_name").notNull(),
  products: jsonb("products").$type().notNull().default([]),
  quantity: text("quantity").notNull(),
  price: integer("price").notNull().default(0),
  // Stored in minor/whole numeric currency units; numeric text also supported cleanly
  currency: text("currency").notNull().default("USD"),
  shippingDetails: jsonb("shipping_details").$type().notNull().default({}),
  paymentStatus: text("payment_status").notNull().default("Pending"),
  // 'Pending' | 'Advance Paid' | 'LC Issued' | 'Paid'
  orderStatus: text("order_status").notNull().default("Confirmed"),
  // 'Confirmed' | 'Packing' | 'Shipped' | 'Delivered' | 'Cancelled'
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  sectionKey: text("section_key").notNull().unique(),
  data: jsonb("data").$type().notNull(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var researchLogs = pgTable("research_logs", {
  id: serial("id").primaryKey(),
  prompt: text("prompt").notNull(),
  summary: text("summary").notNull(),
  verifiedFacts: jsonb("verified_facts").$type().notNull().default([]),
  aiSuggestions: jsonb("ai_suggestions").$type().notNull().default([]),
  extractedProduct: jsonb("extracted_product").$type().notNull().default({}),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  keywords: jsonb("keywords").$type().notNull().default([]),
  sources: jsonb("sources").$type().notNull().default([]),
  createdByUid: text("created_by_uid").default(""),
  convertedProductId: integer("converted_product_id"),
  convertedBlogId: integer("converted_blog_id"),
  createdAt: timestamp("created_at").defaultNow()
});
var mediaAssets = pgTable("media_assets", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  url: text("url").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  altText: text("alt_text").default(""),
  createdAt: timestamp("created_at").defaultNow()
});
var blogs = pgTable("blogs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull().default("Export Insights"),
  coverImage: text("cover_image").notNull(),
  imageAlt: text("image_alt").notNull().default(""),
  authorName: text("author_name").notNull().default("Addu Global Export Desk"),
  readTime: text("read_time").notNull().default("4 min read"),
  isPublished: boolean("is_published").notNull().default(true),
  seoTitle: text("seo_title").default(""),
  seoDescription: text("seo_description").default(""),
  seoKeywords: text("seo_keywords").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var galleryItems = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull().default("Export Showcase"),
  caption: text("caption").notNull().default(""),
  imageUrl: text("image_url").notNull(),
  imageAlt: text("image_alt").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow()
});
var galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("Products"),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  imageUrl: text("image_url").notNull(),
  altText: text("alt_text").notNull().default(""),
  fileSize: integer("file_size").notNull().default(0),
  mimeType: text("mime_type").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  status: text("status").notNull().default("Draft"),
  // 'Published' | 'Draft'
  uploadedBy: integer("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  clientName: text("client_name").notNull(),
  role: text("role").notNull().default(""),
  company: text("company").notNull(),
  country: text("country").notNull(),
  quote: text("quote").notNull(),
  isVerified: boolean("is_verified").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow()
});
var newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow()
});
var heroBanners = pgTable("hero_banners", {
  id: serial("id").primaryKey(),
  eyebrow: text("eyebrow").notNull().default("WELCOME TO ADDU GLOBAL"),
  headline: text("headline").notNull(),
  supportingHeadline: text("supporting_headline").notNull().default("FRESH FRUITS & VEGETABLES EXPORT FROM INDIA"),
  description: text("description").notNull(),
  serviceLabel: text("service_label").notNull().default("GLOBAL B2B PRODUCE EXPORT"),
  corridorLabel: text("corridor_label").notNull().default("India \u2192 Dubai, UAE & Worldwide"),
  desktopImage: text("desktop_image").notNull(),
  mobileImage: text("mobile_image").notNull().default(""),
  imagePosition: text("image_position").notNull().default("center center"),
  overlayOpacity: integer("overlay_opacity").notNull().default(64),
  overlayColor: text("overlay_color").notNull().default("#0B4654"),
  primaryCtaText: text("primary_cta_text").notNull().default("EXPLORE OUR PRODUCTS"),
  primaryCtaUrl: text("primary_cta_url").notNull().default("#catalogue"),
  secondaryCtaText: text("secondary_cta_text").notNull().default("GET EXPORT QUOTE"),
  secondaryCtaUrl: text("secondary_cta_url").notNull().default("#contact-enquiry"),
  whatsappNumber: text("whatsapp_number").notNull().default("+91 97558 48187"),
  status: text("status").notNull().default("published"),
  // 'published' | 'draft'
  isEnabled: boolean("is_enabled").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products)
}));
var productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id]
  })
}));

// src/db/index.ts
var isDatabaseConfigured = Boolean(
  process.env.SQL_HOST && process.env.SQL_DB_NAME && process.env.SQL_USER && process.env.SQL_PASSWORD
);
var createPool = () => {
  if (!isDatabaseConfigured) {
    return null;
  }
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env.SQL_HOST,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      max: 10,
      connectionTimeoutMillis: 15e3
    });
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var db;
try {
  const pool = createPool();
  if (!pool) {
    throw new Error("SQL environment variables not configured");
  }
  db = drizzle(pool, { schema: schema_exports });
} catch {
  console.warn("[AI Studio] Database not connected \u2014 using in-memory store");
  const noOp = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (d) => d?.data ?? {},
    update: async (d) => d?.data ?? {},
    delete: async () => ({})
  };
  db = new Proxy({}, {
    get: (_target, prop) => prop === "query" ? new Proxy({}, { get: () => noOp }) : async () => []
  });
}

// src/db/mysql.ts
import "dotenv/config";
import mysql from "mysql2/promise";
function getMysqlConfig() {
  const host = (process.env.DB_HOST || process.env.MYSQL_HOST || "").trim();
  const port = Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306);
  const database = (process.env.DB_NAME || process.env.MYSQL_DATABASE || "").trim();
  const user = (process.env.DB_USER || process.env.MYSQL_USER || "").trim();
  const password = process.env.DB_PASSWORD ?? process.env.MYSQL_PASSWORD ?? "";
  return { host, port, database, user, password };
}
function isMysqlConfigured() {
  const cfg = getMysqlConfig();
  return Boolean(cfg.host && cfg.database && cfg.user);
}
function isPostgresConfigured() {
  return Boolean(
    process.env.SQL_HOST && process.env.SQL_HOST.trim() !== "" && process.env.SQL_DB_NAME && process.env.SQL_DB_NAME.trim() !== "" && process.env.SQL_USER && process.env.SQL_USER.trim() !== ""
  );
}
function extractDatabaseError(err) {
  let cur = err;
  for (let depth = 0; depth < 4 && cur?.cause; depth++) {
    cur = cur.cause;
  }
  const code = typeof cur?.code === "string" ? cur.code : void 0;
  const message = typeof cur?.sqlMessage === "string" ? cur.sqlMessage : typeof cur?.message === "string" ? cur.message : String(err || "Unknown database error");
  const detail = typeof cur?.detail === "string" ? cur.detail : void 0;
  const hint = typeof cur?.hint === "string" ? cur.hint : void 0;
  return { code, message, detail, hint };
}
var _mysqlProbeResult = null;
var _mysqlProbePromise = null;
function getMysqlPool() {
  const cfg = getMysqlConfig();
  if (!cfg.host || !cfg.database || !cfg.user) {
    throw new Error(
      "MySQL environment variables (DB_HOST, DB_NAME, DB_USER, DB_PASSWORD) are not configured."
    );
  }
  if (!global._mysqlPool) {
    global._mysqlPool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      user: cfg.user,
      password: cfg.password,
      connectTimeout: 5e3,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 6e4,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      timezone: "Z"
    });
  }
  return global._mysqlPool;
}
async function shouldUseMysql() {
  if (!isMysqlConfigured()) return false;
  if (_mysqlProbeResult !== null) return _mysqlProbeResult;
  if (_mysqlProbePromise) return _mysqlProbePromise;
  const cfg = getMysqlConfig();
  _mysqlProbePromise = (async () => {
    try {
      const pool = getMysqlPool();
      await pool.query("SELECT 1 AS ok");
      _mysqlProbeResult = true;
      return true;
    } catch (err) {
      const details = extractDatabaseError(err);
      const isLocalLoopback = cfg.host === "localhost" || cfg.host === "127.0.0.1";
      if (isPostgresConfigured() && isLocalLoopback) {
        console.warn(
          `[DB] MySQL (${cfg.host}:${cfg.port}) unreachable in sandbox (${details.code || details.message}); using PostgreSQL.`
        );
        _mysqlProbeResult = false;
        return false;
      }
      console.error(
        `[DB] MySQL connection check failed for ${cfg.host}:${cfg.port} (${details.code || "ERR"}): ${details.message}`
      );
      return true;
    } finally {
      _mysqlProbePromise = null;
    }
  })();
  return _mysqlProbePromise;
}
async function mysqlQuery(sqlText, params = []) {
  const pool = getMysqlPool();
  const [rows] = await pool.execute(sqlText, params);
  return rows;
}
async function mysqlExecute(sqlText, params = []) {
  const pool = getMysqlPool();
  const [result] = await pool.execute(sqlText, params);
  return result;
}
async function withMysqlTransaction(fn) {
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
async function checkMysqlHealth() {
  const pool = getMysqlPool();
  await pool.query("SELECT 1 AS ok");
  return { ok: true, driver: "mysql" };
}

// src/db/store.ts
import crypto2 from "crypto";
import { asc as asc2, desc as desc2, eq as eq2, ilike, or, sql as sql2 } from "drizzle-orm";

// src/db/queries.ts
import { asc, desc, eq, sql } from "drizzle-orm";

// src/config/company.ts
var COMPANY_CONFIG = {
  companyName: "ADDU GLOBAL",
  tagline: "Freshness Beyond Borders.",
  supportingTagline: "Connecting India's Finest Harvests to Global Markets.",
  officialEmail: "info@adduglobal.com",
  mailtoHref: "mailto:info@adduglobal.com",
  phone: "+91 97558 48187",
  whatsappNumber: "919755848187",
  whatsappDefaultMessage: "Hello Addu Global, I am interested in your export products. Please share more details.",
  locationTitle: "Risali, Chhattisgarh, India",
  addressLine: "Risali, Chhattisgarh, India",
  websiteUrl: "https://adduglobal.com"
};
var LEGACY_EMAIL_PREFIXES = /* @__PURE__ */ new Set(["exports", "whatsapp-lead"]);
function resolveCompanyEmail(configuredEmail) {
  const clean = typeof configuredEmail === "string" ? configuredEmail.trim() : "";
  if (!clean) {
    return COMPANY_CONFIG.officialEmail;
  }
  const [localPart = "", domainPart = ""] = clean.toLowerCase().split("@");
  if (domainPart === "adduglobal.com" && LEGACY_EMAIL_PREFIXES.has(localPart)) {
    return COMPANY_CONFIG.officialEmail;
  }
  return clean;
}

// src/db/seedData.ts
var HERO_BANNER_DESKTOP_IMAGE = "/src/assets/images/addu_hero_export_showcase_1796299843448.jpg";
var HERO_BANNER_MOBILE_IMAGE = "/src/assets/images/addu_hero_mobile_clean_1796299866916.jpg";
var HERO_IMAGE = "/src/assets/images/hero_export_logistics_1796298156856.jpg";
var HERO_PRODUCE_IMAGE = "/src/assets/images/hero_fresh_produce_1796296867169.jpg";
var ABOUT_IMAGE = "/src/assets/images/about_indian_orchard_1796296869093.jpg";
var PACKAGING_IMAGE = "/src/assets/images/packaging_quality_export_1796296868595.jpg";
var MANGO_IMAGE = "/src/assets/images/fruit_alphonso_mango_1796296868409.jpg";
var BLOG_MANGO_IMAGE = "/src/assets/images/blog_mango_dubai_1796298157092.jpg";
var POMEGRANATE_GRAPES_IMAGE = "/src/assets/images/fruit_pomegranate_grapes_1796296868867.jpg";
var VEG_STUDIO_IMAGE = "/src/assets/images/veg_onion_chilli_ginger_1796296871655.jpg";
var GALLERY_VEG_IMAGE = "/src/assets/images/gallery_vegetable_grading_1796298158363.jpg";
var PROCESS_CARGO_IMAGE = "/src/assets/images/process_coldchain_cargo_1796298157239.jpg";
var MISSION_ORCHARD_IMAGE = "/src/assets/images/mission_orchard_harvest_1796298157393.jpg";
var POMEGRANATE_IMAGE = "/src/assets/images/product_bhagwa_pomegranate_1796727634636.jpg";
var GRAPES_IMAGE = "/src/assets/images/product_table_grapes_1796727635291.jpg";
var ONION_IMAGE = "/src/assets/images/product_nashik_onion_1796727633992.jpg";
var CHILLI_IMAGE = "/src/assets/images/product_green_chilli_1796727636467.jpg";
var GINGER_IMAGE = "/src/assets/images/product_fresh_ginger_1796727636212.jpg";
var OKRA_IMAGE = "/src/assets/images/product_green_okra_1796727636319.jpg";
var BANANA_IMAGE = "/src/assets/images/products/indian-cavendish-banana.jpg";
var APPLE_IMAGE = "/src/assets/images/products/indian-apple.jpg";
var ORANGE_IMAGE = "/src/assets/images/products/indian-nagpur-orange.jpg";
var PAPAYA_IMAGE = "/src/assets/images/products/indian-papaya.jpg";
var WATERMELON_IMAGE = "/src/assets/images/products/indian-watermelon.jpg";
var GUAVA_IMAGE = "/src/assets/images/products/indian-guava.jpg";
var PINEAPPLE_IMAGE = "/src/assets/images/products/indian-pineapple.jpg";
var LEMON_IMAGE = "/src/assets/images/products/indian-lemon.jpg";
var SWEET_LIME_IMAGE = "/src/assets/images/products/indian-sweet-lime.jpg";
var POTATO_IMAGE = "/src/assets/images/products/indian-potato-export.jpg";
var TOMATO_IMAGE = "/src/assets/images/products/indian-tomato-export.jpg";
var GARLIC_IMAGE = "/src/assets/images/products/indian-garlic-export.jpg";
var GREEN_PEAS_IMAGE = "/src/assets/images/products/indian-green-peas.jpg";
var CAULIFLOWER_IMAGE = "/src/assets/images/products/indian-cauliflower.jpg";
var CABBAGE_IMAGE = "/src/assets/images/products/indian-cabbage.jpg";
var CARROT_IMAGE = "/src/assets/images/products/indian-carrot.jpg";
var CAPSICUM_IMAGE = "/src/assets/images/products/indian-capsicum.jpg";
var CUCUMBER_IMAGE = "/src/assets/images/products/indian-cucumber.jpg";
var DRUMSTICK_IMAGE = "/src/assets/images/products/indian-drumstick-moringa.jpg";
var DEFAULT_FRUIT_IMAGE = MANGO_IMAGE;
var DEFAULT_VEGETABLE_IMAGE = HERO_PRODUCE_IMAGE;
var LEGACY_SHARED_PRODUCT_IMAGES = /* @__PURE__ */ new Set([
  POMEGRANATE_GRAPES_IMAGE,
  VEG_STUDIO_IMAGE
]);
var SEED_CATEGORIES = [
  // 6 Fruit Categories
  {
    name: "Citrus Fruits",
    slug: "citrus-fruits",
    type: "fruit",
    description: "Naturally bright Indian oranges, lemons, and sweet limes packed for regional and international wholesale.",
    sortOrder: 1,
    seoTitle: "Indian Citrus Fruits Export \u2013 Oranges, Lemons & Sweet Lime | Addu Global",
    seoDescription: "Fresh Indian citrus fruits including Nagpur oranges, Kagzi lemons, and sweet lime supplied for B2B export from India."
  },
  {
    name: "Tropical Fruits",
    slug: "tropical-fruits",
    type: "fruit",
    description: "Signature Indian tropical fruits including Alphonso and Kesar mangoes, Cavendish bananas, papayas, and pineapples.",
    sortOrder: 2,
    seoTitle: "Tropical Fruits Exporter India \u2013 Mango, Banana, Papaya & Pineapple | Addu Global",
    seoDescription: "Wholesale tropical fruits sourced across Indian growing belts for air and sea export to UAE, GCC, and Asia."
  },
  {
    name: "Seasonal Fruits",
    slug: "seasonal-fruits",
    type: "fruit",
    description: "Peak-harvest Indian apples, watermelons, and guavas selected during optimal orchard windows.",
    sortOrder: 3,
    seoTitle: "Seasonal Indian Fruits Export \u2013 Apple, Watermelon & Guava | Addu Global",
    seoDescription: "Peak-season Indian apples, watermelons, and guavas graded and packed for wholesale importers."
  },
  {
    name: "Exotic Fruits",
    slug: "exotic-fruits",
    type: "fruit",
    description: "Distinctive orchard selections curated for specialty wholesalers, hospitality buyers, and international retail.",
    sortOrder: 4,
    seoTitle: "Exotic Indian Fruits Wholesale Export | Addu Global",
    seoDescription: "Specialty Indian fruits carefully sorted and packaged for international B2B food buyers."
  },
  {
    name: "Pomegranates",
    slug: "pomegranates",
    type: "fruit",
    description: "Deep ruby-red Bhagwa and Arakta pomegranates known for rich aril color, natural sweetness, and strong transit resilience.",
    sortOrder: 5,
    seoTitle: "Indian Bhagwa Pomegranate Exporter \u2013 Dubai & Worldwide | Addu Global",
    seoDescription: "Export-grade Indian Bhagwa pomegranates packed in ventilated cartons for Dubai, GCC, Europe, and Southeast Asia."
  },
  {
    name: "Grapes",
    slug: "grapes",
    type: "fruit",
    description: "Crisp green seedless and black table grapes grown in Maharashtra vineyards and packed in cold-chain punnets.",
    sortOrder: 6,
    seoTitle: "Indian Table Grapes Export \u2013 Thompson Seedless & Flame | Addu Global",
    seoDescription: "Fresh Indian green and black seedless grapes packed in 5 kg export cartons and punnets for global wholesalers."
  },
  // 5 Vegetable Categories
  {
    name: "Fresh Vegetables",
    slug: "fresh-vegetables",
    type: "vegetable",
    description: "Everyday wholesale staples including tomatoes, okra, green peas, and cucumbers sourced directly from Indian farms.",
    sortOrder: 1,
    seoTitle: "Fresh Indian Vegetables Exporter \u2013 Wholesale B2B Supply | Addu Global",
    seoDescription: "Direct farm-sourced fresh Indian vegetables graded and packed for Dubai, UAE, and international wholesale markets."
  },
  {
    name: "Root Vegetables",
    slug: "root-vegetables",
    type: "vegetable",
    description: "Export-grade red onions, table potatoes, ginger, garlic, and carrots cured and graded for sea and air freight.",
    sortOrder: 2,
    seoTitle: "Indian Root Vegetables Export \u2013 Nashik Onion, Potato, Ginger & Garlic | Addu Global",
    seoDescription: "Bulk Indian red onions, potatoes, ginger, garlic, and carrots packed in mesh bags and cartons for international buyers."
  },
  {
    name: "Green Vegetables",
    slug: "green-vegetables",
    type: "vegetable",
    description: "Vibrant green chillies, okra, green peas, cabbage, and drumsticks air-freighted for peak freshness.",
    sortOrder: 3,
    seoTitle: "Fresh Green Vegetables from India \u2013 Okra, Green Chilli & Drumstick | Addu Global",
    seoDescription: "Crisp Indian green chillies, okra, drumsticks, and leafy brassicas packed for air cargo delivery to GCC and global markets."
  },
  {
    name: "Seasonal Vegetables",
    slug: "seasonal-vegetables",
    type: "vegetable",
    description: "Cool-season harvests including cauliflower, cabbage, and sweet garden peas curated by seasonal availability.",
    sortOrder: 4,
    seoTitle: "Seasonal Indian Vegetables Wholesale Export | Addu Global",
    seoDescription: "Seasonal Indian cauliflower, cabbage, and green peas prepared for regional and international wholesale buyers."
  },
  {
    name: "Exotic Vegetables",
    slug: "exotic-vegetables",
    type: "vegetable",
    description: "Colored capsicum, salad cucumbers, and specialty culinary produce sorted for supermarkets and hospitality.",
    sortOrder: 5,
    seoTitle: "Exotic Vegetables Exporter India \u2013 Capsicum & Specialty Produce | Addu Global",
    seoDescription: "Export-quality Indian capsicum and culinary vegetables supplied for international retail and foodservice."
  }
];
var SEED_PRODUCTS = [
  // 13 Fruits
  {
    name: "Alphonso Mango",
    slug: "indian-alphonso-mango",
    type: "fruit",
    categorySlug: "tropical-fruits",
    shortDescription: "Aromatic Ratnagiri and Devgad Alphonso mangoes hand-picked at optimal maturity for air-freight export.",
    description: "Sourced from premier orchards across coastal Maharashtra, our Alphonso (Hapus) mangoes are carefully harvested at mature green-to-turning stages, desapped, graded by uniform weight, and packed in cushioned ventilated cartons for international arrival in peak condition.",
    originCountry: "India",
    originRegion: "Ratnagiri & Devgad, Maharashtra, India",
    varieties: ["Ratnagiri Alphonso", "Devgad Hapus"],
    packagingOptions: ["3.5 kg Corrugated Carton (12 pcs)", "5 kg Export Ventilated Box", "Cushioned Foam Sleeve Tray"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Singapore", "Europe"],
    specifications: {
      "HS Code": "08045020",
      "Unit Weight": "220 g \u2013 320 g per fruit",
      "Storage Temperature": "12\xB0C \u2013 13\xB0C",
      "Peak Season": "March \u2013 May",
      "Transit Mode": "Air Freight Recommended",
      "Minimum Order": "As per buyer specification (LCL / Air Pallet)"
    },
    availabilityStatus: "Seasonal Pre-Order",
    primaryImage: MANGO_IMAGE,
    galleryImages: [MANGO_IMAGE, BLOG_MANGO_IMAGE, HERO_IMAGE],
    imageAlt: "Fresh golden Indian Alphonso mangoes prepared for export",
    isFeatured: true,
    sortOrder: 1,
    seoTitle: "Indian Alphonso Mango Exporter to Dubai & GCC | Addu Global",
    seoDescription: "Source export-grade Ratnagiri Alphonso mangoes in 3.5 kg and 5 kg ventilated cartons for Dubai, UAE, and global wholesale markets.",
    seoKeywords: "Indian Alphonso mango export, Hapus mango supplier India, mango exporter Dubai, Addu Global mangoes"
  },
  {
    name: "Kesar Mango",
    slug: "indian-kesar-mango",
    type: "fruit",
    categorySlug: "tropical-fruits",
    shortDescription: "Saffron-hued Gir Kesar mangoes prized for sweet aroma, deep orange pulp, and consistent commercial sizing.",
    description: "Grown in Saurashtra and Marathwada orchard belts, Indian Kesar mangoes offer balanced acidity, intense sweetness, and dependable export transit resilience. Sorted by caliber and pre-cooled prior to airport or sea dispatch.",
    originCountry: "India",
    originRegion: "Gir & Gujarat, India",
    varieties: ["Gir Kesar", "Marathwada Kesar"],
    packagingOptions: ["3 kg / 3.5 kg Corrugated Carton", "5 kg Export Ventilated Box", "Bulk Palletized Crates"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Singapore", "Europe"],
    specifications: {
      "HS Code": "08045020",
      "Unit Weight": "200 g \u2013 300 g per fruit",
      "Storage Temperature": "12\xB0C \u2013 13\xB0C",
      "Peak Season": "April \u2013 June",
      "Transit Mode": "Air Freight & Reefer Sea",
      "Minimum Order": "As per buyer specification"
    },
    availabilityStatus: "Seasonal Pre-Order",
    primaryImage: BLOG_MANGO_IMAGE,
    galleryImages: [BLOG_MANGO_IMAGE, MANGO_IMAGE],
    imageAlt: "Indian Kesar mangoes nestled in cushioned export trays",
    isFeatured: true,
    sortOrder: 2,
    seoTitle: "Indian Kesar Mango Exporter \u2013 Gujarat Wholesale Supply | Addu Global",
    seoDescription: "Export-grade Gir Kesar mangoes packed in cushioned ventilated cartons for Dubai, GCC, UK, and Asian importers.",
    seoKeywords: "Indian Kesar mango export, Gir Kesar supplier India, mango exporter UAE, Addu Global"
  },
  {
    name: "Indian Bhagwa Pomegranate",
    slug: "indian-pomegranate",
    type: "fruit",
    categorySlug: "pomegranates",
    shortDescription: "Vibrant crimson Bhagwa pomegranates prized for deep red arils, soft seeds, and extended cold-chain shelf life.",
    description: "Cultivated in Maharashtra and Gujarat, Bhagwa pomegranates undergo meticulous visual sorting for uniform crimson skin color, zero surface blemishes, and balanced Brix sweetness before being packed in protective tray cartons.",
    originCountry: "India",
    originRegion: "Maharashtra & Gujarat, India",
    varieties: ["Bhagwa", "Super Bhagwa", "Arakta"],
    packagingOptions: ["3.5 kg Corrugated Tray Box", "5 kg Export Carton", "10 kg Bulk Carton"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Singapore", "Malaysia", "Europe"],
    specifications: {
      "HS Code": "08109010",
      "Fruit Size": "200 g \u2013 400 g (8 to 14 pcs per 3.5 kg box)",
      "Storage Temperature": "5\xB0C \u2013 7\xB0C",
      "Availability": "Year-Round (Peak Aug \u2013 Mar)",
      "Transit Mode": "Air Freight & Reefer Sea Container",
      "Brix Level": "14\xB0 \u2013 16\xB0 Brix"
    },
    availabilityStatus: "Year-Round",
    primaryImage: POMEGRANATE_IMAGE,
    galleryImages: [POMEGRANATE_IMAGE, PACKAGING_IMAGE],
    imageAlt: "Fresh ruby-red Indian Bhagwa pomegranate cut open showing crimson arils",
    isFeatured: true,
    sortOrder: 2,
    seoTitle: "Indian Bhagwa Pomegranate Exporter \u2013 UAE & Global Wholesale | Addu Global",
    seoDescription: "Fresh export-quality Indian Bhagwa pomegranates sorted by count and packed in ventilated 3.5 kg and 5 kg cartons.",
    seoKeywords: "Indian pomegranate export, Bhagwa pomegranate supplier, pomegranate exporter Dubai, Addu Global"
  },
  {
    name: "Indian Table Grapes",
    slug: "indian-grapes",
    type: "fruit",
    categorySlug: "grapes",
    shortDescription: "Crisp, sweet seedless Thompson and Sonaka green grapes alongside rich black Sharad grapes.",
    description: "Harvested from Nashik and Sangli vineyards, our table grapes feature firm berry attachment, natural bloom, and consistent sugar-acid balance. Packed in breathable pouch bags or clamshell punnets inside pre-cooled cartons.",
    originCountry: "India",
    originRegion: "Nashik & Sangli, Maharashtra, India",
    varieties: ["Thompson Seedless", "Sonaka", "Sharad Seedless (Black)", "Flame Seedless"],
    packagingOptions: ["4.5 kg / 5 kg Carton (10 \xD7 500 g Punnets)", "5 kg Pouch Bag Carton", "8.2 kg Bulk Carton"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Singapore", "Malaysia", "Europe"],
    specifications: {
      "HS Code": "08061000",
      "Berry Diameter": "16 mm \u2013 20+ mm",
      "Storage Temperature": "0\xB0C \u2013 1\xB0C",
      "Peak Season": "January \u2013 April",
      "Transit Mode": "Reefer Sea Container & Air Freight",
      "Packaging Note": "SO2 pad lined for extended transit"
    },
    availabilityStatus: "In Season",
    primaryImage: GRAPES_IMAGE,
    galleryImages: [GRAPES_IMAGE, HERO_IMAGE],
    imageAlt: "Fresh green Thompson seedless Indian table grapes on wooden table",
    isFeatured: true,
    sortOrder: 3,
    seoTitle: "Indian Thompson Seedless Grapes Exporter | Addu Global",
    seoDescription: "Export-grade Indian green and black seedless grapes packed in punnets and pouch cartons for UAE, GCC, Europe, and Asia.",
    seoKeywords: "Indian grapes export, Thompson seedless grapes India, Nashik grape exporter, Addu Global"
  },
  {
    name: "Cavendish Green Banana",
    slug: "indian-cavendish-banana",
    type: "fruit",
    categorySlug: "tropical-fruits",
    shortDescription: "Export-grade G9 Cavendish bananas harvested green with clean fingers and protective foam cushioning.",
    description: "Sourced from high-yield plantations in Maharashtra, Gujarat, and Andhra Pradesh, our Grand Naine (G9) Cavendish bananas are washed, de-handed, treated cleanly at packhouses, and vacuum-poly-lined for controlled ripening upon destination arrival.",
    originCountry: "India",
    originRegion: "Maharashtra, Gujarat & South India",
    varieties: ["Grand Naine (G9 Cavendish)", "Yelakki (Baby Banana)"],
    packagingOptions: ["13 kg Corrugated Export Carton (4\u20136 Hands)", "7 kg Half Carton"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain"],
    specifications: {
      "HS Code": "08039010",
      "Finger Length": "18 cm \u2013 22+ cm",
      "Storage Temperature": "13\xB0C \u2013 14\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Reefer Container (40ft HC)",
      "Calibration": "39 \u2013 46 grade"
    },
    availabilityStatus: "Year-Round",
    primaryImage: BANANA_IMAGE,
    galleryImages: [BANANA_IMAGE],
    imageAlt: "Fresh Indian G9 Cavendish export bananas",
    isFeatured: true,
    sortOrder: 4,
    seoTitle: "Indian Cavendish Banana Exporter \u2013 G9 Wholesale | Addu Global",
    seoDescription: "Year-round Indian G9 Cavendish green bananas packed in 13 kg export cartons for GCC and Middle East importers.",
    seoKeywords: "Indian banana export, G9 Cavendish banana supplier, banana exporter Dubai, Addu Global"
  },
  {
    name: "Fresh Indian Apple",
    slug: "indian-apple",
    type: "fruit",
    categorySlug: "seasonal-fruits",
    shortDescription: "Crisp mountain-grown Indian apples graded for firmness, natural color, and wholesale market readiness.",
    description: "Sourced from Himalayan orchard belts in Himachal Pradesh and Jammu & Kashmir during prime harvest windows, our apples are sorted by diameter and packed in multi-layer moulded pulp tray cartons.",
    originCountry: "India",
    originRegion: "Himachal Pradesh & Jammu & Kashmir, India",
    varieties: ["Royal Delicious", "Red Delicious", "Golden Delicious"],
    packagingOptions: ["10 kg Moulded Tray Carton", "18 kg / 20 kg Master Carton"],
    exportDestinations: ["Dubai, UAE", "Oman", "Qatar", "Singapore", "Malaysia"],
    specifications: {
      "HS Code": "08081000",
      "Storage Temperature": "0\xB0C \u2013 2\xB0C",
      "Peak Season": "August \u2013 November",
      "Grading": "Extra Fancy / Fancy",
      "Transit Mode": "Reefer Container & Air Freight"
    },
    availabilityStatus: "Seasonal Pre-Order",
    primaryImage: APPLE_IMAGE,
    galleryImages: [APPLE_IMAGE],
    imageAlt: "Fresh red Indian apples from mountain orchards",
    isFeatured: false,
    sortOrder: 5,
    seoTitle: "Fresh Indian Apple Wholesale Export | Addu Global",
    seoDescription: "Crisp mountain-grown Indian apples graded in tray cartons for regional and international wholesale distribution.",
    seoKeywords: "Indian apple export, Himalayan apple wholesale, Addu Global fruits"
  },
  {
    name: "Nagpur Mandarin Orange",
    slug: "indian-nagpur-orange",
    type: "fruit",
    categorySlug: "citrus-fruits",
    shortDescription: "Juicy, thin-skinned Nagpur mandarins with vibrant citrus aroma and sweet-tart flavor.",
    description: "Harvested from central India\u2019s famed citrus belt in Nagpur and surrounding regions, these mandarins are carefully waxed/cleaned upon buyer request and packed in ventilated boxes to preserve juice content.",
    originCountry: "India",
    originRegion: "Nagpur & Central India",
    varieties: ["Nagpur Mandarin", "Kinnow"],
    packagingOptions: ["10 kg Ventilated Export Carton", "15 kg Bulk Box"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Bahrain", "Singapore"],
    specifications: {
      "HS Code": "08052100",
      "Storage Temperature": "4\xB0C \u2013 6\xB0C",
      "Peak Season": "November \u2013 March",
      "Diameter": "55 mm \u2013 75 mm",
      "Transit Mode": "Reefer Sea & Air Freight"
    },
    availabilityStatus: "In Season",
    primaryImage: ORANGE_IMAGE,
    galleryImages: [ORANGE_IMAGE],
    imageAlt: "Fresh Nagpur mandarin oranges from central India",
    isFeatured: false,
    sortOrder: 6,
    seoTitle: "Nagpur Orange & Kinnow Exporter from India | Addu Global",
    seoDescription: "Fresh Indian Nagpur mandarins and Kinnow citrus packed for wholesale export to GCC and Asian buyers.",
    seoKeywords: "Nagpur orange export, Indian mandarin wholesale, Kinnow exporter India"
  },
  {
    name: "Red Lady Papaya",
    slug: "indian-papaya",
    type: "fruit",
    categorySlug: "tropical-fruits",
    shortDescription: "Sweet, thick-fleshed Red Lady papayas harvested at green-break stage for firm international transit.",
    description: "Grown in warm Indian agricultural zones, our Red Lady papayas offer rich salmon-red flesh, high sweetness, and uniform oval sizing. Individually foam-sleeved to protect skin integrity during transit.",
    originCountry: "India",
    originRegion: "Maharashtra, Karnataka & Chhattisgarh, India",
    varieties: ["Taiwan Red Lady 786", "Green Raw Papaya"],
    packagingOptions: ["5 kg Carton with Foam Netting", "10 kg Ventilated Export Box"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Kuwait", "Bahrain", "Singapore"],
    specifications: {
      "HS Code": "08072000",
      "Unit Weight": "900 g \u2013 1.5 kg",
      "Storage Temperature": "10\xB0C \u2013 12\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: PAPAYA_IMAGE,
    galleryImages: [PAPAYA_IMAGE],
    imageAlt: "Fresh Indian Red Lady papaya fruit",
    isFeatured: false,
    sortOrder: 7,
    seoTitle: "Indian Red Lady Papaya Exporter | Addu Global",
    seoDescription: "Foam-sleeved Indian Red Lady papayas harvested at export maturity for air freight to Dubai and GCC wholesalers.",
    seoKeywords: "Indian papaya export, Red Lady 786 papaya supplier, papaya exporter UAE"
  },
  {
    name: "Fresh Striped Watermelon",
    slug: "indian-watermelon",
    type: "fruit",
    categorySlug: "seasonal-fruits",
    shortDescription: "Crisp, high-brix striped and dark-green watermelons suited for wholesale supermarkets and hospitality.",
    description: "Selected for firm rind strength and deep crimson flesh, our export watermelons are palletized or packed in heavy-duty jumbo bins and ventilated cartons for regional Gulf sea freight.",
    originCountry: "India",
    originRegion: "Maharashtra, Andhra Pradesh & Chhattisgarh, India",
    varieties: ["Kiran (Dark Green)", "Namdhari Striped", "Sugar Baby"],
    packagingOptions: ["20 kg Heavy-Duty Carton", "Bulk Bins / Palletized Crates"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain"],
    specifications: {
      "HS Code": "08071100",
      "Unit Weight": "3 kg \u2013 7 kg",
      "Storage Temperature": "10\xB0C \u2013 13\xB0C",
      "Peak Season": "January \u2013 June",
      "Transit Mode": "Reefer Sea Container"
    },
    availabilityStatus: "In Season",
    primaryImage: WATERMELON_IMAGE,
    galleryImages: [WATERMELON_IMAGE],
    imageAlt: "Fresh Indian striped and dark green export watermelon",
    isFeatured: false,
    sortOrder: 8,
    seoTitle: "Indian Watermelon Wholesale Exporter | Addu Global",
    seoDescription: "Crisp high-brix Indian watermelons graded and packed for GCC and regional sea-freight buyers.",
    seoKeywords: "Indian watermelon export, Kiran watermelon supplier Dubai, Addu Global"
  },
  {
    name: "Allahabad & Pink Guava",
    slug: "indian-guava",
    type: "fruit",
    categorySlug: "exotic-fruits",
    shortDescription: "Fragrant white and pink-fleshed Indian guavas hand-harvested with protective calyx intact.",
    description: "Sourced from central and northern Indian orchards, our guavas are hand-picked firm-ripe, wrapped individually in protective cushioning sleeves, and dispatched via rapid air cargo.",
    originCountry: "India",
    originRegion: "Chhattisgarh, Madhya Pradesh & Maharashtra, India",
    varieties: ["Allahabad Safeda (White)", "Lalit / Taiwan Pink", "Lucknow 49"],
    packagingOptions: ["3 kg / 5 kg Foam-Netted Carton"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Kuwait", "Singapore"],
    specifications: {
      "HS Code": "08045010",
      "Unit Weight": "180 g \u2013 300 g",
      "Storage Temperature": "8\xB0C \u2013 10\xB0C",
      "Peak Season": "August \u2013 March",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "In Season",
    primaryImage: GUAVA_IMAGE,
    galleryImages: [GUAVA_IMAGE],
    imageAlt: "Fresh Indian white and pink guava fruits",
    isFeatured: false,
    sortOrder: 9,
    seoTitle: "Indian Guava Exporter \u2013 White & Pink Guava | Addu Global",
    seoDescription: "Fresh fragrant Indian guavas packed with protective foam sleeves for air-freight export to UAE and GCC.",
    seoKeywords: "Indian guava export, Taiwan pink guava India, guava supplier Dubai"
  },
  {
    name: "Queen & MD2 Pineapple",
    slug: "indian-pineapple",
    type: "fruit",
    categorySlug: "exotic-fruits",
    shortDescription: "Golden, aromatic Indian pineapples with bright crowns and balanced tropical sweetness.",
    description: "Harvested from Kerala and Northeast India\u2019s pineapple belts, fruits are selected with intact green crowns, uniform eye maturity, and packed upright in heavy-duty ventilated cartons.",
    originCountry: "India",
    originRegion: "Kerala & Northeast India",
    varieties: ["Mauritius / Queen", "Kew", "MD2"],
    packagingOptions: ["10 kg / 12 kg Upright Export Carton (6\u20138 pcs)"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Saudi Arabia", "Bahrain"],
    specifications: {
      "HS Code": "08043000",
      "Unit Weight": "1.2 kg \u2013 1.8 kg",
      "Storage Temperature": "8\xB0C \u2013 10\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight & Reefer Container"
    },
    availabilityStatus: "Year-Round",
    primaryImage: PINEAPPLE_IMAGE,
    galleryImages: [PINEAPPLE_IMAGE],
    imageAlt: "Fresh golden Indian pineapples with green crown",
    isFeatured: false,
    sortOrder: 10,
    seoTitle: "Indian Pineapple Exporter \u2013 Queen & Mauritius | Addu Global",
    seoDescription: "Fresh golden Indian pineapples with intact crowns packed upright for GCC and Middle East wholesale buyers.",
    seoKeywords: "Indian pineapple export, Kerala Mauritius pineapple supplier, pineapple exporter Dubai"
  },
  {
    name: "Indian Kagzi Lemon",
    slug: "indian-lemon",
    type: "fruit",
    categorySlug: "citrus-fruits",
    shortDescription: "Thin-skinned, high-juice Kagzi yellow and green limes ideal for foodservice and retail.",
    description: "Graded for smooth rind, high juice yield, and intense citrus zest, our Indian Kagzi lemons are sorted by size and packed in breathable mesh bags or ventilated cartons.",
    originCountry: "India",
    originRegion: "Maharashtra, Andhra Pradesh & Gujarat, India",
    varieties: ["Kagzi Lime (Yellow)", "Green Seedless Lime"],
    packagingOptions: ["5 kg / 10 kg Corrugated Carton", "10 kg Leno Mesh Bag"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Singapore"],
    specifications: {
      "HS Code": "08055000",
      "Diameter": "38 mm \u2013 50 mm",
      "Storage Temperature": "8\xB0C \u2013 10\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air & Sea Reefer"
    },
    availabilityStatus: "Year-Round",
    primaryImage: LEMON_IMAGE,
    galleryImages: [LEMON_IMAGE],
    imageAlt: "Fresh Indian Kagzi lemons",
    isFeatured: false,
    sortOrder: 11,
    seoTitle: "Indian Kagzi Lemon Exporter | Addu Global",
    seoDescription: "High-juice Indian Kagzi lemons graded and packed in cartons and mesh bags for international foodservice and retail.",
    seoKeywords: "Indian lemon export, Kagzi lime supplier India, lemon exporter UAE"
  },
  {
    name: "Indian Sweet Lime (Mosambi)",
    slug: "indian-sweet-lime",
    type: "fruit",
    categorySlug: "citrus-fruits",
    shortDescription: "Mildly sweet, refreshing Mosambi citrus fruits popular across Middle East juice bars and markets.",
    description: "Sourced from Maharashtra and Telangana orchards, Mosambi sweet limes are washed, graded for uniform caliber, and packed cleanly for bulk wholesale distribution.",
    originCountry: "India",
    originRegion: "Maharashtra & Telangana, India",
    varieties: ["Mosambi (Nucellar)", "Sathgudi"],
    packagingOptions: ["10 kg / 15 kg Ventilated Carton", "10 kg Mesh Bag"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain"],
    specifications: {
      "HS Code": "08059000",
      "Diameter": "60 mm \u2013 75 mm",
      "Storage Temperature": "6\xB0C \u2013 8\xB0C",
      "Availability": "Year-Round (Peak Aug \u2013 Mar)",
      "Transit Mode": "Reefer Sea & Air Freight"
    },
    availabilityStatus: "In Season",
    primaryImage: SWEET_LIME_IMAGE,
    galleryImages: [SWEET_LIME_IMAGE],
    imageAlt: "Fresh Indian Mosambi sweet limes",
    isFeatured: false,
    sortOrder: 12,
    seoTitle: "Indian Sweet Lime Mosambi Exporter | Addu Global",
    seoDescription: "Juicy Indian Mosambi sweet limes packed for GCC wholesale markets and juice distributors.",
    seoKeywords: "Mosambi export India, Indian sweet lime supplier, sweet lime exporter Dubai"
  },
  // 14 Vegetables
  {
    name: "Indian Nashik Red Onion",
    slug: "fresh-onion-export",
    type: "vegetable",
    categorySlug: "root-vegetables",
    shortDescription: "Cured, firm Nashik red and pink onions graded by diameter for sea and air freight worldwide.",
    description: "Sourced directly from Lasalgaon and Nashik belts, our export onions undergo proper field curing, dry outer-skin retention, and precision size grading (35mm\u201365mm+) to withstand long-haul maritime transit without sprouting.",
    originCountry: "India",
    originRegion: "Nashik, Maharashtra & Madhya Pradesh, India",
    varieties: ["Nashik Red Onion", "Garwa Pink Onion", "White Onion"],
    packagingOptions: ["5 kg / 10 kg / 20 kg / 25 kg Leno Mesh Bag", "Jute Bags (Custom Print)"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Singapore", "Malaysia"],
    specifications: {
      "HS Code": "07031010",
      "Sizes Available": "35\u201345 mm, 45\u201355 mm, 55+ mm",
      "Storage Temperature": "Ambient Ventilated / 4\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "20ft / 40ft Container & Air Freight",
      "Curing": "Well-cured, dry neck, tight skin"
    },
    availabilityStatus: "Year-Round",
    primaryImage: ONION_IMAGE,
    galleryImages: [ONION_IMAGE, GALLERY_VEG_IMAGE],
    imageAlt: "Fresh cured Indian Nashik red onions for wholesale export",
    isFeatured: true,
    sortOrder: 1,
    seoTitle: "Indian Nashik Red Onion Exporter \u2013 5kg to 25kg Mesh Bags | Addu Global",
    seoDescription: "Export-grade Indian Nashik red onions sized 35mm to 65mm+ in leno mesh bags for Dubai, UAE, Malaysia, Singapore, and GCC.",
    seoKeywords: "Indian onion export, Nashik red onion supplier, onion exporter Dubai, Addu Global onions"
  },
  {
    name: "Fresh Table & Processing Potato",
    slug: "indian-potato-export",
    type: "vegetable",
    categorySlug: "root-vegetables",
    shortDescription: "Clean, soil-brushed Indian table potatoes graded for consistent size and firm skin quality.",
    description: "Procured from Agra, Gujarat, and Indore growing regions, our export potatoes are sorted to remove bruised or green tubers and packed in breathable mesh or jute sacks.",
    originCountry: "India",
    originRegion: "Uttar Pradesh, Gujarat & Madhya Pradesh, India",
    varieties: ["Jyoti", "Chandramukhi", "Kufri Pukhraj", "Lady Rosetta (Processing)"],
    packagingOptions: ["10 kg / 20 kg / 25 kg Leno Mesh Bag", "50 kg Jute Sack"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Malaysia"],
    specifications: {
      "HS Code": "07019000",
      "Size": "45 mm \u2013 75 mm",
      "Storage Temperature": "7\xB0C \u2013 10\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Reefer Sea Container"
    },
    availabilityStatus: "Year-Round",
    primaryImage: POTATO_IMAGE,
    galleryImages: [POTATO_IMAGE],
    imageAlt: "Fresh Indian table potatoes graded for export",
    isFeatured: false,
    sortOrder: 2,
    seoTitle: "Indian Potato Wholesale Exporter | Addu Global",
    seoDescription: "Clean graded Indian table potatoes in mesh and jute bags for GCC and Asian wholesale buyers.",
    seoKeywords: "Indian potato export, Jyoti potato supplier, potato exporter Dubai"
  },
  {
    name: "Fresh Indian Tomato",
    slug: "indian-tomato-export",
    type: "vegetable",
    categorySlug: "fresh-vegetables",
    shortDescription: "Firm, glossy hybrid tomatoes harvested at breaker-to-pink maturity for clean arrival.",
    description: "Sourced from Karnataka, Maharashtra, and Chhattisgarh farm clusters, our tomatoes are graded for thick flesh and uniform size, packed in ventilated corrugated boxes.",
    originCountry: "India",
    originRegion: "Chhattisgarh, Maharashtra & Karnataka, India",
    varieties: ["Round Hybrid", "Roma / Plum Tomato"],
    packagingOptions: ["5 kg / 7 kg / 10 kg Ventilated Carton", "Plastic Crate (Regional)"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Bahrain", "Kuwait"],
    specifications: {
      "HS Code": "07020000",
      "Storage Temperature": "10\xB0C \u2013 12\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight & Regional Reefer"
    },
    availabilityStatus: "Year-Round",
    primaryImage: TOMATO_IMAGE,
    galleryImages: [TOMATO_IMAGE],
    imageAlt: "Fresh crimson Indian tomatoes",
    isFeatured: false,
    sortOrder: 3,
    seoTitle: "Fresh Indian Tomato Wholesale Exporter | Addu Global",
    seoDescription: "Firm export-grade Indian round and Roma tomatoes packed in ventilated cartons for Middle East markets.",
    seoKeywords: "Indian tomato export, fresh tomato supplier UAE, Addu Global"
  },
  {
    name: "Indian G4 Green Chilli",
    slug: "indian-green-chilli",
    type: "vegetable",
    categorySlug: "green-vegetables",
    shortDescription: "Crisp, glossy dark-green G4 chillies with high pungency and intact stems for air-cargo export.",
    description: "Our signature G4 and Teja green chillies are hand-harvested with intact green pedicels, pre-cooled promptly after picking, and packed in moisture-controlled ventilated boxes to retain crunch and vibrant color.",
    originCountry: "India",
    originRegion: "Maharashtra, Gujarat & Andhra Pradesh, India",
    varieties: ["G4 Green Chilli", "Teja (S17)", "Byadgi / Bullet"],
    packagingOptions: ["3.5 kg / 4 kg / 5 kg Ventilated Carton", "10 kg Export Box"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Singapore", "Europe"],
    specifications: {
      "HS Code": "07096010",
      "Pod Length": "7 cm \u2013 10 cm (G4)",
      "Storage Temperature": "7\xB0C \u2013 9\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: CHILLI_IMAGE,
    galleryImages: [CHILLI_IMAGE, PACKAGING_IMAGE],
    imageAlt: "Fresh glossy Indian G4 green chillies",
    isFeatured: true,
    sortOrder: 4,
    seoTitle: "Indian G4 Green Chilli Air-Freight Exporter | Addu Global",
    seoDescription: "Fresh dark-green Indian G4 chillies pre-cooled and packed in 4 kg and 5 kg cartons for Dubai, GCC, UK, and Singapore.",
    seoKeywords: "G4 green chilli export, Indian green chilli supplier Dubai, Addu Global chillies"
  },
  {
    name: "Fresh Indian Ginger",
    slug: "indian-ginger-export",
    type: "vegetable",
    categorySlug: "root-vegetables",
    shortDescription: "Plump, aromatic washed and unwashed Indian ginger rhizomes rich in natural essential oils.",
    description: "Harvested from high-aroma regions in Karnataka, Maharashtra, and Northeast India, our fresh ginger is cleaned, trimmed, and air-dried cleanly before packing in ventilated cartons or mesh sacks.",
    originCountry: "India",
    originRegion: "Karnataka, Maharashtra & Northeast India",
    varieties: ["Nadia", "Maran", "Washed Mature Ginger"],
    packagingOptions: ["5 kg / 10 kg Ventilated Carton", "10 kg / 20 kg Mesh Bag"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Singapore", "Malaysia", "Europe"],
    specifications: {
      "HS Code": "09101110",
      "Storage Temperature": "12\xB0C \u2013 13\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight & Reefer Container"
    },
    availabilityStatus: "Year-Round",
    primaryImage: GINGER_IMAGE,
    galleryImages: [GINGER_IMAGE, GALLERY_VEG_IMAGE],
    imageAlt: "Fresh aromatic Indian ginger rhizomes",
    isFeatured: true,
    sortOrder: 5,
    seoTitle: "Fresh Indian Ginger Exporter \u2013 Wholesale Supply | Addu Global",
    seoDescription: "Aromatic washed Indian fresh ginger rhizomes packed in cartons and mesh bags for international wholesale markets.",
    seoKeywords: "Indian fresh ginger export, washed ginger supplier Dubai, Addu Global"
  },
  {
    name: "Indian White & Pink Garlic",
    slug: "indian-garlic-export",
    type: "vegetable",
    categorySlug: "root-vegetables",
    shortDescription: "Firm, cured Indian garlic bulbs with tight papery skin and strong pungent aroma.",
    description: "Sourced from Madhya Pradesh and Rajasthan, our garlic bulbs are sorted by diameter (25mm\u201350mm+), dried thoroughly, and packed in breathable mesh bags.",
    originCountry: "India",
    originRegion: "Madhya Pradesh & Rajasthan, India",
    varieties: ["Desi White Garlic", "Ooty / G282 Bold Garlic"],
    packagingOptions: ["5 kg / 10 kg / 20 kg Mesh Bag", "10 kg Carton"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Malaysia"],
    specifications: {
      "HS Code": "07032000",
      "Bulb Size": "30 mm \u2013 50 mm",
      "Storage Temperature": "0\xB0C \u2013 2\xB0C / Dry Ventilated",
      "Availability": "Year-Round",
      "Transit Mode": "Sea Container & Air Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: GARLIC_IMAGE,
    galleryImages: [GARLIC_IMAGE],
    imageAlt: "Fresh cured Indian garlic bulbs",
    isFeatured: false,
    sortOrder: 6,
    seoTitle: "Indian Garlic Wholesale Exporter | Addu Global",
    seoDescription: "Firm, dry-cured Indian garlic bulbs graded by size in mesh bags and cartons for global importers.",
    seoKeywords: "Indian garlic export, fresh garlic supplier India, garlic exporter UAE"
  },
  {
    name: "Tender Green Okra (Bhindi)",
    slug: "indian-okra-export",
    type: "vegetable",
    categorySlug: "green-vegetables",
    shortDescription: "Young, tender 5-ridge green okra pods snapped crisp and pre-cooled for rapid air cargo.",
    description: "Hand-picked daily for crisp tenderness (no woody pods), our green okra is graded strictly to 6\u201310 cm lengths and packed in breathable slotted cartons for overnight air delivery to Gulf hubs.",
    originCountry: "India",
    originRegion: "Gujarat, Maharashtra & Chhattisgarh, India",
    varieties: ["5-Ridge Hybrid Green Okra"],
    packagingOptions: ["3.5 kg / 4 kg / 5 kg Slotted Air Carton"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Bahrain", "Europe"],
    specifications: {
      "HS Code": "07099990",
      "Pod Length": "6 cm \u2013 10 cm",
      "Storage Temperature": "7\xB0C \u2013 10\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: OKRA_IMAGE,
    galleryImages: [OKRA_IMAGE, GALLERY_VEG_IMAGE],
    imageAlt: "Fresh tender Indian green okra pods",
    isFeatured: true,
    sortOrder: 7,
    seoTitle: "Indian Fresh Okra (Bhindi) Air-Freight Exporter | Addu Global",
    seoDescription: "Tender 6-10cm green Indian okra sorted daily and packed in ventilated boxes for Dubai, GCC, and Europe.",
    seoKeywords: "Indian okra export, fresh bhindi supplier Dubai, okra exporter India"
  },
  {
    name: "Fresh Green Peas",
    slug: "indian-green-peas",
    type: "vegetable",
    categorySlug: "seasonal-vegetables",
    shortDescription: "Sweet, plump winter-season green pea pods harvested cool and dispatched fresh.",
    description: "Harvested during India\u2019s cool winter months across central and northern belts, our green peas are carefully culled for full pods and vibrant green color.",
    originCountry: "India",
    originRegion: "Madhya Pradesh, Chhattisgarh & Uttar Pradesh, India",
    varieties: ["Arkel", "Azad P-1", "Sweet Garden Pea"],
    packagingOptions: ["5 kg / 10 kg Breathable Carton", "10 kg Mesh Bag"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Kuwait"],
    specifications: {
      "HS Code": "07081000",
      "Storage Temperature": "0\xB0C \u2013 2\xB0C",
      "Peak Season": "November \u2013 March",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "Seasonal Pre-Order",
    primaryImage: GREEN_PEAS_IMAGE,
    galleryImages: [GREEN_PEAS_IMAGE],
    imageAlt: "Fresh sweet Indian green peas in pods",
    isFeatured: false,
    sortOrder: 8,
    seoTitle: "Fresh Indian Green Peas Exporter | Addu Global",
    seoDescription: "Seasonal sweet Indian green pea pods pre-cooled and packed for wholesale air cargo to GCC markets.",
    seoKeywords: "Indian green peas export, fresh peas supplier Dubai, Addu Global"
  },
  {
    name: "Fresh Snow-White Cauliflower",
    slug: "indian-cauliflower",
    type: "vegetable",
    categorySlug: "seasonal-vegetables",
    shortDescription: "Compact, bright-white cauliflower curds trimmed with protective outer jacket leaves.",
    description: "Selected for tight, dense curds free of discoloration, trimmed neatly with protective wrapper leaves and packed in cushioned cartons.",
    originCountry: "India",
    originRegion: "Chhattisgarh, Maharashtra & North India",
    varieties: ["Snowball", "Pusa Hybrid"],
    packagingOptions: ["8 kg / 10 kg Ventilated Carton"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Bahrain"],
    specifications: {
      "HS Code": "07041000",
      "Curd Weight": "500 g \u2013 900 g",
      "Storage Temperature": "0\xB0C \u2013 2\xB0C",
      "Peak Season": "October \u2013 March",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "In Season",
    primaryImage: CAULIFLOWER_IMAGE,
    galleryImages: [CAULIFLOWER_IMAGE],
    imageAlt: "Fresh compact white Indian cauliflower heads",
    isFeatured: false,
    sortOrder: 9,
    seoTitle: "Fresh Indian Cauliflower Exporter | Addu Global",
    seoDescription: "Compact snow-white Indian cauliflower curds trimmed and packed for regional air freight.",
    seoKeywords: "Indian cauliflower export, fresh gobi supplier Dubai, Addu Global"
  },
  {
    name: "Fresh Green Cabbage",
    slug: "indian-cabbage",
    type: "vegetable",
    categorySlug: "seasonal-vegetables",
    shortDescription: "Dense, crisp green cabbage heads graded by uniform weight for wholesale distribution.",
    description: "Firm, tightly wrapped heads of green cabbage trimmed of loose outer leaves and packed in ventilated mesh bags or corrugated boxes.",
    originCountry: "India",
    originRegion: "Chhattisgarh, Maharashtra & Karnataka, India",
    varieties: ["Green Express", "Saint Hybrid"],
    packagingOptions: ["10 kg / 15 kg Mesh Bag", "12 kg Master Carton"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait"],
    specifications: {
      "HS Code": "07049000",
      "Head Weight": "800 g \u2013 1.5 kg",
      "Storage Temperature": "0\xB0C \u2013 2\xB0C",
      "Availability": "Year-Round (Peak Oct \u2013 Apr)",
      "Transit Mode": "Reefer Sea & Air Freight"
    },
    availabilityStatus: "In Season",
    primaryImage: CABBAGE_IMAGE,
    galleryImages: [CABBAGE_IMAGE],
    imageAlt: "Fresh crisp Indian green cabbage",
    isFeatured: false,
    sortOrder: 10,
    seoTitle: "Fresh Indian Green Cabbage Exporter | Addu Global",
    seoDescription: "Dense, firm Indian green cabbage heads packed in mesh bags and cartons for GCC buyers.",
    seoKeywords: "Indian cabbage export, fresh green cabbage supplier UAE, Addu Global"
  },
  {
    name: "Fresh Orange & Red Carrot",
    slug: "indian-carrot",
    type: "vegetable",
    categorySlug: "root-vegetables",
    shortDescription: "Crisp, hydro-cooled orange Nantese carrots and seasonal winter red carrots.",
    description: "Washed, top-trimmed, and hydro-cooled to lock in crunch and bright beta-carotene color before packing in perforated poly-lined sacks or cartons.",
    originCountry: "India",
    originRegion: "Nilgiris, Maharashtra & Haryana, India",
    varieties: ["Ooty Orange (Nantes)", "Desi Red Carrot (Seasonal)"],
    packagingOptions: ["10 kg Perforated Poly-Lined Carton", "10 kg / 20 kg Mesh Bag"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Kuwait", "Bahrain"],
    specifications: {
      "HS Code": "07061000",
      "Storage Temperature": "0\xB0C \u2013 2\xB0C",
      "Availability": "Year-Round (Orange) / Winter (Red)",
      "Transit Mode": "Air & Reefer Sea Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: CARROT_IMAGE,
    galleryImages: [CARROT_IMAGE],
    imageAlt: "Fresh washed Indian orange carrots",
    isFeatured: false,
    sortOrder: 11,
    seoTitle: "Fresh Indian Carrot Wholesale Exporter | Addu Global",
    seoDescription: "Hydro-cooled Indian orange and seasonal red carrots graded and packed for GCC wholesale buyers.",
    seoKeywords: "Indian carrot export, Ooty carrot supplier Dubai, Addu Global"
  },
  {
    name: "Green & Colored Capsicum",
    slug: "indian-capsicum",
    type: "vegetable",
    categorySlug: "exotic-vegetables",
    shortDescription: "Glossy, thick-walled green, red, and yellow bell peppers grown for retail and foodservice.",
    description: "Selected for firm blocky lobes and vibrant glossy skin, our bell peppers are wiped clean and packed in single- or double-layer cushioned export cartons.",
    originCountry: "India",
    originRegion: "Maharashtra, Karnataka & Himachal Pradesh, India",
    varieties: ["Green Bell Pepper", "Red Bell Pepper", "Yellow Bell Pepper"],
    packagingOptions: ["4 kg / 5 kg Cushioned Carton"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Kuwait", "Singapore"],
    specifications: {
      "HS Code": "07096090",
      "Unit Weight": "140 g \u2013 220 g",
      "Storage Temperature": "7\xB0C \u2013 9\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: CAPSICUM_IMAGE,
    galleryImages: [CAPSICUM_IMAGE],
    imageAlt: "Fresh glossy Indian green, red, and yellow capsicum bell peppers",
    isFeatured: false,
    sortOrder: 12,
    seoTitle: "Indian Green & Colored Capsicum Exporter | Addu Global",
    seoDescription: "Thick-walled green, red, and yellow Indian bell peppers packed for international retail and hospitality.",
    seoKeywords: "Indian capsicum export, bell pepper supplier Dubai, Addu Global"
  },
  {
    name: "Fresh Green Cucumber",
    slug: "indian-cucumber",
    type: "vegetable",
    categorySlug: "fresh-vegetables",
    shortDescription: "Crisp, uniform green table cucumbers harvested young with tender seeds.",
    description: "Sourced from greenhouse and open-field growers, graded for straight uniformity and crisp hydration, and dispatched in ventilated crates or boxes.",
    originCountry: "India",
    originRegion: "Chhattisgarh, Maharashtra & Karnataka, India",
    varieties: ["Green Salad Cucumber", "Mini Lebanese Cucumber"],
    packagingOptions: ["5 kg / 8 kg Ventilated Carton"],
    exportDestinations: ["Dubai, UAE", "Qatar", "Oman", "Bahrain"],
    specifications: {
      "HS Code": "07070000",
      "Storage Temperature": "10\xB0C \u2013 12\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: CUCUMBER_IMAGE,
    galleryImages: [CUCUMBER_IMAGE],
    imageAlt: "Fresh crisp Indian green cucumbers",
    isFeatured: false,
    sortOrder: 13,
    seoTitle: "Fresh Indian Cucumber Wholesale Exporter | Addu Global",
    seoDescription: "Crisp uniform Indian green and mini cucumbers packed for Middle East supermarkets and wholesalers.",
    seoKeywords: "Indian cucumber export, green cucumber supplier Dubai, Addu Global"
  },
  {
    name: "Fresh Drumstick (Moringa Pods)",
    slug: "indian-drumstick-moringa",
    type: "vegetable",
    categorySlug: "green-vegetables",
    shortDescription: "Tender, fleshy PKM-1 Indian drumsticks bundled cleanly for international diaspora and culinary markets.",
    description: "Our PKM-1 drumsticks are harvested at optimal tenderness, trimmed to uniform lengths, tied in 500 g or 1 kg bundles, and air-freighted in moisture-retaining cartons.",
    originCountry: "India",
    originRegion: "Tamil Nadu, Andhra Pradesh & Maharashtra, India",
    varieties: ["PKM-1 Drumstick", "ODC-3"],
    packagingOptions: ["4 kg / 5 kg Bundled Export Carton"],
    exportDestinations: ["Dubai, UAE", "Saudi Arabia", "Qatar", "Oman", "Kuwait", "Singapore", "Malaysia", "Europe"],
    specifications: {
      "HS Code": "07099990",
      "Pod Length": "35 cm \u2013 55 cm",
      "Storage Temperature": "8\xB0C \u2013 10\xB0C",
      "Availability": "Year-Round",
      "Transit Mode": "Air Freight"
    },
    availabilityStatus: "Year-Round",
    primaryImage: DRUMSTICK_IMAGE,
    galleryImages: [DRUMSTICK_IMAGE],
    imageAlt: "Fresh Indian PKM-1 moringa drumsticks",
    isFeatured: false,
    sortOrder: 14,
    seoTitle: "Indian Drumstick (Moringa) Air-Freight Exporter | Addu Global",
    seoDescription: "Fresh PKM-1 Indian drumsticks bundled and packed in 5 kg export cartons for UAE, Singapore, Malaysia, and Europe.",
    seoKeywords: "Indian drumstick export, moringa pods supplier Dubai, Addu Global"
  }
];
var SEED_BLOGS = [
  {
    title: "Indian Mango Export Opportunities in Dubai",
    slug: "indian-mango-export-opportunities-dubai",
    excerpt: "Exploring seasonal demand for Ratnagiri Alphonso and Gir Kesar mangoes across Dubai wholesale fruit hubs, air cargo timelines, and carton grading expectations.",
    content: "Dubai remains one of the most dynamic regional trading hubs for Indian seasonal mangoes, particularly Alphonso and Kesar cultivars harvested between March and June.\n\nWholesale buyers and hospitality importers in the UAE prioritize uniform fruit weight grading, clean desapping without latex staining, cushioned tray packs (typically 3.5 kg or 5 kg cartons), and rapid air-freight turnaround from western and central Indian packhouse corridors.\n\nAt Addu Global, we work directly with international buyers ahead of each harvest window to align count calibration, pre-cooling temperatures (12\xB0C\u201313\xB0C), and export documentation before dispatch.",
    category: "Market Intelligence",
    coverImage: BLOG_MANGO_IMAGE,
    imageAlt: "Indian Alphonso and Kesar mangoes arranged in ventilated export cartons",
    authorName: "Addu Global Export Desk",
    readTime: "4 min read",
    isPublished: true,
    seoTitle: "Indian Mango Export Opportunities in Dubai | Addu Global Insights",
    seoDescription: "Guide to exporting Indian Alphonso and Kesar mangoes to Dubai, UAE: seasonal harvest windows, 3.5 kg / 5 kg carton grading, and air-freight logistics.",
    seoKeywords: "Indian mango export Dubai, Alphonso mango UAE, Kesar mango wholesale export"
  },
  {
    title: "Understanding Fresh Produce Export Packaging",
    slug: "understanding-fresh-produce-export-packaging",
    excerpt: "How breathable 5-ply corrugated boxes, leno mesh sacks, foam sleeves, and punnet liners preserve horticultural freshness across air and sea freight.",
    content: "Packaging plays a decisive role in preserving respiration balance, preventing mechanical bruising, and meeting import inspection norms across GCC, Asian, and European ports.\n\nFor delicate fruits such as mangoes, papayas, and pomegranates, ventilated telescopic corrugated cartons with honeycomb dividers or foam netting minimize compression damage. For table grapes, clamshell punnets paired with temperature-regulated SO2 pads protect berry bloom throughout maritime voyages.\n\nMeanwhile, cured root vegetables including red onions and table potatoes rely on open-weave leno mesh sacks (5 kg to 25 kg) engineered for continuous air circulation inside reefer containers.",
    category: "Packaging & Logistics",
    coverImage: PACKAGING_IMAGE,
    imageAlt: "Ventilated corrugated export boxes filled with graded fresh produce",
    authorName: "Addu Global Export Desk",
    readTime: "5 min read",
    isPublished: true,
    seoTitle: "Fresh Produce Export Packaging Standards \u2013 Cartons & Mesh Bags | Addu Global",
    seoDescription: "Learn how export cartons, leno mesh sacks, and cold-chain packaging protect Indian fruits and vegetables during international air and sea transit.",
    seoKeywords: "fresh produce export packaging, vegetable export carton, leno mesh bag onion export"
  },
  {
    title: "Indian Pomegranate and Vegetable Export Markets",
    slug: "indian-pomegranate-vegetable-export-markets",
    excerpt: "Overview of year-round international buyer demand for Indian Bhagwa pomegranates, Nashik red onions, G4 green chillies, and fresh okra.",
    content: "Beyond peak mango season, India supplies an array of year-round and extended-season produce lines sought after across Dubai, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain, Singapore, and Malaysia.\n\nBhagwa pomegranates are valued globally for ruby-red arils and extended shelf stability in sea reefer transit, while G4 green chillies, PKM-1 drumsticks, and tender okra maintain steady weekly air-cargo demand among ethnic grocers and foodservice buyers.\n\nBy consolidating mixed-produce shipments under buyer-specific grading and documentation standards, Addu Global helps importers simplify multi-SKU procurement from India.",
    category: "Global Trade",
    coverImage: GALLERY_VEG_IMAGE,
    imageAlt: "Indian red onions in mesh sacks alongside fresh green okra and ginger crates",
    authorName: "Addu Global Export Desk",
    readTime: "4 min read",
    isPublished: true,
    seoTitle: "Indian Pomegranate and Vegetable Export Markets | Addu Global",
    seoDescription: "International B2B market insights for Indian Bhagwa pomegranates, red onions, green chillies, okra, and drumsticks across GCC and Asia.",
    seoKeywords: "Indian pomegranate export market, Indian vegetable export GCC, Addu Global"
  },
  {
    title: "International Fruit & Vegetable Trade: Connecting India to Global Wholesale",
    slug: "international-fruit-vegetable-trade-india-global",
    excerpt: "How structured pre-harvest planning, destination-calibrated packaging, and direct B2B exporter communication bridge Indian growers with Middle East, Asian, and European markets.",
    content: "Global wholesale produce buyers require predictability in sizing, clean post-harvest preparation, and responsive supplier coordination across both air freight and reefer sea shipments.\n\nFrom our coordination desk in Risali, Chhattisgarh, Addu Global connects seasonal Indian orchards and year-round vegetable clusters directly with importers across Dubai, Saudi Arabia, Qatar, Oman, Kuwait, Bahrain, Singapore, Malaysia, and Europe.\n\nEvery export order starts with clear specification alignment: cultivar selection, carton net weight or leno mesh bag calibration, pre-cooling windows, and commercial export documentation prior to cargo handoff.",
    category: "International Trade",
    coverImage: HERO_PRODUCE_IMAGE,
    imageAlt: "Curated Indian fruits and vegetables sorted for international wholesale trade",
    authorName: "Addu Global Export Desk",
    readTime: "4 min read",
    isPublished: true,
    seoTitle: "International Fruit & Vegetable Trade from India | Addu Global",
    seoDescription: "Explore how ADDU GLOBAL coordinates Indian fruit and vegetable wholesale exports to Dubai, GCC, Asia, and international markets.",
    seoKeywords: "international fruit vegetable trade India, Indian produce exporter Dubai, Addu Global"
  }
];
var SEED_GALLERY = [
  {
    title: "Cold-Storage Export Staging Bay",
    category: "International Logistics",
    caption: "Palletized fresh mangoes, pomegranates, red onions, and okra staged for air and reefer dispatch.",
    imageUrl: HERO_IMAGE,
    imageAlt: "Export warehouse staging cartons of fresh Indian produce",
    sortOrder: 1,
    isPublished: true
  },
  {
    title: "Fresh Fruit Harvest Crates",
    category: "Fresh Fruit Varieties",
    caption: "Field crates of citrus, bananas, and pomegranates sorted directly at Indian orchard collection points.",
    imageUrl: MISSION_ORCHARD_IMAGE,
    imageAlt: "Indian orchard harvest crates of citrus, bananas, and pomegranates",
    sortOrder: 2,
    isPublished: true
  },
  {
    title: "Vegetable Mesh & Crate Grading",
    category: "Vegetable Sourcing",
    caption: "Cured Indian red onions in red leno mesh sacks packed beside sorted okra and ginger crates.",
    imageUrl: GALLERY_VEG_IMAGE,
    imageAlt: "Indian red onions in mesh sacks beside wooden crates of okra and ginger",
    sortOrder: 3,
    isPublished: true
  },
  {
    title: "Cushioned Alphonso & Kesar Trays",
    category: "Export Cartons",
    caption: "Precision cell-packed mango trays paired with breathable 5-ply corrugated export cartons.",
    imageUrl: BLOG_MANGO_IMAGE,
    imageAlt: "Indian Alphonso and Kesar mangoes in cushioned export cartons",
    sortOrder: 4,
    isPublished: true
  },
  {
    title: "Air Cargo & Reefer Palletization",
    category: "Produce Handling",
    caption: "Strapped, temperature-managed export pallets staged for airport cargo and container loading.",
    imageUrl: PROCESS_CARGO_IMAGE,
    imageAlt: "Wrapped pallets of fresh produce cartons at international logistics terminal",
    sortOrder: 5,
    isPublished: true
  },
  {
    title: "Pomegranate & Grape Grading",
    category: "Packaging",
    caption: "Ruby-red Bhagwa pomegranates and green seedless grapes calibrated for international supermarkets.",
    imageUrl: POMEGRANATE_GRAPES_IMAGE,
    imageAlt: "Indian Bhagwa pomegranates and green seedless grapes",
    sortOrder: 6,
    isPublished: true
  }
];
var DEFAULT_SECTION_ORDER = [
  { key: "hero", label: "Hero Banner", visible: true, type: "builtin" },
  { key: "about_intro", label: "Company Introduction & Counters", visible: true, type: "builtin" },
  { key: "advantages", label: "Four Core Advantages", visible: true, type: "builtin" },
  { key: "mission_vision", label: "Mission & Vision", visible: true, type: "builtin" },
  { key: "products", label: "Our Products Catalogue", visible: true, type: "builtin" },
  { key: "why_choose", label: "Why Choose Addu Global", visible: true, type: "builtin" },
  { key: "markets", label: "Global Export Markets", visible: true, type: "builtin" },
  { key: "process", label: "Three-Step Export Process", visible: true, type: "builtin" },
  { key: "quality", label: "Quality & Packaging Standards", visible: true, type: "builtin" },
  { key: "gallery", label: "Export Showcase Gallery", visible: true, type: "builtin" },
  { key: "ticker", label: "Moving Produce Ticker", visible: true, type: "builtin" },
  { key: "enquiry", label: "Export Consultation & Enquiry", visible: true, type: "builtin" },
  { key: "testimonials", label: "Client Testimonials / Buyer CTA", visible: true, type: "builtin" },
  { key: "blog", label: "Insights & Blog Articles", visible: true, type: "builtin" }
];
var SEED_HERO_BANNERS = [
  {
    eyebrow: "WELCOME TO ADDU GLOBAL",
    headline: "INDIA'S FRESH PRODUCE.\nTHE WORLD'S DESTINATION.",
    supportingHeadline: "FRESH FRUITS & VEGETABLES EXPORT FROM INDIA",
    description: "Bringing India's finest fresh fruits and vegetables to Dubai and international markets with quality-focused sourcing and reliable export coordination.",
    serviceLabel: "GLOBAL B2B PRODUCE EXPORT",
    corridorLabel: "India \u2192 Dubai, UAE & Worldwide",
    desktopImage: HERO_BANNER_DESKTOP_IMAGE,
    mobileImage: HERO_BANNER_MOBILE_IMAGE,
    imagePosition: "center center",
    overlayOpacity: 64,
    overlayColor: "#0B4654",
    primaryCtaText: "EXPLORE OUR PRODUCTS",
    primaryCtaUrl: "#catalogue",
    secondaryCtaText: "GET EXPORT QUOTE",
    secondaryCtaUrl: "#contact-enquiry",
    whatsappNumber: "+91 97558 48187",
    status: "published",
    isEnabled: true,
    sortOrder: 1
  }
];
var SEED_SITE_SETTINGS = {
  heroConfig: {
    bannersEnabled: true,
    autoSlide: true,
    slideIntervalSeconds: 6,
    showArrows: true,
    showDots: true
  },
  hero: {
    badge: "FRESHNESS BEYOND BORDERS \xB7 INDIA TO GLOBAL MARKETS",
    headline: "FRESH FRUITS & VEGETABLES EXPORT \u2014 INDIA TO THE WORLD",
    subheadline: "Connecting India's finest agricultural produce with international markets through quality sourcing, careful handling and reliable export solutions.",
    corridorOrigin: "Risali, Chhattisgarh, India",
    corridorDestination: "Dubai, UAE & Worldwide",
    highlights: [
      "Fresh Fruits & Vegetables",
      "India to Dubai Supply",
      "B2B Wholesale Enquiries",
      "Custom Export Packaging"
    ],
    primaryCtaText: "Explore Products",
    primaryCtaLink: "/products",
    secondaryCtaText: "Get A Quote",
    secondaryCtaLink: "#contact-enquiry",
    whatsappCtaText: "WhatsApp Us",
    slides: [
      {
        image: HERO_IMAGE,
        caption: "Curated Indian produce cartons staged in cold-storage export warehouse"
      },
      {
        image: HERO_PRODUCE_IMAGE,
        caption: "Fresh Indian fruits and vegetables sorted for global wholesale trade"
      },
      {
        image: PROCESS_CARGO_IMAGE,
        caption: "Air cargo and reefer container export coordination from India"
      }
    ]
  },
  about: {
    eyebrow: "ABOUT ADDU GLOBAL",
    title: "Learn More About Our Mission and Vision",
    lead: "Addu Global is an India-based import-export enterprise located in Risali, Chhattisgarh, focused on supplying fresh Indian fruits and vegetables to international wholesale buyers.",
    body: "We coordinate across India\u2019s leading fruit orchards and vegetable belts to select farm-fresh produce, oversee size and maturity grading, align ventilated export packaging, and support end-to-end B2B shipping coordination to Dubai, GCC countries, Southeast Asia, Europe, and global destinations.",
    image: ABOUT_IMAGE,
    missionHeading: "Quality, Freshness and Global Connections",
    missionTitle: "Our Mission",
    missionText: "Connect quality agricultural produce from India with international buyers through dependable sourcing and export coordination.",
    visionTitle: "Our Vision",
    visionText: "Build trusted international trading relationships and make Indian fresh produce accessible to global markets.",
    missionImage1: MISSION_ORCHARD_IMAGE,
    missionImage2: PACKAGING_IMAGE,
    pillars: [
      {
        title: "Indian Agricultural Sourcing",
        text: "Direct relationships across fruit orchards and vegetable cultivation belts tailored to seasonal harvest calendars."
      },
      {
        title: "Fresh Fruits & Vegetables",
        text: "Wide B2B export catalogue spanning mangoes, pomegranates, grapes, citrus, onions, chillies, ginger, and green vegetables."
      },
      {
        title: "International B2B Trading",
        text: "Structured commercial quotations supporting importers, supermarkets, wholesale markets, and foodservice distributors."
      },
      {
        title: "Packaging & Shipping Coordination",
        text: "Ventilated corrugated boxes, leno mesh sacks, pre-cooling alignment, and timely air/sea freight dispatch."
      }
    ]
  },
  advantages: {
    eyebrow: "ADDU GLOBAL FEATURES",
    heading: "What Makes Our Fresh Produce Supply Different",
    subheading: "Disciplined farm-gate procurement, export-grade packaging, and transparent international logistics coordination.",
    cards: [
      {
        number: "01",
        title: "Direct Agricultural Sourcing",
        description: "Careful farm-belt procurement from Maharashtra, Gujarat, Chhattisgarh, Madhya Pradesh, and South India.",
        image: MISSION_ORCHARD_IMAGE,
        icon: "sprout"
      },
      {
        number: "02",
        title: "Freshness & Quality Selection",
        description: "Maturity and visual inspection ensuring fruits and vegetables meet buyer expectations upon arrival.",
        image: POMEGRANATE_GRAPES_IMAGE,
        icon: "leaf"
      },
      {
        number: "03",
        title: "Export-Focused Packaging",
        description: "Breathable corrugated cartons, cushioned trays, punnets, and mesh sacks calibrated per cargo mode.",
        image: PACKAGING_IMAGE,
        icon: "package"
      },
      {
        number: "04",
        title: "International Market Supply",
        description: "Seamless commercial documentation, phytosanitary coordination, and air/sea freight scheduling.",
        image: PROCESS_CARGO_IMAGE,
        icon: "globe"
      }
    ]
  },
  features: {
    eyebrow: "WHY CHOOSE ADDU GLOBAL",
    heading: "Why International Buyers Choose Addu Global",
    subheading: "Structured B2B produce procurement engineered for wholesale reliability, clear communication, and buyer flexibility.",
    items: [
      {
        number: "01",
        title: "Indian Agricultural Sourcing",
        description: "Direct sourcing across diverse Indian growing regions matched to harvest seasonality and variety preferences."
      },
      {
        number: "02",
        title: "Freshness-Focused Selection",
        description: "Produce selected at destination-appropriate maturity to preserve natural firmness, color, and shelf appeal."
      },
      {
        number: "03",
        title: "Multiple Product Categories",
        description: "Consolidated B2B procurement spanning tropical fruits, citrus, pomegranates, grapes, roots, and fresh green vegetables."
      },
      {
        number: "04",
        title: "Flexible Packaging",
        description: "Adaptable carton net weights, tray cushioning, punnet packs, and mesh bag configurations per market."
      },
      {
        number: "05",
        title: "B2B Wholesale Enquiries",
        description: "Responsive quotation workflow designed for air-freight pallets, LCL orders, and full reefer container volumes."
      },
      {
        number: "06",
        title: "International Buyer Coordination",
        description: "Transparent communication from product specification alignment through port dispatch and documentation."
      }
    ]
  },
  markets: {
    eyebrow: "GLOBAL REACH",
    heading: "Bringing Indian Produce to International Markets",
    subheading: "From our coordination base in Risali, Chhattisgarh, India, we invite B2B wholesale enquiries for Dubai, UAE, across the GCC, Southeast Asia, Europe, and global destinations.",
    primaryMarketNote: "Dubai, UAE is our primary target market; listed regions represent target international trade destinations open for wholesale supply enquiries.",
    destinations: [
      {
        id: "uae",
        name: "Dubai, UAE",
        region: "Primary Target Market \xB7 GCC",
        lat: 25.2048,
        lng: 55.2708,
        mapX: 59,
        mapY: 45,
        transitSummary: "Air cargo & sea container coordination toward Dubai wholesale produce and hospitality importers.",
        statusNote: "Primary Target Market",
        keyProducts: ["Alphonso Mango", "Kesar Mango", "Bhagwa Pomegranate", "Nashik Red Onion", "Okra"]
      },
      {
        id: "saudi",
        name: "Saudi Arabia",
        region: "Target Market \xB7 GCC",
        lat: 24.7136,
        lng: 46.6753,
        mapX: 55,
        mapY: 46,
        transitSummary: "Wholesale supply coordination for Riyadh, Jeddah, and Dammam air & reefer sea shipments.",
        statusNote: "Target Market \xB7 Enquiry Open",
        keyProducts: ["Cavendish Banana", "Bhagwa Pomegranate", "Red Onion", "Nagpur Orange"]
      },
      {
        id: "qatar",
        name: "Qatar",
        region: "Target Market \xB7 GCC",
        lat: 25.2854,
        lng: 51.531,
        mapX: 57.5,
        mapY: 45.5,
        transitSummary: "Air freight & reefer sea container quotations coordinated for Doha wholesale buyers.",
        statusNote: "Target Market \xB7 Enquiry Open",
        keyProducts: ["Alphonso Mango", "Green Chilli", "Okra", "Pomegranate", "Tomato"]
      },
      {
        id: "oman",
        name: "Oman",
        region: "Target Market \xB7 GCC",
        lat: 23.588,
        lng: 58.3829,
        mapX: 60.5,
        mapY: 47,
        transitSummary: "Short-sea reefer container & air freight enquiries supporting Muscat and Sohar importers.",
        statusNote: "Target Market \xB7 Enquiry Open",
        keyProducts: ["Cavendish Banana", "Nashik Red Onion", "Potato", "Watermelon"]
      },
      {
        id: "kuwait",
        name: "Kuwait",
        region: "Target Market \xB7 GCC",
        lat: 29.3759,
        lng: 47.9774,
        mapX: 56,
        mapY: 42,
        transitSummary: "Air cargo & sea freight coordination matched to Kuwait wholesale produce specifications.",
        statusNote: "Target Market \xB7 Enquiry Open",
        keyProducts: ["Okra", "Drumstick", "Mango", "Pomegranate", "Ginger"]
      },
      {
        id: "bahrain",
        name: "Bahrain",
        region: "Target Market \xB7 GCC",
        lat: 26.2285,
        lng: 50.586,
        mapX: 57,
        mapY: 44,
        transitSummary: "Mixed air pallet & sea reefer export enquiries serving Bahrain distributors.",
        statusNote: "Target Market \xB7 Enquiry Open",
        keyProducts: ["Table Grapes", "Sweet Lime", "Red Onion", "Green Chilli"]
      },
      {
        id: "singapore",
        name: "Singapore",
        region: "Target Market \xB7 Southeast Asia",
        lat: 1.3521,
        lng: 103.8198,
        mapX: 77,
        mapY: 58,
        transitSummary: "Export enquiries for air-freighted Indian greens, mangoes, and sea-shipped pomegranates.",
        statusNote: "Target Market \xB7 Enquiry Open",
        keyProducts: ["Drumstick", "G4 Green Chilli", "Pomegranate", "Red Onion", "Table Grapes"]
      },
      {
        id: "malaysia",
        name: "Malaysia",
        region: "Target Market \xB7 Southeast Asia",
        lat: 3.139,
        lng: 101.6869,
        mapX: 75.5,
        mapY: 56,
        transitSummary: "Wholesale onion, potato, garlic, and tropical fruit export coordination for Malaysian buyers.",
        statusNote: "Target Market \xB7 Enquiry Open",
        keyProducts: ["Nashik Red Onion", "Potato", "Garlic", "Pomegranate", "Grapes"]
      },
      {
        id: "europe",
        name: "Europe & Worldwide",
        region: "Target Market \xB7 Global",
        lat: 51.5074,
        lng: -0.1278,
        mapX: 46,
        mapY: 28,
        transitSummary: "Buyer-specific quotations aligned to destination import requirements and cold-chain schedules.",
        statusNote: "Target Market \xB7 Buyer-Specific",
        keyProducts: ["Thompson Seedless Grapes", "Bhagwa Pomegranate", "Alphonso Mango", "Okra", "Drumstick"]
      }
    ]
  },
  process: {
    eyebrow: "WORKING PROCESS",
    heading: "Our Simple Fresh Produce Export Process",
    subheading: "Three coordinated stages from Indian farm sourcing to international freight dispatch.",
    steps: [
      {
        step: "STEP 01",
        title: "Source Produce",
        description: "Identify and procure quality fresh fruits and vegetables directly from reliable agricultural zones across India.",
        image: MISSION_ORCHARD_IMAGE
      },
      {
        step: "STEP 02",
        title: "Select & Prepare",
        description: "Focus on product selection, count grading, and breathable export packaging standards suitable for global buyers.",
        image: PACKAGING_IMAGE
      },
      {
        step: "STEP 03",
        title: "Export Coordination",
        description: "Coordinate logistics, shipping documentation, and cold-chain supply schedules for timely international delivery.",
        image: PROCESS_CARGO_IMAGE
      }
    ]
  },
  quality: {
    heading: "Quality Handling & Export Packaging Standards",
    subheading: "Disciplined post-harvest handling, sizing, and ventilated export packaging coordinated to protect freshness throughout international transit.",
    image: PACKAGING_IMAGE,
    stages: [
      {
        step: "01",
        title: "Product Selection",
        description: "Sourcing produce at harvest maturity calibrated to air or sea transit duration and destination market preferences."
      },
      {
        step: "02",
        title: "Freshness Inspection",
        description: "Visual checks for skin integrity, natural color, firmness, cleanliness, and absence of transit-compromising defects."
      },
      {
        step: "03",
        title: "Sorting & Grading",
        description: "Separation by size, caliber, count per box, and uniform weight to meet wholesale buyer specifications."
      },
      {
        step: "04",
        title: "Packaging Solutions",
        description: "5-ply/7-ply ventilated corrugated boxes, protective foam sleeves, food-grade punnets, and breathable leno mesh bags."
      },
      {
        step: "05",
        title: "Storage & Handling",
        description: "Prompt pre-cooling and temperature-appropriate holding prior to airport or port dispatch."
      },
      {
        step: "06",
        title: "Export Documentation Coordination",
        description: "Coordination of commercial invoices, packing lists, and destination-required export documentation with relevant authorities."
      },
      {
        step: "07",
        title: "Logistics & Shipping Coordination",
        description: "Alignment with freight forwarders, airlines, and shipping lines for reliable customs clearance and dispatch."
      }
    ]
  },
  contact: {
    companyName: "ADDU GLOBAL",
    tagline: "Freshness Beyond Borders.",
    supportingTagline: "Connecting India's Finest Harvests to Global Markets.",
    locationTitle: "Risali, Chhattisgarh, India",
    addressLine: "Risali, Chhattisgarh, India",
    phone: "+91 97558 48187",
    email: COMPANY_CONFIG.officialEmail,
    whatsappNumber: "919755848187",
    businessHours: "Monday \u2013 Saturday \xB7 09:00 AM \u2013 07:00 PM IST",
    latitude: 21.1865,
    longitude: 81.334,
    mapZoom: 14,
    directionsUrl: "https://www.google.com/maps/search/?api=1&query=Risali,+Chhattisgarh,+India",
    embedUrl: "",
    useCustomEmbed: false
  },
  whatsapp: {
    enabled: true,
    businessName: "ADDU GLOBAL Export Desk",
    whatsappNumber: COMPANY_CONFIG.whatsappNumber,
    defaultMessage: COMPANY_CONFIG.whatsappDefaultMessage
  },
  seo: {
    siteTitle: "ADDU GLOBAL \u2013 Freshness Beyond Borders. | Indian Fresh Produce Exporter",
    metaDescription: "Connecting India's Finest Harvests to Global Markets. Fresh Indian fruits and vegetables exported from Risali, Chhattisgarh to Dubai, UAE, GCC, Asia, and worldwide.",
    keywords: "Addu Global, Indian fresh produce exporter, Alphonso mango export Dubai, Kesar mango exporter, Bhagwa pomegranate India, Nashik onion export",
    ogImage: HERO_IMAGE,
    canonicalBase: "",
    organizationName: "ADDU GLOBAL",
    organizationLocation: "Risali, Chhattisgarh, India",
    robotsTxt: `User-agent: *
Allow: /
Disallow: /admin/
Sitemap: /sitemap.xml`
  },
  footer: {
    tagline: "Freshness Beyond Borders. Connecting India\u2019s Finest Harvests to Global Markets.",
    copyrightText: "\xA9 2026 ADDU GLOBAL. Risali, Chhattisgarh, India. All rights reserved.",
    tickerText: "FRESH FRUITS \u2022 FRESH VEGETABLES \u2022 INDIAN AGRICULTURE \u2022 GLOBAL EXPORT \u2022 QUALITY SOURCING \u2022 DUBAI \u2022 INTERNATIONAL TRADE",
    linkedinUrl: "",
    instagramUrl: "",
    facebookUrl: ""
  },
  layout: {
    sectionOrder: DEFAULT_SECTION_ORDER
  }
};

// src/db/memoryStore.ts
var InMemoryStore = class {
  constructor() {
    this.initialized = false;
    this.nextIds = {
      users: 1,
      loginActivity: 1,
      categories: 1,
      products: 1,
      enquiries: 1,
      researchLogs: 1,
      mediaAssets: 1,
      blogs: 1,
      galleryItems: 1,
      testimonials: 1,
      newsletterSubscribers: 1,
      heroBanners: 1
    };
    this.users = [];
    this.loginActivity = [];
    this.categories = [];
    this.products = [];
    this.enquiries = [];
    this.settings = {};
    this.researchLogs = [];
    this.mediaAssets = [];
    this.blogs = [];
    this.galleryItems = [];
    this.testimonials = [];
    this.newsletterSubscribers = [];
    this.heroBanners = [];
  }
  ensureSeeded() {
    if (this.initialized) return;
    this.initialized = true;
    const now = /* @__PURE__ */ new Date();
    const catMap = /* @__PURE__ */ new Map();
    for (const c of SEED_CATEGORIES) {
      const item = {
        id: this.nextIds.categories++,
        name: c.name,
        slug: c.slug,
        type: c.type,
        description: c.description || "",
        sortOrder: c.sortOrder ?? 0,
        isActive: true,
        seoTitle: c.seoTitle || "",
        seoDescription: c.seoDescription || "",
        createdAt: now
      };
      this.categories.push(item);
      catMap.set(item.slug, { id: item.id, name: item.name });
    }
    for (const p of SEED_PRODUCTS) {
      const cat = catMap.get(p.categorySlug);
      const specs = Object.fromEntries(
        Object.entries(p.specifications).filter(
          (entry) => typeof entry[1] === "string"
        )
      );
      this.products.push({
        id: this.nextIds.products++,
        name: p.name,
        slug: p.slug,
        type: p.type,
        categoryId: cat?.id ?? null,
        categoryName: cat?.name ?? p.categorySlug,
        shortDescription: p.shortDescription,
        description: p.description,
        originCountry: p.originCountry,
        originRegion: p.originRegion,
        varieties: [...p.varieties],
        packagingOptions: [...p.packagingOptions],
        exportDestinations: [...p.exportDestinations],
        specifications: specs,
        availabilityStatus: p.availabilityStatus,
        showPrice: false,
        priceText: "",
        primaryImage: p.primaryImage,
        galleryImages: [...p.galleryImages],
        imageAlt: p.imageAlt,
        isPublished: true,
        isFeatured: Boolean(p.isFeatured),
        sortOrder: p.sortOrder ?? 0,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        seoKeywords: p.seoKeywords,
        canonicalUrl: `/products/${p.slug}`,
        createdAt: now,
        updatedAt: now
      });
    }
    for (const b of SEED_BLOGS) {
      this.blogs.push({
        id: this.nextIds.blogs++,
        title: b.title,
        slug: b.slug,
        excerpt: b.excerpt,
        content: b.content,
        category: b.category,
        coverImage: b.coverImage,
        imageAlt: b.imageAlt,
        authorName: b.authorName,
        readTime: b.readTime,
        isPublished: b.isPublished,
        seoTitle: b.seoTitle,
        seoDescription: b.seoDescription,
        seoKeywords: b.seoKeywords,
        createdAt: now,
        updatedAt: now
      });
    }
    for (const g of SEED_GALLERY) {
      this.galleryItems.push({
        id: this.nextIds.galleryItems++,
        title: g.title,
        category: g.category,
        caption: g.caption,
        imageUrl: g.imageUrl,
        imageAlt: g.imageAlt,
        sortOrder: g.sortOrder,
        isPublished: g.isPublished,
        createdAt: now
      });
    }
    for (const hb of SEED_HERO_BANNERS) {
      this.heroBanners.push({
        id: this.nextIds.heroBanners++,
        ...hb,
        createdAt: now,
        updatedAt: now
      });
    }
    this.settings = JSON.parse(JSON.stringify(SEED_SITE_SETTINGS));
  }
  nextId(key) {
    return this.nextIds[key]++;
  }
};
var memoryStore = new InMemoryStore();

// src/db/queries.ts
var seedingPromise = null;
var memoryFallbackActive = !isDatabaseConfigured;
function shouldUseMemoryStore() {
  return memoryFallbackActive || !isDatabaseConfigured;
}
async function ensureDatabaseSeeded() {
  if (shouldUseMemoryStore()) {
    memoryStore.ensureSeeded();
    return;
  }
  if (!seedingPromise) {
    seedingPromise = (async () => {
      try {
        const existingCats = await db.select().from(categories);
        let catMap = /* @__PURE__ */ new Map();
        if (existingCats.length === 0) {
          const insertedCats = await db.insert(categories).values(SEED_CATEGORIES).onConflictDoNothing().returning();
          const allCats = insertedCats.length > 0 ? insertedCats : await db.select().from(categories);
          for (const c of allCats) {
            catMap.set(c.slug, { id: c.id, name: c.name });
          }
        } else {
          for (const c of existingCats) {
            catMap.set(c.slug, { id: c.id, name: c.name });
          }
        }
        const existingProds = await db.select({
          id: products.id,
          slug: products.slug,
          name: products.name,
          primaryImage: products.primaryImage,
          galleryImages: products.galleryImages
        }).from(products);
        if (existingProds.length === 0) {
          const productRows = SEED_PRODUCTS.map((p) => {
            const cat = catMap.get(p.categorySlug);
            return {
              name: p.name,
              slug: p.slug,
              type: p.type,
              categoryId: cat?.id ?? null,
              categoryName: cat?.name ?? p.categorySlug,
              shortDescription: p.shortDescription,
              description: p.description,
              originCountry: p.originCountry,
              originRegion: p.originRegion,
              varieties: p.varieties,
              packagingOptions: p.packagingOptions,
              exportDestinations: p.exportDestinations,
              specifications: Object.fromEntries(
                Object.entries(p.specifications).filter(
                  (entry) => typeof entry[1] === "string"
                )
              ),
              availabilityStatus: p.availabilityStatus,
              showPrice: false,
              priceText: "",
              primaryImage: p.primaryImage,
              galleryImages: p.galleryImages,
              imageAlt: p.imageAlt,
              isPublished: true,
              isFeatured: p.isFeatured,
              sortOrder: p.sortOrder,
              seoTitle: p.seoTitle,
              seoDescription: p.seoDescription,
              seoKeywords: p.seoKeywords,
              canonicalUrl: `/products/${p.slug}`
            };
          });
          await db.insert(products).values(productRows).onConflictDoNothing();
        } else {
          const kesarExists = existingProds.some((p) => p.slug === "indian-kesar-mango");
          if (!kesarExists) {
            const kesarSeed = SEED_PRODUCTS.find((p) => p.slug === "indian-kesar-mango");
            if (kesarSeed) {
              const cat = catMap.get(kesarSeed.categorySlug);
              await db.insert(products).values({
                name: kesarSeed.name,
                slug: kesarSeed.slug,
                type: kesarSeed.type,
                categoryId: cat?.id ?? null,
                categoryName: cat?.name ?? kesarSeed.categorySlug,
                shortDescription: kesarSeed.shortDescription,
                description: kesarSeed.description,
                originCountry: kesarSeed.originCountry,
                originRegion: kesarSeed.originRegion,
                varieties: kesarSeed.varieties,
                packagingOptions: kesarSeed.packagingOptions,
                exportDestinations: kesarSeed.exportDestinations,
                specifications: Object.fromEntries(
                  Object.entries(kesarSeed.specifications).filter(
                    (entry) => typeof entry[1] === "string"
                  )
                ),
                availabilityStatus: kesarSeed.availabilityStatus,
                showPrice: false,
                priceText: "",
                primaryImage: kesarSeed.primaryImage,
                galleryImages: kesarSeed.galleryImages,
                imageAlt: kesarSeed.imageAlt,
                isPublished: true,
                isFeatured: kesarSeed.isFeatured,
                sortOrder: kesarSeed.sortOrder,
                seoTitle: kesarSeed.seoTitle,
                seoDescription: kesarSeed.seoDescription,
                seoKeywords: kesarSeed.seoKeywords,
                canonicalUrl: `/products/${kesarSeed.slug}`
              }).onConflictDoNothing();
            }
          }
          const combinedMango = existingProds.find(
            (p) => p.slug === "indian-alphonso-mango" && p.name === "Indian Alphonso & Kesar Mango"
          );
          if (combinedMango) {
            await db.update(products).set({
              name: "Alphonso Mango",
              varieties: ["Ratnagiri Alphonso", "Devgad Hapus"],
              updatedAt: /* @__PURE__ */ new Date()
            }).where(eq(products.id, combinedMango.id));
          }
          const seedBySlug = new Map(SEED_PRODUCTS.map((sp) => [sp.slug, sp]));
          for (const existing of existingProds) {
            const seedMatch = seedBySlug.get(existing.slug);
            if (!seedMatch) continue;
            const curPrimary = String(existing.primaryImage || "").trim();
            const needsPrimaryUpgrade = !curPrimary || curPrimary.startsWith("botanical:") || LEGACY_SHARED_PRODUCT_IMAGES.has(curPrimary);
            const curGallery = Array.isArray(existing.galleryImages) ? existing.galleryImages : [];
            const hasLegacyGallery = curGallery.some(
              (img) => !img || img.startsWith("botanical:") || LEGACY_SHARED_PRODUCT_IMAGES.has(img)
            );
            if (needsPrimaryUpgrade || hasLegacyGallery) {
              const cleanedGallery = needsPrimaryUpgrade ? seedMatch.galleryImages : curGallery.filter(
                (img) => Boolean(img) && !img.startsWith("botanical:") && !LEGACY_SHARED_PRODUCT_IMAGES.has(img)
              );
              await db.update(products).set({
                primaryImage: needsPrimaryUpgrade ? seedMatch.primaryImage : curPrimary,
                galleryImages: cleanedGallery.length > 0 ? cleanedGallery : seedMatch.galleryImages,
                ...needsPrimaryUpgrade ? { imageAlt: seedMatch.imageAlt } : {},
                updatedAt: /* @__PURE__ */ new Date()
              }).where(eq(products.id, existing.id));
            }
          }
        }
        const existingBlogs = await db.select({ slug: blogs.slug }).from(blogs);
        const existingBlogSlugs = new Set(existingBlogs.map((b) => b.slug));
        const missingBlogs = SEED_BLOGS.filter((b) => !existingBlogSlugs.has(b.slug));
        if (missingBlogs.length > 0) {
          await db.insert(blogs).values(missingBlogs).onConflictDoNothing();
        }
        const existingGallery = await db.select({ id: galleryItems.id }).from(galleryItems).limit(1);
        if (existingGallery.length === 0) {
          await db.insert(galleryItems).values(SEED_GALLERY).onConflictDoNothing();
        }
        const existingBanners = await db.select({ id: heroBanners.id }).from(heroBanners).limit(1);
        if (existingBanners.length === 0) {
          await db.insert(heroBanners).values(SEED_HERO_BANNERS);
        }
        const existingSettings = await db.select().from(siteSettings);
        const existingMap = new Map(existingSettings.map((s) => [s.sectionKey, s.data]));
        for (const [key, value] of Object.entries(SEED_SITE_SETTINGS)) {
          if (!existingMap.has(key)) {
            await db.insert(siteSettings).values({ sectionKey: key, data: value }).onConflictDoNothing();
          } else if (key === "contact") {
            const cur = existingMap.get("contact") || {};
            const needsPhoneUpgrade = cur.phone === "+91 90000 00000" || cur.whatsappNumber === "919000000000";
            const resolvedEmail = resolveCompanyEmail(cur.email);
            const needsEmailUpgrade = cur.email !== resolvedEmail;
            if (needsPhoneUpgrade || needsEmailUpgrade) {
              await db.update(siteSettings).set({
                data: {
                  ...value,
                  ...cur,
                  ...needsPhoneUpgrade ? {
                    companyName: COMPANY_CONFIG.companyName,
                    tagline: COMPANY_CONFIG.tagline,
                    supportingTagline: COMPANY_CONFIG.supportingTagline,
                    phone: COMPANY_CONFIG.phone,
                    whatsappNumber: COMPANY_CONFIG.whatsappNumber
                  } : {},
                  email: resolvedEmail
                },
                updatedAt: /* @__PURE__ */ new Date()
              }).where(eq(siteSettings.sectionKey, "contact"));
            }
          } else if (key === "whatsapp") {
            const cur = existingMap.get("whatsapp") || {};
            if (cur.whatsappNumber === "919000000000" || "cloudApiEnabled" in cur || !cur.defaultMessage) {
              const cleaned = { ...cur };
              delete cleaned.cloudApiEnabled;
              delete cleaned.greeting;
              await db.update(siteSettings).set({
                data: {
                  ...value,
                  ...cleaned,
                  whatsappNumber: cur.whatsappNumber && cur.whatsappNumber !== "919000000000" ? cur.whatsappNumber : COMPANY_CONFIG.whatsappNumber,
                  defaultMessage: typeof cur.defaultMessage === "string" && cur.defaultMessage.trim() ? cur.defaultMessage : COMPANY_CONFIG.whatsappDefaultMessage
                },
                updatedAt: /* @__PURE__ */ new Date()
              }).where(eq(siteSettings.sectionKey, "whatsapp"));
            }
          } else if (key === "hero") {
            const cur = existingMap.get("hero") || {};
            if (cur.headline === "India's Freshest Produce. Delivered to the World." || cur.headline === "INDIA'S FINEST FRESH PRODUCE DELIVERED TO THE WORLD") {
              await db.update(siteSettings).set({ data: value, updatedAt: /* @__PURE__ */ new Date() }).where(eq(siteSettings.sectionKey, "hero"));
            }
          } else if (key === "advantages") {
            const cur = existingMap.get("advantages") || {};
            if (cur.eyebrow === "ADDU GLOBAL ADVANTAGES") {
              await db.update(siteSettings).set({ data: value, updatedAt: /* @__PURE__ */ new Date() }).where(eq(siteSettings.sectionKey, "advantages"));
            }
          } else if (key === "process") {
            const cur = existingMap.get("process") || {};
            if (cur.heading === "Our Simple Export Process") {
              await db.update(siteSettings).set({ data: value, updatedAt: /* @__PURE__ */ new Date() }).where(eq(siteSettings.sectionKey, "process"));
            }
          } else if (key === "about") {
            const cur = existingMap.get("about") || {};
            if (!cur.missionTitle || cur.title === "Connecting India\u2019s Harvest to Global Opportunities") {
              await db.update(siteSettings).set({
                data: {
                  ...value,
                  ...cur,
                  eyebrow: value.eyebrow,
                  title: value.title,
                  missionHeading: value.missionHeading,
                  missionTitle: value.missionTitle,
                  missionText: value.missionText,
                  visionTitle: value.visionTitle,
                  visionText: value.visionText,
                  missionImage1: value.missionImage1,
                  missionImage2: value.missionImage2
                },
                updatedAt: /* @__PURE__ */ new Date()
              }).where(eq(siteSettings.sectionKey, "about"));
            }
          }
        }
      } catch (error) {
        seedingPromise = null;
        console.warn("Database unreachable \u2014 activating in-memory fallback store:", error);
        memoryFallbackActive = true;
        memoryStore.ensureSeeded();
      }
    })();
  }
  return seedingPromise;
}
async function getPublicSiteData() {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      const cats2 = memoryStore.categories.filter((c) => c.isActive).sort(
        (a, b) => a.type.localeCompare(b.type) || a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
      );
      const prods2 = memoryStore.products.filter((p) => p.isPublished).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      const pubBlogs2 = memoryStore.blogs.filter((b) => b.isPublished).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      const pubGallery2 = memoryStore.galleryItems.filter((g) => g.isPublished).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      const verifiedTestimonials2 = memoryStore.testimonials.filter((t) => t.isPublished && t.isVerified).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      const heroCfg2 = memoryStore.settings.heroConfig || {};
      const bannersEnabled2 = heroCfg2.bannersEnabled !== false;
      const activeBanners2 = bannersEnabled2 ? memoryStore.heroBanners.filter((b) => b.status === "published" && b.isEnabled).sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id) : [];
      return {
        categories: cats2,
        products: prods2,
        settings: memoryStore.settings,
        blogs: pubBlogs2,
        gallery: pubGallery2,
        galleryImages: [],
        testimonials: verifiedTestimonials2,
        banners: activeBanners2
      };
    }
    const [
      cats,
      prods,
      settingsRows,
      pubBlogs,
      pubGallery,
      pubGalleryImages,
      pubTestimonials,
      allBanners
    ] = await Promise.all([
      db.select().from(categories).where(eq(categories.isActive, true)).orderBy(asc(categories.type), asc(categories.sortOrder), asc(categories.name)),
      db.select().from(products).where(eq(products.isPublished, true)).orderBy(asc(products.sortOrder), asc(products.id)),
      db.select().from(siteSettings),
      db.select().from(blogs).where(eq(blogs.isPublished, true)).orderBy(desc(blogs.createdAt)),
      db.select().from(galleryItems).where(eq(galleryItems.isPublished, true)).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
      db.select({
        id: galleryImages.id,
        title: galleryImages.title,
        description: galleryImages.description,
        category: galleryImages.category,
        imageUrl: galleryImages.imageUrl,
        altText: galleryImages.altText,
        displayOrder: galleryImages.displayOrder,
        status: galleryImages.status,
        createdAt: galleryImages.createdAt
      }).from(galleryImages).where(eq(galleryImages.status, "Published")).orderBy(asc(galleryImages.displayOrder), desc(galleryImages.id)),
      db.select().from(testimonials).where(eq(testimonials.isPublished, true)).orderBy(desc(testimonials.createdAt)),
      db.select().from(heroBanners).orderBy(asc(heroBanners.sortOrder), asc(heroBanners.id))
    ]);
    const settings = {};
    for (const row of settingsRows) {
      settings[row.sectionKey] = row.data;
    }
    const heroCfg = settings.heroConfig || {};
    const bannersEnabled = heroCfg.bannersEnabled !== false;
    const activeBanners = bannersEnabled ? allBanners.filter((b) => b.status === "published" && b.isEnabled) : [];
    const verifiedTestimonials = pubTestimonials.filter((t) => t.isVerified);
    return {
      categories: cats,
      products: prods,
      settings,
      blogs: pubBlogs,
      gallery: pubGallery,
      galleryImages: pubGalleryImages,
      testimonials: verifiedTestimonials,
      banners: activeBanners
    };
  } catch (error) {
    console.error("getPublicSiteData error:", error);
    throw new Error("Failed to load site data.", { cause: error });
  }
}
async function getProductBySlug(slug, includeUnpublished = false) {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      const found = memoryStore.products.find((p) => p.slug === slug);
      if (!found) return null;
      if (!includeUnpublished && !found.isPublished) return null;
      return found;
    }
    const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (rows.length === 0) return null;
    if (!includeUnpublished && !rows[0].isPublished) return null;
    return rows[0];
  } catch (error) {
    console.error("getProductBySlug error:", error);
    throw new Error("Failed to load product details.", { cause: error });
  }
}
async function getBlogBySlug(slug, includeUnpublished = false) {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      const found = memoryStore.blogs.find((b) => b.slug === slug);
      if (!found) return null;
      if (!includeUnpublished && !found.isPublished) return null;
      return found;
    }
    const rows = await db.select().from(blogs).where(eq(blogs.slug, slug)).limit(1);
    if (rows.length === 0) return null;
    if (!includeUnpublished && !rows[0].isPublished) return null;
    return rows[0];
  } catch (error) {
    console.error("getBlogBySlug error:", error);
    throw new Error("Failed to load article.", { cause: error });
  }
}
async function getAdminOverview() {
  try {
    await ensureDatabaseSeeded();
    const [allProducts, allCategories, allEnquiries, recentResearch, allBlogs] = shouldUseMemoryStore() ? [
      [...memoryStore.products].sort(
        (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
      ),
      [...memoryStore.categories].sort((a, b) => a.sortOrder - b.sortOrder),
      [...memoryStore.enquiries].sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      ),
      [...memoryStore.researchLogs].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5),
      [...memoryStore.blogs].sort(
        (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
      )
    ] : await Promise.all([
      db.select().from(products).orderBy(desc(products.updatedAt)),
      db.select().from(categories).orderBy(asc(categories.sortOrder)),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
      db.select().from(researchLogs).orderBy(desc(researchLogs.createdAt)).limit(5),
      db.select().from(blogs).orderBy(desc(blogs.updatedAt))
    ]);
    const fruitCategoriesCount = allCategories.filter((c) => c.type === "fruit").length;
    const vegetableCategoriesCount = allCategories.filter(
      (c) => c.type === "vegetable"
    ).length;
    const activeProductsCount = allProducts.filter((p) => p.isPublished).length;
    const newEnquiriesCount = allEnquiries.filter((e) => e.status === "New").length;
    const unreadEnquiriesCount = allEnquiries.filter((e) => !e.isRead).length;
    const countryCounts = {};
    const statusCounts = {
      New: 0,
      Contacted: 0,
      Quoted: 0,
      Negotiation: 0,
      Converted: 0,
      Closed: 0
    };
    for (const enq of allEnquiries) {
      countryCounts[enq.country] = (countryCounts[enq.country] || 0) + 1;
      statusCounts[enq.status] = (statusCounts[enq.status] || 0) + 1;
    }
    const countriesOfInterest = Object.entries(countryCounts).map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count);
    const categoryDistribution = allCategories.map((cat) => ({
      name: cat.name,
      type: cat.type,
      count: allProducts.filter((p) => p.categoryId === cat.id).length
    }));
    return {
      stats: {
        totalProducts: allProducts.length,
        activeProducts: activeProductsCount,
        fruitProducts: allProducts.filter((p) => p.type === "fruit").length,
        vegetableProducts: allProducts.filter((p) => p.type === "vegetable").length,
        fruitCategories: fruitCategoriesCount,
        vegetableCategories: vegetableCategoriesCount,
        totalEnquiries: allEnquiries.length,
        newEnquiries: newEnquiriesCount,
        unreadEnquiries: unreadEnquiriesCount,
        uniqueCountries: countriesOfInterest.length,
        totalBlogs: allBlogs.length
      },
      countriesOfInterest,
      statusDistribution: statusCounts,
      categoryDistribution,
      recentlyUpdatedProducts: allProducts.slice(0, 6),
      recentEnquiries: allEnquiries.slice(0, 6),
      recentResearch
    };
  } catch (error) {
    console.error("getAdminOverview error:", error);
    throw new Error("Failed to load dashboard overview.", { cause: error });
  }
}
async function getAllAdminData() {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      return {
        categories: [...memoryStore.categories].sort(
          (a, b) => a.type.localeCompare(b.type) || a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
        ),
        products: [...memoryStore.products].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.id - b.id
        ),
        enquiries: [...memoryStore.enquiries].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        ),
        settings: memoryStore.settings,
        researchLogs: [...memoryStore.researchLogs].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        ),
        mediaAssets: [...memoryStore.mediaAssets].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        ),
        users: [...memoryStore.users].sort((a, b) => a.id - b.id),
        blogs: [...memoryStore.blogs].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        ),
        gallery: [...memoryStore.galleryItems].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.id - b.id
        ),
        testimonials: [...memoryStore.testimonials].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        ),
        newsletterSubscribers: [...memoryStore.newsletterSubscribers].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        ),
        banners: [...memoryStore.heroBanners].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.id - b.id
        )
      };
    }
    const [
      allCategories,
      allProducts,
      allEnquiries,
      allSettings,
      allResearch,
      allMedia,
      allUsers,
      allBlogs,
      allGallery,
      allTestimonials,
      allSubscribers,
      allBanners
    ] = await Promise.all([
      db.select().from(categories).orderBy(asc(categories.type), asc(categories.sortOrder), asc(categories.name)),
      db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)),
      db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
      db.select().from(siteSettings),
      db.select().from(researchLogs).orderBy(desc(researchLogs.createdAt)),
      db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt)),
      db.select().from(users).orderBy(asc(users.id)),
      db.select().from(blogs).orderBy(desc(blogs.createdAt)),
      db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
      db.select().from(testimonials).orderBy(desc(testimonials.createdAt)),
      db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)),
      db.select().from(heroBanners).orderBy(asc(heroBanners.sortOrder), asc(heroBanners.id))
    ]);
    const settings = {};
    for (const s of allSettings) {
      settings[s.sectionKey] = s.data;
    }
    return {
      categories: allCategories,
      products: allProducts,
      enquiries: allEnquiries,
      settings,
      researchLogs: allResearch,
      mediaAssets: allMedia,
      users: allUsers,
      blogs: allBlogs,
      gallery: allGallery,
      testimonials: allTestimonials,
      newsletterSubscribers: allSubscribers,
      banners: allBanners
    };
  } catch (error) {
    console.error("getAllAdminData error:", error);
    throw new Error("Failed to load admin records.", { cause: error });
  }
}

// src/db/mysqlQueries.ts
import crypto from "crypto";
function parseJsonField(val, fallback) {
  if (val === null || val === void 0) return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
}
function toBool(val) {
  return val === true || val === 1 || val === "1";
}
function mapUserRow(r) {
  return {
    id: Number(r.id),
    uid: String(r.uid),
    email: String(r.email),
    displayName: r.display_name ? String(r.display_name) : "",
    role: String(r.role),
    permissions: parseJsonField(r.permissions, []),
    passwordHash: r.password_hash ? String(r.password_hash) : "",
    isActive: toBool(r.is_active),
    lastLoginAt: r.last_login_at ? new Date(r.last_login_at).toISOString() : null,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapCategoryRow(r) {
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    type: r.type === "vegetable" ? "vegetable" : "fruit",
    description: r.description ? String(r.description) : "",
    sortOrder: Number(r.sort_order || 0),
    isActive: toBool(r.is_active),
    seoTitle: r.seo_title ? String(r.seo_title) : "",
    seoDescription: r.seo_description ? String(r.seo_description) : "",
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : void 0
  };
}
function mapProductRow(r) {
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    type: r.type === "vegetable" ? "vegetable" : "fruit",
    categoryId: r.category_id !== null && r.category_id !== void 0 ? Number(r.category_id) : null,
    categoryName: String(r.category_name),
    shortDescription: String(r.short_description),
    description: String(r.description),
    originCountry: String(r.origin_country || "India"),
    originRegion: String(r.origin_region || "India"),
    varieties: parseJsonField(r.varieties, []),
    packagingOptions: parseJsonField(r.packaging_options, []),
    exportDestinations: parseJsonField(r.export_destinations, []),
    specifications: parseJsonField(r.specifications, {}),
    availabilityStatus: String(r.availability_status || "In Season"),
    availableQuantity: String(r.available_quantity || "20 MT / Week"),
    unitOfMeasurement: String(r.unit_of_measurement || "MT"),
    status: String(r.status || (toBool(r.is_published) ? "Active" : "Draft")),
    showPrice: toBool(r.show_price),
    priceText: r.price_text ? String(r.price_text) : "",
    primaryImage: String(r.primary_image),
    galleryImages: parseJsonField(r.gallery_images, []),
    imageAlt: String(r.image_alt || ""),
    isPublished: toBool(r.is_published),
    isFeatured: toBool(r.is_featured),
    sortOrder: Number(r.sort_order || 0),
    seoTitle: r.seo_title ? String(r.seo_title) : "",
    seoDescription: r.seo_description ? String(r.seo_description) : "",
    seoKeywords: r.seo_keywords ? String(r.seo_keywords) : "",
    canonicalUrl: r.canonical_url ? String(r.canonical_url) : "",
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : void 0,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : void 0
  };
}
function mapBuyerRow(r) {
  return {
    id: Number(r.id),
    companyName: String(r.company_name),
    contactPerson: String(r.contact_person),
    country: String(r.country),
    city: r.city ? String(r.city) : "",
    email: String(r.email),
    whatsappNumber: r.whatsapp_number ? String(r.whatsapp_number) : "",
    website: r.website ? String(r.website) : "",
    businessType: String(r.business_type || "Importer & Wholesaler"),
    interestedProducts: parseJsonField(r.interested_products, []),
    status: String(r.status || "Active"),
    notes: r.notes ? String(r.notes) : "",
    followUpHistory: parseJsonField(
      r.follow_up_history,
      []
    ),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapEnquiryRow(r) {
  return {
    id: Number(r.id),
    enquiryReference: r.enquiry_reference ? String(r.enquiry_reference) : `ENQ-${r.id}`,
    fullName: String(r.full_name),
    companyName: String(r.company_name),
    email: String(r.email),
    whatsappNumber: String(r.whatsapp_number),
    country: String(r.country),
    productId: r.product_id !== null && r.product_id !== void 0 ? Number(r.product_id) : null,
    productName: String(r.product_name),
    requiredQuantity: String(r.required_quantity),
    targetPrice: r.target_price ? String(r.target_price) : "",
    packagingPreference: String(r.packaging_preference),
    message: r.message ? String(r.message) : "",
    status: String(r.status || "New"),
    internalNotes: r.internal_notes ? String(r.internal_notes) : "",
    followUpDate: r.follow_up_date ? String(r.follow_up_date) : "",
    source: String(r.source || "website"),
    isRead: toBool(r.is_read),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapLeadRow(r) {
  return {
    id: Number(r.id),
    name: String(r.name),
    company: r.company ? String(r.company) : "",
    email: String(r.email),
    phone: r.phone ? String(r.phone) : "",
    country: r.country ? String(r.country) : "",
    message: String(r.message),
    leadSource: String(r.lead_source || "website_contact"),
    followUpStatus: String(r.follow_up_status || "New"),
    internalNotes: r.internal_notes ? String(r.internal_notes) : "",
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapOrderRow(r) {
  return {
    id: Number(r.id),
    orderReference: String(r.order_reference),
    buyerId: r.buyer_id !== null && r.buyer_id !== void 0 ? Number(r.buyer_id) : null,
    enquiryId: r.enquiry_id !== null && r.enquiry_id !== void 0 ? Number(r.enquiry_id) : null,
    buyerName: String(r.buyer_name),
    companyName: String(r.company_name),
    products: parseJsonField(
      r.products,
      []
    ),
    quantity: String(r.quantity),
    price: Number(r.price || 0),
    currency: String(r.currency || "USD"),
    shippingDetails: parseJsonField(r.shipping_details, {}),
    paymentStatus: String(r.payment_status || "Pending"),
    orderStatus: String(r.order_status || "Confirmed"),
    notes: r.notes ? String(r.notes) : "",
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapBlogRow(r) {
  return {
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt),
    content: String(r.content),
    category: String(r.category || "Export Insights"),
    coverImage: String(r.cover_image),
    imageAlt: String(r.image_alt || ""),
    authorName: String(r.author_name || "Addu Global Export Desk"),
    readTime: String(r.read_time || "4 min read"),
    isPublished: toBool(r.is_published),
    seoTitle: r.seo_title ? String(r.seo_title) : "",
    seoDescription: r.seo_description ? String(r.seo_description) : "",
    seoKeywords: r.seo_keywords ? String(r.seo_keywords) : "",
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapGalleryRow(r) {
  return {
    id: Number(r.id),
    title: String(r.title),
    category: String(r.category || "Export Showcase"),
    caption: String(r.caption || ""),
    imageUrl: String(r.image_url),
    imageAlt: String(r.image_alt || ""),
    sortOrder: Number(r.sort_order || 0),
    isPublished: toBool(r.is_published),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapPublicGalleryImageRow(r) {
  return {
    id: Number(r.id),
    title: String(r.title),
    description: r.description ? String(r.description) : "",
    category: String(r.category || "Products"),
    imageUrl: String(r.image_url),
    altText: r.alt_text ? String(r.alt_text) : String(r.title),
    displayOrder: Number(r.display_order || 0),
    status: String(r.status || "Draft"),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapAdminGalleryImageRow(r) {
  return {
    ...mapPublicGalleryImageRow(r),
    fileName: String(r.file_name),
    filePath: String(r.file_path),
    fileSize: Number(r.file_size || 0),
    mimeType: String(r.mime_type || "image/jpeg"),
    uploadedBy: r.uploaded_by !== null && r.uploaded_by !== void 0 ? Number(r.uploaded_by) : null,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapTestimonialRow(r) {
  return {
    id: Number(r.id),
    clientName: String(r.client_name),
    role: String(r.role || ""),
    company: String(r.company),
    country: String(r.country),
    quote: String(r.quote),
    isVerified: toBool(r.is_verified),
    isPublished: toBool(r.is_published),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
function mapBannerRow(r) {
  return {
    id: Number(r.id),
    eyebrow: String(r.eyebrow),
    headline: String(r.headline),
    supportingHeadline: String(r.supporting_headline),
    description: String(r.description),
    serviceLabel: String(r.service_label),
    corridorLabel: String(r.corridor_label),
    desktopImage: String(r.desktop_image),
    mobileImage: String(r.mobile_image || ""),
    imagePosition: String(r.image_position || "center center"),
    overlayOpacity: Number(r.overlay_opacity ?? 64),
    overlayColor: String(r.overlay_color || "#0B4654"),
    primaryCtaText: String(r.primary_cta_text),
    primaryCtaUrl: String(r.primary_cta_url),
    secondaryCtaText: String(r.secondary_cta_text),
    secondaryCtaUrl: String(r.secondary_cta_url),
    whatsappNumber: String(r.whatsapp_number),
    status: r.status === "draft" ? "draft" : "published",
    isEnabled: toBool(r.is_enabled),
    sortOrder: Number(r.sort_order || 0),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : void 0,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : void 0
  };
}
var mysqlSeedPromise = null;
var mysqlAuthSchemaVerified = false;
async function ensureMysqlAuthSchemaReady() {
  if (mysqlAuthSchemaVerified) return;
  const existingCols = await mysqlQuery(
    `SELECT TABLE_NAME, COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME IN ('users', 'login_activity', 'gallery_images')`
  );
  const colsByTable = /* @__PURE__ */ new Map();
  for (const row of existingCols) {
    const tbl = String(row.TABLE_NAME).toLowerCase();
    if (!colsByTable.has(tbl)) colsByTable.set(tbl, /* @__PURE__ */ new Set());
    colsByTable.get(tbl).add(String(row.COLUMN_NAME).toLowerCase());
  }
  const userCols = colsByTable.get("users");
  const requiredUserCols = [
    "id",
    "uid",
    "email",
    "display_name",
    "role",
    "permissions",
    "password_hash",
    "is_active",
    "last_login_at"
  ];
  const missingUserCols = userCols ? requiredUserCols.filter((c) => !userCols.has(c)) : requiredUserCols;
  const hasLoginActivity = colsByTable.has("login_activity");
  const hasGalleryImages = colsByTable.has("gallery_images");
  if (missingUserCols.length === 0 && hasLoginActivity && hasGalleryImages) {
    mysqlAuthSchemaVerified = true;
    return;
  }
  if (!userCols) {
    await mysqlExecute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        uid VARCHAR(128) NOT NULL,
        email VARCHAR(190) NOT NULL,
        display_name VARCHAR(160) DEFAULT '',
        role VARCHAR(40) NOT NULL DEFAULT 'viewer',
        permissions JSON NOT NULL,
        password_hash VARCHAR(255) DEFAULT '',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        last_login_at TIMESTAMP NULL DEFAULT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_users_uid (uid),
        UNIQUE KEY uq_users_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  } else if (missingUserCols.length > 0) {
    if (!userCols.has("display_name")) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN display_name VARCHAR(160) DEFAULT ''`);
    }
    if (!userCols.has("role")) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN role VARCHAR(40) NOT NULL DEFAULT 'viewer'`);
    }
    if (!userCols.has("permissions")) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN permissions JSON NULL`);
      await mysqlExecute(`UPDATE users SET permissions = JSON_ARRAY() WHERE permissions IS NULL`);
    }
    if (!userCols.has("password_hash")) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) DEFAULT ''`);
    }
    if (!userCols.has("is_active")) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1`);
    }
    if (!userCols.has("last_login_at")) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP NULL DEFAULT NULL`);
    }
  }
  if (!hasLoginActivity) {
    await mysqlExecute(`
      CREATE TABLE IF NOT EXISTS login_activity (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id INT UNSIGNED NULL,
        email VARCHAR(190) NOT NULL,
        status VARCHAR(40) NOT NULL DEFAULT 'success',
        ip_address VARCHAR(64) DEFAULT '',
        user_agent VARCHAR(255) DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_login_activity_user (user_id),
        KEY idx_login_activity_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }
  if (!hasGalleryImages) {
    await mysqlExecute(`
      CREATE TABLE IF NOT EXISTS gallery_images (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        title VARCHAR(190) NOT NULL,
        description TEXT NULL,
        category VARCHAR(120) NOT NULL DEFAULT 'Products',
        file_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(512) NOT NULL,
        image_url VARCHAR(512) NOT NULL,
        alt_text VARCHAR(255) NOT NULL DEFAULT '',
        file_size INT UNSIGNED NOT NULL DEFAULT 0,
        mime_type VARCHAR(80) NOT NULL DEFAULT 'image/jpeg',
        display_order INT NOT NULL DEFAULT 0,
        status VARCHAR(32) NOT NULL DEFAULT 'Draft',
        uploaded_by INT UNSIGNED NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_gallery_images_status_order (status, display_order, id),
        KEY idx_gallery_images_category (category),
        KEY idx_gallery_images_uploaded_by (uploaded_by)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }
  mysqlAuthSchemaVerified = true;
}
async function mysqlEnsureSeeded() {
  if (!mysqlSeedPromise) {
    mysqlSeedPromise = (async () => {
      try {
        await ensureMysqlAuthSchemaReady();
        const existingCats = await mysqlQuery("SELECT id, slug, name FROM categories");
        const catMap = /* @__PURE__ */ new Map();
        if (existingCats.length === 0) {
          for (const c of SEED_CATEGORIES) {
            await mysqlExecute(
              `INSERT IGNORE INTO categories (name, slug, type, description, sort_order, is_active, seo_title, seo_description)
               VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
              [c.name, c.slug, c.type, c.description, c.sortOrder, c.seoTitle, c.seoDescription]
            );
          }
          const reloaded = await mysqlQuery("SELECT id, slug, name FROM categories");
          for (const c of reloaded) catMap.set(String(c.slug), { id: Number(c.id), name: String(c.name) });
        } else {
          for (const c of existingCats) catMap.set(String(c.slug), { id: Number(c.id), name: String(c.name) });
        }
        const existingProds = await mysqlQuery(
          "SELECT id, slug, primary_image, gallery_images FROM products"
        );
        if (existingProds.length === 0) {
          for (const p of SEED_PRODUCTS) {
            const cat = catMap.get(p.categorySlug);
            await mysqlExecute(
              `INSERT IGNORE INTO products (
                name, slug, type, category_id, category_name, short_description, description,
                origin_country, origin_region, varieties, packaging_options, export_destinations,
                specifications, availability_status, available_quantity, unit_of_measurement, status,
                show_price, price_text, primary_image, gallery_images, image_alt, is_published,
                is_featured, sort_order, seo_title, seo_description, seo_keywords, canonical_url
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active', 0, '', ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
              [
                p.name,
                p.slug,
                p.type,
                cat?.id ?? null,
                cat?.name ?? p.categorySlug,
                p.shortDescription,
                p.description,
                p.originCountry,
                p.originRegion,
                JSON.stringify(p.varieties),
                JSON.stringify(p.packagingOptions),
                JSON.stringify(p.exportDestinations),
                JSON.stringify(p.specifications),
                p.availabilityStatus,
                "20 MT / Week",
                "MT",
                p.primaryImage,
                JSON.stringify(p.galleryImages),
                p.imageAlt,
                p.isFeatured ? 1 : 0,
                p.sortOrder,
                p.seoTitle,
                p.seoDescription,
                p.seoKeywords,
                `/products/${p.slug}`
              ]
            );
          }
        } else {
          const seedBySlug = new Map(SEED_PRODUCTS.map((sp) => [sp.slug, sp]));
          for (const existing of existingProds) {
            const seedMatch = seedBySlug.get(String(existing.slug));
            if (!seedMatch) continue;
            const curPrimary = String(existing.primary_image || "").trim();
            const needsPrimaryUpgrade = !curPrimary || curPrimary.startsWith("botanical:") || LEGACY_SHARED_PRODUCT_IMAGES.has(curPrimary);
            const curGallery = parseJsonField(existing.gallery_images, []);
            const hasLegacyGallery = curGallery.some(
              (img) => !img || img.startsWith("botanical:") || LEGACY_SHARED_PRODUCT_IMAGES.has(img)
            );
            if (needsPrimaryUpgrade || hasLegacyGallery) {
              const cleanedGallery = needsPrimaryUpgrade ? seedMatch.galleryImages : curGallery.filter(
                (img) => Boolean(img) && !img.startsWith("botanical:") && !LEGACY_SHARED_PRODUCT_IMAGES.has(img)
              );
              await mysqlExecute(
                `UPDATE products
                 SET primary_image = ?, gallery_images = ?, image_alt = COALESCE(NULLIF(?, ''), image_alt)
                 WHERE id = ?`,
                [
                  needsPrimaryUpgrade ? seedMatch.primaryImage : curPrimary,
                  JSON.stringify(cleanedGallery.length > 0 ? cleanedGallery : seedMatch.galleryImages),
                  needsPrimaryUpgrade ? seedMatch.imageAlt : "",
                  Number(existing.id)
                ]
              );
            }
          }
        }
        const existingBlogs = await mysqlQuery("SELECT id FROM blogs LIMIT 1");
        if (existingBlogs.length === 0) {
          for (const b of SEED_BLOGS) {
            await mysqlExecute(
              `INSERT IGNORE INTO blogs (title, slug, excerpt, content, category, cover_image, image_alt, author_name, read_time, is_published, seo_title, seo_description, seo_keywords)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
              [
                b.title,
                b.slug,
                b.excerpt,
                b.content,
                b.category,
                b.coverImage,
                b.imageAlt,
                b.authorName,
                b.readTime,
                b.seoTitle,
                b.seoDescription,
                b.seoKeywords
              ]
            );
          }
        }
        const existingGallery = await mysqlQuery("SELECT id FROM gallery_items LIMIT 1");
        if (existingGallery.length === 0) {
          for (const g of SEED_GALLERY) {
            await mysqlExecute(
              `INSERT INTO gallery_items (title, category, caption, image_url, image_alt, sort_order, is_published)
               VALUES (?, ?, ?, ?, ?, ?, 1)`,
              [g.title, g.category, g.caption, g.imageUrl, g.imageAlt, g.sortOrder]
            );
          }
        }
        const existingBanners = await mysqlQuery("SELECT id FROM hero_banners LIMIT 1");
        if (existingBanners.length === 0) {
          for (const b of SEED_HERO_BANNERS) {
            await mysqlExecute(
              `INSERT INTO hero_banners (eyebrow, headline, supporting_headline, description, service_label, corridor_label, desktop_image, mobile_image, image_position, overlay_opacity, overlay_color, primary_cta_text, primary_cta_url, secondary_cta_text, secondary_cta_url, whatsapp_number, status, is_enabled, sort_order)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                b.eyebrow,
                b.headline,
                b.supportingHeadline,
                b.description,
                b.serviceLabel,
                b.corridorLabel,
                b.desktopImage,
                b.mobileImage,
                b.imagePosition,
                b.overlayOpacity,
                b.overlayColor,
                b.primaryCtaText,
                b.primaryCtaUrl,
                b.secondaryCtaText,
                b.secondaryCtaUrl,
                b.whatsappNumber,
                b.status,
                b.isEnabled ? 1 : 0,
                b.sortOrder
              ]
            );
          }
        }
        const existingSettings = await mysqlQuery("SELECT section_key, data FROM site_settings");
        const settingsMap = new Map(
          existingSettings.map((s) => [
            String(s.section_key),
            parseJsonField(s.data, {})
          ])
        );
        for (const [k, v] of Object.entries(SEED_SITE_SETTINGS)) {
          if (!settingsMap.has(k)) {
            await mysqlExecute(
              "INSERT IGNORE INTO site_settings (section_key, data) VALUES (?, ?)",
              [k, JSON.stringify(v)]
            );
          } else if (k === "contact") {
            const cur = settingsMap.get("contact") || {};
            const resolvedEmail = resolveCompanyEmail(cur.email);
            if (cur.email !== resolvedEmail) {
              await mysqlExecute(
                "UPDATE site_settings SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE section_key = ?",
                [JSON.stringify({ ...v, ...cur, email: resolvedEmail }), "contact"]
              );
            }
          }
        }
      } catch (err) {
        mysqlSeedPromise = null;
        throw err;
      }
    })();
  }
  return mysqlSeedPromise;
}
async function mysqlGetPublicSiteData() {
  await mysqlEnsureSeeded();
  const [cats, prods, settingsRows, pubBlogs, pubGallery, pubGalleryImages, pubTestimonials, allBanners] = await Promise.all([
    mysqlQuery("SELECT * FROM categories WHERE is_active = 1 ORDER BY type ASC, sort_order ASC, name ASC"),
    mysqlQuery("SELECT * FROM products WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"),
    mysqlQuery("SELECT section_key, data FROM site_settings"),
    mysqlQuery("SELECT * FROM blogs WHERE is_published = 1 ORDER BY created_at DESC"),
    mysqlQuery("SELECT * FROM gallery_items WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"),
    mysqlQuery("SELECT * FROM gallery_images WHERE status = 'Published' ORDER BY display_order ASC, id DESC"),
    mysqlQuery("SELECT * FROM testimonials WHERE is_published = 1 AND is_verified = 1 ORDER BY created_at DESC"),
    mysqlQuery("SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC")
  ]);
  const settings = {};
  for (const s of settingsRows) {
    settings[String(s.section_key)] = parseJsonField(s.data, {});
  }
  const heroCfg = settings.heroConfig || {};
  const bannersEnabled = heroCfg.bannersEnabled !== false;
  const mappedBanners = allBanners.map(mapBannerRow);
  return {
    categories: cats.map(mapCategoryRow),
    products: prods.map(mapProductRow),
    settings,
    blogs: pubBlogs.map(mapBlogRow),
    gallery: pubGallery.map(mapGalleryRow),
    galleryImages: pubGalleryImages.map(mapPublicGalleryImageRow),
    testimonials: pubTestimonials.map(mapTestimonialRow),
    banners: bannersEnabled ? mappedBanners.filter((b) => b.status === "published" && b.isEnabled) : []
  };
}
async function mysqlGetProductBySlug(slug, includeUnpublished = false) {
  await mysqlEnsureSeeded();
  const rows = await mysqlQuery("SELECT * FROM products WHERE slug = ? LIMIT 1", [slug]);
  if (rows.length === 0) return null;
  const prod = mapProductRow(rows[0]);
  if (!includeUnpublished && !prod.isPublished) return null;
  return prod;
}
async function mysqlGetBlogBySlug(slug, includeUnpublished = false) {
  await mysqlEnsureSeeded();
  const rows = await mysqlQuery("SELECT * FROM blogs WHERE slug = ? LIMIT 1", [slug]);
  if (rows.length === 0) return null;
  const blog = mapBlogRow(rows[0]);
  if (!includeUnpublished && !blog.isPublished) return null;
  return blog;
}
async function mysqlHasConfiguredAdmin() {
  await ensureMysqlAuthSchemaReady();
  const rows = await mysqlQuery(
    "SELECT id FROM users WHERE password_hash IS NOT NULL AND password_hash <> '' AND is_active = 1 LIMIT 1"
  );
  return rows.length > 0;
}
async function mysqlSetupInitialAdmin(email, displayName, passwordHash) {
  await ensureMysqlAuthSchemaReady();
  const cleanEmail = email.trim().toLowerCase();
  const existing = await mysqlQuery("SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1", [cleanEmail]);
  if (existing.length > 0) {
    await mysqlExecute(
      `UPDATE users SET display_name = ?, role = 'super_admin', permissions = ?, password_hash = ?, is_active = 1, last_login_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [displayName || existing[0].display_name || "Administrator", JSON.stringify(["*"]), passwordHash, existing[0].id]
    );
    const reloaded = await mysqlQuery("SELECT * FROM users WHERE id = ? LIMIT 1", [existing[0].id]);
    return mapUserRow(reloaded[0]);
  }
  const uid = `admin-${crypto.randomUUID()}`;
  const res = await mysqlExecute(
    `INSERT INTO users (uid, email, display_name, role, permissions, password_hash, is_active, last_login_at)
     VALUES (?, ?, ?, 'super_admin', ?, ?, 1, CURRENT_TIMESTAMP)`,
    [uid, cleanEmail, displayName || "Super Admin", JSON.stringify(["*"]), passwordHash]
  );
  const created = await mysqlQuery("SELECT * FROM users WHERE id = ? LIMIT 1", [res.insertId]);
  return mapUserRow(created[0]);
}
async function mysqlGetUserByEmail(email) {
  await ensureMysqlAuthSchemaReady();
  const rows = await mysqlQuery("SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1", [email.trim().toLowerCase()]);
  return rows.length > 0 ? mapUserRow(rows[0]) : null;
}
async function mysqlGetUserById(id) {
  await ensureMysqlAuthSchemaReady();
  const rows = await mysqlQuery("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  return rows.length > 0 ? mapUserRow(rows[0]) : null;
}
async function mysqlCreateUser(input) {
  await ensureMysqlAuthSchemaReady();
  const cleanEmail = input.email.trim().toLowerCase();
  const uid = `user-${crypto.randomUUID()}`;
  const res = await mysqlExecute(
    `INSERT INTO users (uid, email, display_name, role, permissions, password_hash, is_active)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [uid, cleanEmail, input.displayName, input.role, JSON.stringify(input.permissions), input.passwordHash]
  );
  const rows = await mysqlQuery("SELECT * FROM users WHERE id = ? LIMIT 1", [res.insertId]);
  return mapUserRow(rows[0]);
}
async function mysqlUpdateUser(id, input) {
  await ensureMysqlAuthSchemaReady();
  const existing = await mysqlQuery("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  if (existing.length === 0) return null;
  const cur = mapUserRow(existing[0]);
  await mysqlExecute(
    `UPDATE users SET role = ?, is_active = ?, display_name = ?, password_hash = ?, permissions = ? WHERE id = ?`,
    [
      input.role !== void 0 ? input.role : cur.role,
      input.isActive !== void 0 ? input.isActive ? 1 : 0 : cur.isActive ? 1 : 0,
      input.displayName !== void 0 ? input.displayName : cur.displayName,
      input.passwordHash !== void 0 ? input.passwordHash : cur.passwordHash,
      JSON.stringify(input.permissions !== void 0 ? input.permissions : cur.permissions),
      id
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  return mapUserRow(rows[0]);
}
async function mysqlUpdateLastLogin(userId) {
  await mysqlExecute("UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?", [userId]);
}
async function mysqlRecordLoginActivity(input) {
  await mysqlExecute(
    `INSERT INTO login_activity (user_id, email, status, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)`,
    [
      input.userId ?? null,
      input.email.toLowerCase(),
      input.status,
      (input.ipAddress || "").slice(0, 64),
      (input.userAgent || "").slice(0, 255)
    ]
  );
}
async function mysqlCreateEnquiry(input) {
  await mysqlEnsureSeeded();
  const ref = `ENQ-${(/* @__PURE__ */ new Date()).getFullYear()}-${crypto.randomInt(1e3, 9999)}`;
  const res = await mysqlExecute(
    `INSERT INTO enquiries (enquiry_reference, full_name, company_name, email, whatsapp_number, country, product_id, product_name, required_quantity, target_price, packaging_preference, message, status, source, is_read)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, 0)`,
    [
      ref,
      input.fullName,
      input.companyName,
      input.email,
      input.whatsappNumber,
      input.country,
      input.productId ?? null,
      input.productName,
      input.requiredQuantity,
      input.targetPrice || "",
      input.packagingPreference,
      input.message || "",
      input.source || "website"
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM enquiries WHERE id = ? LIMIT 1", [res.insertId]);
  return mapEnquiryRow(rows[0]);
}
async function mysqlConvertEnquiryToOrder(enquiryId, input) {
  return withMysqlTransaction(async (conn) => {
    const [enqRows] = await conn.execute(
      "SELECT * FROM enquiries WHERE id = ? LIMIT 1 FOR UPDATE",
      [enquiryId]
    );
    if (enqRows.length === 0) {
      throw new Error("Enquiry not found.");
    }
    const enq = mapEnquiryRow(enqRows[0]);
    const [existingBuyers] = await conn.execute(
      "SELECT * FROM buyers WHERE LOWER(email) = LOWER(?) LIMIT 1",
      [enq.email]
    );
    let buyerId;
    if (existingBuyers.length > 0) {
      buyerId = Number(existingBuyers[0].id);
    } else {
      const [buyerInsert] = await conn.execute(
        `INSERT INTO buyers (company_name, contact_person, country, city, email, whatsapp_number, business_type, interested_products, status, notes, follow_up_history)
         VALUES (?, ?, ?, '', ?, ?, 'Importer & Wholesaler', ?, 'Active', ?, ?)`,
        [
          enq.companyName,
          enq.fullName,
          enq.country,
          enq.email,
          enq.whatsappNumber,
          JSON.stringify([enq.productName]),
          `Created automatically from enquiry ${enq.enquiryReference}`,
          JSON.stringify([{ date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), note: `Converted from ${enq.enquiryReference}` }])
        ]
      );
      buyerId = Number(buyerInsert.insertId);
    }
    const orderRef = `ORD-${(/* @__PURE__ */ new Date()).getFullYear()}-${crypto.randomInt(1e4, 99999)}`;
    const qty = input.quantity?.trim() || enq.requiredQuantity;
    const productsJson = JSON.stringify([{ name: enq.productName, quantity: qty, unitPrice: input.price }]);
    const shippingJson = JSON.stringify(input.shippingDetails || { mode: "Air / Sea Reefer", portOfDischarge: enq.country });
    const [orderInsert] = await conn.execute(
      `INSERT INTO export_orders (order_reference, buyer_id, enquiry_id, buyer_name, company_name, products, quantity, price, currency, shipping_details, payment_status, order_status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderRef,
        buyerId,
        enquiryId,
        enq.fullName,
        enq.companyName,
        productsJson,
        qty,
        Number(input.price) || 0,
        input.currency || "USD",
        shippingJson,
        input.paymentStatus || "Pending",
        input.orderStatus || "Confirmed",
        input.notes || `Converted from enquiry ${enq.enquiryReference}`
      ]
    );
    await conn.execute(
      `UPDATE enquiries SET status = 'Converted', is_read = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [enquiryId]
    );
    const [createdOrders] = await conn.execute(
      "SELECT * FROM export_orders WHERE id = ? LIMIT 1",
      [orderInsert.insertId]
    );
    return mapOrderRow(createdOrders[0]);
  });
}
async function mysqlGetDashboardOverview() {
  await mysqlEnsureSeeded();
  const [
    allProducts,
    allCategories,
    allEnquiries,
    recentResearch,
    allBlogs,
    allBuyers,
    allOrders,
    allLeads,
    recentLogins
  ] = await Promise.all([
    mysqlQuery("SELECT * FROM products ORDER BY updated_at DESC"),
    mysqlQuery("SELECT * FROM categories ORDER BY sort_order ASC"),
    mysqlQuery("SELECT * FROM enquiries ORDER BY created_at DESC"),
    mysqlQuery("SELECT * FROM research_logs ORDER BY created_at DESC LIMIT 5"),
    mysqlQuery("SELECT * FROM blogs ORDER BY updated_at DESC"),
    mysqlQuery("SELECT id, country, status FROM buyers"),
    mysqlQuery("SELECT id, price, order_status, payment_status FROM export_orders"),
    mysqlQuery("SELECT id, follow_up_status FROM contact_leads"),
    mysqlQuery("SELECT id, email, status, ip_address, created_at FROM login_activity ORDER BY created_at DESC LIMIT 10")
  ]);
  const mappedProducts = allProducts.map(mapProductRow);
  const mappedCategories = allCategories.map(mapCategoryRow);
  const mappedEnquiries = allEnquiries.map(mapEnquiryRow);
  const countryCounts = {};
  const statusCounts = {
    New: 0,
    Contacted: 0,
    Quoted: 0,
    Negotiation: 0,
    Converted: 0,
    Closed: 0
  };
  for (const enq of mappedEnquiries) {
    countryCounts[enq.country] = (countryCounts[enq.country] || 0) + 1;
    statusCounts[enq.status] = (statusCounts[enq.status] || 0) + 1;
  }
  const totalOrderValue = allOrders.reduce((sum, o) => sum + Number(o.price || 0), 0);
  return {
    stats: {
      totalProducts: mappedProducts.length,
      activeProducts: mappedProducts.filter((p) => p.isPublished).length,
      fruitProducts: mappedProducts.filter((p) => p.type === "fruit").length,
      vegetableProducts: mappedProducts.filter((p) => p.type === "vegetable").length,
      fruitCategories: mappedCategories.filter((c) => c.type === "fruit").length,
      vegetableCategories: mappedCategories.filter((c) => c.type === "vegetable").length,
      totalEnquiries: mappedEnquiries.length,
      newEnquiries: mappedEnquiries.filter((e) => e.status === "New").length,
      unreadEnquiries: mappedEnquiries.filter((e) => !e.isRead).length,
      uniqueCountries: Object.keys(countryCounts).length,
      totalBlogs: allBlogs.length,
      totalBuyers: allBuyers.length,
      totalOrders: allOrders.length,
      totalOrderValue,
      totalLeads: allLeads.length
    },
    countriesOfInterest: Object.entries(countryCounts).map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count),
    statusDistribution: statusCounts,
    categoryDistribution: mappedCategories.map((cat) => ({
      name: cat.name,
      type: cat.type,
      count: mappedProducts.filter((p) => p.categoryId === cat.id).length
    })),
    recentlyUpdatedProducts: mappedProducts.slice(0, 6),
    recentEnquiries: mappedEnquiries.slice(0, 6),
    recentResearch: recentResearch.map((r) => ({
      ...r,
      verifiedFacts: parseJsonField(r.verified_facts, []),
      aiSuggestions: parseJsonField(r.ai_suggestions, []),
      extractedProduct: parseJsonField(r.extracted_product, {}),
      keywords: parseJsonField(r.keywords, []),
      sources: parseJsonField(r.sources, [])
    })),
    recentLogins: recentLogins.map((l) => ({
      id: Number(l.id),
      email: String(l.email),
      status: String(l.status),
      ipAddress: l.ip_address ? String(l.ip_address) : "",
      createdAt: l.created_at ? new Date(l.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
    }))
  };
}
async function mysqlGetAllAdminData() {
  await mysqlEnsureSeeded();
  const [
    allCategories,
    allProducts,
    allEnquiries,
    allSettings,
    allResearch,
    allMedia,
    allUsers,
    allBlogs,
    allGallery,
    allGalleryImages,
    allTestimonials,
    allSubscribers,
    allBanners,
    allBuyers,
    allOrders,
    allLeads
  ] = await Promise.all([
    mysqlQuery("SELECT * FROM categories ORDER BY type ASC, sort_order ASC, name ASC"),
    mysqlQuery("SELECT * FROM products ORDER BY sort_order ASC, id ASC"),
    mysqlQuery("SELECT * FROM enquiries ORDER BY created_at DESC"),
    mysqlQuery("SELECT section_key, data FROM site_settings"),
    mysqlQuery("SELECT * FROM research_logs ORDER BY created_at DESC"),
    mysqlQuery("SELECT * FROM media_assets ORDER BY created_at DESC"),
    mysqlQuery("SELECT id, uid, email, display_name, role, permissions, is_active, last_login_at, created_at, updated_at FROM users ORDER BY id ASC"),
    mysqlQuery("SELECT * FROM blogs ORDER BY created_at DESC"),
    mysqlQuery("SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC"),
    mysqlQuery("SELECT * FROM gallery_images ORDER BY display_order ASC, id DESC"),
    mysqlQuery("SELECT * FROM testimonials ORDER BY created_at DESC"),
    mysqlQuery("SELECT * FROM newsletter_subscribers ORDER BY created_at DESC"),
    mysqlQuery("SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC"),
    mysqlQuery("SELECT * FROM buyers ORDER BY updated_at DESC, id DESC"),
    mysqlQuery("SELECT * FROM export_orders ORDER BY created_at DESC, id DESC"),
    mysqlQuery("SELECT * FROM contact_leads ORDER BY created_at DESC, id DESC")
  ]);
  const settings = {};
  for (const s of allSettings) {
    settings[String(s.section_key)] = parseJsonField(s.data, {});
  }
  return {
    categories: allCategories.map(mapCategoryRow),
    products: allProducts.map(mapProductRow),
    enquiries: allEnquiries.map(mapEnquiryRow),
    settings,
    researchLogs: allResearch.map((r) => ({
      id: Number(r.id),
      prompt: String(r.prompt),
      summary: String(r.summary),
      verifiedFacts: parseJsonField(r.verified_facts, []),
      aiSuggestions: parseJsonField(r.ai_suggestions, []),
      extractedProduct: parseJsonField(r.extracted_product, {}),
      seoTitle: String(r.seo_title || ""),
      seoDescription: String(r.seo_description || ""),
      keywords: parseJsonField(r.keywords, []),
      sources: parseJsonField(r.sources, []),
      createdByUid: r.created_by_uid ? String(r.created_by_uid) : "",
      convertedProductId: r.converted_product_id ? Number(r.converted_product_id) : null,
      convertedBlogId: r.converted_blog_id ? Number(r.converted_blog_id) : null,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
    })),
    mediaAssets: allMedia.map((m) => ({
      id: Number(m.id),
      filename: String(m.filename),
      url: String(m.url),
      mimeType: String(m.mime_type),
      sizeBytes: Number(m.size_bytes),
      altText: m.alt_text ? String(m.alt_text) : "",
      createdAt: m.created_at ? new Date(m.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
    })),
    users: allUsers.map(mapUserRow),
    blogs: allBlogs.map(mapBlogRow),
    gallery: allGallery.map(mapGalleryRow),
    galleryImages: allGalleryImages.map(mapAdminGalleryImageRow),
    testimonials: allTestimonials.map(mapTestimonialRow),
    newsletterSubscribers: allSubscribers.map((s) => ({
      id: Number(s.id),
      email: String(s.email),
      createdAt: s.created_at ? new Date(s.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
    })),
    banners: allBanners.map(mapBannerRow),
    buyers: allBuyers.map(mapBuyerRow),
    orders: allOrders.map(mapOrderRow),
    leads: allLeads.map(mapLeadRow)
  };
}
async function mysqlListBuyers(params) {
  const where = [];
  const args = [];
  if (params.status && params.status !== "all") {
    where.push("status = ?");
    args.push(params.status);
  }
  if (params.country && params.country !== "all") {
    where.push("country = ?");
    args.push(params.country);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push("(LOWER(company_name) LIKE ? OR LOWER(contact_person) LIKE ? OR LOWER(email) LIKE ? OR LOWER(country) LIKE ?)");
    args.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const offset = Math.max(0, ((params.page || 1) - 1) * limit);
  const countRows = await mysqlQuery(`SELECT COUNT(*) AS cnt FROM buyers ${whereSql}`, args);
  const rows = await mysqlQuery(
    `SELECT * FROM buyers ${whereSql} ORDER BY updated_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`,
    args
  );
  return {
    items: rows.map(mapBuyerRow),
    total: Number(countRows[0]?.cnt || 0),
    page: params.page || 1,
    limit
  };
}
async function mysqlCreateBuyer(b) {
  const res = await mysqlExecute(
    `INSERT INTO buyers (company_name, contact_person, country, city, email, whatsapp_number, website, business_type, interested_products, status, notes, follow_up_history)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(b.companyName).trim(),
      String(b.contactPerson).trim(),
      String(b.country).trim(),
      String(b.city || "").trim(),
      String(b.email).trim().toLowerCase(),
      String(b.whatsappNumber || "").trim(),
      String(b.website || "").trim(),
      String(b.businessType || "Importer & Wholesaler").trim(),
      JSON.stringify(Array.isArray(b.interestedProducts) ? b.interestedProducts : []),
      String(b.status || "Active"),
      String(b.notes || ""),
      JSON.stringify(Array.isArray(b.followUpHistory) ? b.followUpHistory : [])
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM buyers WHERE id = ? LIMIT 1", [res.insertId]);
  return mapBuyerRow(rows[0]);
}
async function mysqlUpdateBuyer(id, b) {
  const existing = await mysqlQuery("SELECT * FROM buyers WHERE id = ? LIMIT 1", [id]);
  if (existing.length === 0) return null;
  const cur = mapBuyerRow(existing[0]);
  await mysqlExecute(
    `UPDATE buyers SET company_name = ?, contact_person = ?, country = ?, city = ?, email = ?, whatsapp_number = ?, website = ?, business_type = ?, interested_products = ?, status = ?, notes = ?, follow_up_history = ? WHERE id = ?`,
    [
      b.companyName !== void 0 ? String(b.companyName).trim() : cur.companyName,
      b.contactPerson !== void 0 ? String(b.contactPerson).trim() : cur.contactPerson,
      b.country !== void 0 ? String(b.country).trim() : cur.country,
      b.city !== void 0 ? String(b.city).trim() : cur.city,
      b.email !== void 0 ? String(b.email).trim().toLowerCase() : cur.email,
      b.whatsappNumber !== void 0 ? String(b.whatsappNumber).trim() : cur.whatsappNumber,
      b.website !== void 0 ? String(b.website).trim() : cur.website,
      b.businessType !== void 0 ? String(b.businessType).trim() : cur.businessType,
      JSON.stringify(Array.isArray(b.interestedProducts) ? b.interestedProducts : cur.interestedProducts),
      b.status !== void 0 ? String(b.status) : cur.status,
      b.notes !== void 0 ? String(b.notes) : cur.notes,
      JSON.stringify(Array.isArray(b.followUpHistory) ? b.followUpHistory : cur.followUpHistory),
      id
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM buyers WHERE id = ? LIMIT 1", [id]);
  return mapBuyerRow(rows[0]);
}
async function mysqlDeleteBuyer(id) {
  await mysqlExecute("DELETE FROM buyers WHERE id = ?", [id]);
}
async function mysqlListOrders(params) {
  const where = [];
  const args = [];
  if (params.orderStatus && params.orderStatus !== "all") {
    where.push("order_status = ?");
    args.push(params.orderStatus);
  }
  if (params.paymentStatus && params.paymentStatus !== "all") {
    where.push("payment_status = ?");
    args.push(params.paymentStatus);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push("(LOWER(order_reference) LIKE ? OR LOWER(buyer_name) LIKE ? OR LOWER(company_name) LIKE ?)");
    args.push(q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const offset = Math.max(0, ((params.page || 1) - 1) * limit);
  const countRows = await mysqlQuery(`SELECT COUNT(*) AS cnt FROM export_orders ${whereSql}`, args);
  const rows = await mysqlQuery(
    `SELECT * FROM export_orders ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`,
    args
  );
  return {
    items: rows.map(mapOrderRow),
    total: Number(countRows[0]?.cnt || 0),
    page: params.page || 1,
    limit
  };
}
async function mysqlCreateOrder(o) {
  const ref = String(o.orderReference || `ORD-${(/* @__PURE__ */ new Date()).getFullYear()}-${crypto.randomInt(1e4, 99999)}`);
  const res = await mysqlExecute(
    `INSERT INTO export_orders (order_reference, buyer_id, enquiry_id, buyer_name, company_name, products, quantity, price, currency, shipping_details, payment_status, order_status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ref,
      o.buyerId ? Number(o.buyerId) : null,
      o.enquiryId ? Number(o.enquiryId) : null,
      String(o.buyerName).trim(),
      String(o.companyName).trim(),
      JSON.stringify(Array.isArray(o.products) ? o.products : []),
      String(o.quantity).trim(),
      Number(o.price) || 0,
      String(o.currency || "USD").trim(),
      JSON.stringify(o.shippingDetails && typeof o.shippingDetails === "object" ? o.shippingDetails : {}),
      String(o.paymentStatus || "Pending"),
      String(o.orderStatus || "Confirmed"),
      String(o.notes || "")
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM export_orders WHERE id = ? LIMIT 1", [res.insertId]);
  return mapOrderRow(rows[0]);
}
async function mysqlUpdateOrder(id, o) {
  const existing = await mysqlQuery("SELECT * FROM export_orders WHERE id = ? LIMIT 1", [id]);
  if (existing.length === 0) return null;
  const cur = mapOrderRow(existing[0]);
  await mysqlExecute(
    `UPDATE export_orders SET buyer_id = ?, buyer_name = ?, company_name = ?, products = ?, quantity = ?, price = ?, currency = ?, shipping_details = ?, payment_status = ?, order_status = ?, notes = ? WHERE id = ?`,
    [
      o.buyerId !== void 0 ? o.buyerId ? Number(o.buyerId) : null : cur.buyerId,
      o.buyerName !== void 0 ? String(o.buyerName).trim() : cur.buyerName,
      o.companyName !== void 0 ? String(o.companyName).trim() : cur.companyName,
      JSON.stringify(Array.isArray(o.products) ? o.products : cur.products),
      o.quantity !== void 0 ? String(o.quantity).trim() : cur.quantity,
      o.price !== void 0 ? Number(o.price) || 0 : cur.price,
      o.currency !== void 0 ? String(o.currency).trim() : cur.currency,
      JSON.stringify(o.shippingDetails && typeof o.shippingDetails === "object" ? o.shippingDetails : cur.shippingDetails),
      o.paymentStatus !== void 0 ? String(o.paymentStatus) : cur.paymentStatus,
      o.orderStatus !== void 0 ? String(o.orderStatus) : cur.orderStatus,
      o.notes !== void 0 ? String(o.notes) : cur.notes,
      id
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM export_orders WHERE id = ? LIMIT 1", [id]);
  return mapOrderRow(rows[0]);
}
async function mysqlDeleteOrder(id) {
  await mysqlExecute("DELETE FROM export_orders WHERE id = ?", [id]);
}
async function mysqlListLeads(params) {
  const where = [];
  const args = [];
  if (params.followUpStatus && params.followUpStatus !== "all") {
    where.push("follow_up_status = ?");
    args.push(params.followUpStatus);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push("(LOWER(name) LIKE ? OR LOWER(company) LIKE ? OR LOWER(email) LIKE ? OR LOWER(country) LIKE ?)");
    args.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const offset = Math.max(0, ((params.page || 1) - 1) * limit);
  const countRows = await mysqlQuery(`SELECT COUNT(*) AS cnt FROM contact_leads ${whereSql}`, args);
  const rows = await mysqlQuery(
    `SELECT * FROM contact_leads ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`,
    args
  );
  return {
    items: rows.map(mapLeadRow),
    total: Number(countRows[0]?.cnt || 0),
    page: params.page || 1,
    limit
  };
}
async function mysqlCreateLead(l) {
  const res = await mysqlExecute(
    `INSERT INTO contact_leads (name, company, email, phone, country, message, lead_source, follow_up_status, internal_notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(l.name).trim(),
      String(l.company || "").trim(),
      String(l.email).trim().toLowerCase(),
      String(l.phone || "").trim(),
      String(l.country || "").trim(),
      String(l.message || "").trim(),
      String(l.leadSource || "website_contact"),
      String(l.followUpStatus || "New"),
      String(l.internalNotes || "")
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM contact_leads WHERE id = ? LIMIT 1", [res.insertId]);
  return mapLeadRow(rows[0]);
}
async function mysqlUpdateLead(id, l) {
  const existing = await mysqlQuery("SELECT * FROM contact_leads WHERE id = ? LIMIT 1", [id]);
  if (existing.length === 0) return null;
  const cur = mapLeadRow(existing[0]);
  await mysqlExecute(
    `UPDATE contact_leads SET follow_up_status = ?, internal_notes = ? WHERE id = ?`,
    [
      l.followUpStatus !== void 0 ? String(l.followUpStatus) : cur.followUpStatus,
      l.internalNotes !== void 0 ? String(l.internalNotes) : cur.internalNotes,
      id
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM contact_leads WHERE id = ? LIMIT 1", [id]);
  return mapLeadRow(rows[0]);
}
async function mysqlDeleteLead(id) {
  await mysqlExecute("DELETE FROM contact_leads WHERE id = ?", [id]);
}
async function mysqlUpsertSetting(sectionKey, payload) {
  await mysqlExecute(
    `INSERT INTO site_settings (section_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = CURRENT_TIMESTAMP`,
    [sectionKey, JSON.stringify(payload)]
  );
  const rows = await mysqlQuery("SELECT * FROM site_settings WHERE section_key = ? LIMIT 1", [sectionKey]);
  return {
    id: Number(rows[0].id),
    sectionKey: String(rows[0].section_key),
    data: parseJsonField(rows[0].data, {}),
    updatedAt: rows[0].updated_at ? new Date(rows[0].updated_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function mysqlListProducts(params) {
  await mysqlEnsureSeeded();
  const where = [];
  const args = [];
  if (params.type && params.type !== "all") {
    where.push("type = ?");
    args.push(params.type);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push("(LOWER(name) LIKE ? OR LOWER(category_name) LIKE ? OR LOWER(slug) LIKE ?)");
    args.push(q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const offset = Math.max(0, ((params.page || 1) - 1) * limit);
  const countRows = await mysqlQuery(`SELECT COUNT(*) AS cnt FROM products ${whereSql}`, args);
  const rows = await mysqlQuery(
    `SELECT * FROM products ${whereSql} ORDER BY sort_order ASC, id ASC LIMIT ${limit} OFFSET ${offset}`,
    args
  );
  return {
    items: rows.map(mapProductRow),
    total: Number(countRows[0]?.cnt || 0),
    page: params.page || 1,
    limit
  };
}
async function mysqlCreateProduct(p, uniqueSlug, categoryId, categoryName) {
  const res = await mysqlExecute(
    `INSERT INTO products (
      name, slug, type, category_id, category_name, short_description, description,
      origin_country, origin_region, varieties, packaging_options, export_destinations,
      specifications, availability_status, available_quantity, unit_of_measurement, status,
      show_price, price_text, primary_image, gallery_images, image_alt, is_published,
      is_featured, sort_order, seo_title, seo_description, seo_keywords, canonical_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(p.name).trim(),
      uniqueSlug,
      p.type === "vegetable" ? "vegetable" : "fruit",
      categoryId,
      categoryName,
      String(p.shortDescription || p.name).trim(),
      String(p.description || p.shortDescription || p.name).trim(),
      String(p.originCountry || "India").trim(),
      String(p.originRegion || "India").trim(),
      JSON.stringify(Array.isArray(p.varieties) ? p.varieties : []),
      JSON.stringify(Array.isArray(p.packagingOptions) ? p.packagingOptions : []),
      JSON.stringify(Array.isArray(p.exportDestinations) ? p.exportDestinations : ["Dubai, UAE"]),
      JSON.stringify(p.specifications && typeof p.specifications === "object" ? p.specifications : {}),
      String(p.availabilityStatus || "In Season"),
      String(p.availableQuantity || "20 MT / Week"),
      String(p.unitOfMeasurement || "MT"),
      String(p.status || (p.isPublished !== false ? "Active" : "Draft")),
      p.showPrice ? 1 : 0,
      String(p.priceText || ""),
      String(
        p.primaryImage || (p.type === "vegetable" ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE)
      ),
      JSON.stringify(Array.isArray(p.galleryImages) ? p.galleryImages : []),
      String(p.imageAlt || `${p.name} export from India`),
      p.isPublished !== void 0 ? p.isPublished ? 1 : 0 : 1,
      p.isFeatured ? 1 : 0,
      Number(p.sortOrder) || 0,
      String(p.seoTitle || `${p.name} Exporter from India | Addu Global`),
      String(p.seoDescription || p.shortDescription || ""),
      String(p.seoKeywords || ""),
      String(p.canonicalUrl || `/products/${uniqueSlug}`)
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM products WHERE id = ? LIMIT 1", [res.insertId]);
  return mapProductRow(rows[0]);
}
async function mysqlUpdateProduct(id, p) {
  const existing = await mysqlQuery("SELECT * FROM products WHERE id = ? LIMIT 1", [id]);
  if (existing.length === 0) return null;
  const cur = mapProductRow(existing[0]);
  await mysqlExecute(
    `UPDATE products SET
      name = ?, slug = ?, type = ?, category_id = ?, category_name = ?,
      short_description = ?, description = ?, origin_country = ?, origin_region = ?,
      varieties = ?, packaging_options = ?, export_destinations = ?, specifications = ?,
      availability_status = ?, available_quantity = ?, unit_of_measurement = ?, status = ?,
      show_price = ?, price_text = ?, primary_image = ?, gallery_images = ?, image_alt = ?,
      is_published = ?, is_featured = ?, sort_order = ?, seo_title = ?, seo_description = ?,
      seo_keywords = ?, canonical_url = ?
    WHERE id = ?`,
    [
      p.name !== void 0 ? String(p.name).trim() : cur.name,
      p.slug !== void 0 ? String(p.slug) : cur.slug,
      p.type !== void 0 ? p.type === "vegetable" ? "vegetable" : "fruit" : cur.type,
      p.categoryId !== void 0 ? p.categoryId : cur.categoryId,
      p.categoryName !== void 0 ? String(p.categoryName) : cur.categoryName,
      p.shortDescription !== void 0 ? String(p.shortDescription) : cur.shortDescription,
      p.description !== void 0 ? String(p.description) : cur.description,
      p.originCountry !== void 0 ? String(p.originCountry) : cur.originCountry,
      p.originRegion !== void 0 ? String(p.originRegion) : cur.originRegion,
      JSON.stringify(Array.isArray(p.varieties) ? p.varieties : cur.varieties),
      JSON.stringify(Array.isArray(p.packagingOptions) ? p.packagingOptions : cur.packagingOptions),
      JSON.stringify(Array.isArray(p.exportDestinations) ? p.exportDestinations : cur.exportDestinations),
      JSON.stringify(p.specifications && typeof p.specifications === "object" ? p.specifications : cur.specifications),
      p.availabilityStatus !== void 0 ? String(p.availabilityStatus) : cur.availabilityStatus,
      p.availableQuantity !== void 0 ? String(p.availableQuantity) : cur.availableQuantity,
      p.unitOfMeasurement !== void 0 ? String(p.unitOfMeasurement) : cur.unitOfMeasurement,
      p.status !== void 0 ? String(p.status) : cur.status,
      p.showPrice !== void 0 ? p.showPrice ? 1 : 0 : cur.showPrice ? 1 : 0,
      p.priceText !== void 0 ? String(p.priceText) : cur.priceText,
      p.primaryImage !== void 0 ? String(p.primaryImage) : cur.primaryImage,
      JSON.stringify(Array.isArray(p.galleryImages) ? p.galleryImages : cur.galleryImages),
      p.imageAlt !== void 0 ? String(p.imageAlt) : cur.imageAlt,
      p.isPublished !== void 0 ? p.isPublished ? 1 : 0 : cur.isPublished ? 1 : 0,
      p.isFeatured !== void 0 ? p.isFeatured ? 1 : 0 : cur.isFeatured ? 1 : 0,
      p.sortOrder !== void 0 ? Number(p.sortOrder) : cur.sortOrder,
      p.seoTitle !== void 0 ? String(p.seoTitle) : cur.seoTitle,
      p.seoDescription !== void 0 ? String(p.seoDescription) : cur.seoDescription,
      p.seoKeywords !== void 0 ? String(p.seoKeywords) : cur.seoKeywords,
      p.canonicalUrl !== void 0 ? String(p.canonicalUrl) : cur.canonicalUrl,
      id
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM products WHERE id = ? LIMIT 1", [id]);
  return mapProductRow(rows[0]);
}
async function mysqlDeleteProduct(id) {
  await mysqlExecute("DELETE FROM products WHERE id = ?", [id]);
}
async function mysqlListPublicGalleryImages(category) {
  const args = [];
  let where = "WHERE status = 'Published'";
  if (category && category !== "All") {
    where += " AND category = ?";
    args.push(category);
  }
  const rows = await mysqlQuery(
    `SELECT * FROM gallery_images ${where} ORDER BY display_order ASC, id DESC`,
    args
  );
  return rows.map(mapPublicGalleryImageRow);
}
async function mysqlListAdminGalleryImages(params) {
  const where = [];
  const args = [];
  if (params.category && params.category !== "All" && params.category !== "all") {
    where.push("category = ?");
    args.push(params.category);
  }
  if (params.status && params.status !== "All" && params.status !== "all") {
    where.push("status = ?");
    args.push(params.status);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push("(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ? OR LOWER(alt_text) LIKE ?)");
    args.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await mysqlQuery(
    `SELECT * FROM gallery_images ${whereSql} ORDER BY display_order ASC, id DESC`,
    args
  );
  return rows.map(mapAdminGalleryImageRow);
}
async function mysqlGetGalleryImageById(id) {
  const rows = await mysqlQuery("SELECT * FROM gallery_images WHERE id = ? LIMIT 1", [id]);
  return rows.length > 0 ? mapAdminGalleryImageRow(rows[0]) : null;
}
async function mysqlCreateGalleryImage(input) {
  const res = await mysqlExecute(
    `INSERT INTO gallery_images (
      title, description, category, file_name, file_path, image_url,
      alt_text, file_size, mime_type, display_order, status, uploaded_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.title,
      input.description,
      input.category,
      input.fileName,
      input.filePath,
      input.imageUrl,
      input.altText,
      input.fileSize,
      input.mimeType,
      input.displayOrder,
      input.status,
      input.uploadedBy
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM gallery_images WHERE id = ? LIMIT 1", [res.insertId]);
  return mapAdminGalleryImageRow(rows[0]);
}
async function mysqlUpdateGalleryImage(id, input) {
  const existing = await mysqlQuery("SELECT * FROM gallery_images WHERE id = ? LIMIT 1", [id]);
  if (existing.length === 0) return null;
  const cur = mapAdminGalleryImageRow(existing[0]);
  await mysqlExecute(
    `UPDATE gallery_images
     SET title = ?, description = ?, category = ?, alt_text = ?, display_order = ?, status = ?
     WHERE id = ?`,
    [
      input.title !== void 0 ? input.title : cur.title,
      input.description !== void 0 ? input.description : cur.description,
      input.category !== void 0 ? input.category : cur.category,
      input.altText !== void 0 ? input.altText : cur.altText,
      input.displayOrder !== void 0 ? input.displayOrder : cur.displayOrder,
      input.status !== void 0 ? input.status : cur.status,
      id
    ]
  );
  const rows = await mysqlQuery("SELECT * FROM gallery_images WHERE id = ? LIMIT 1", [id]);
  return mapAdminGalleryImageRow(rows[0]);
}
async function mysqlDeleteGalleryImage(id) {
  await mysqlExecute("DELETE FROM gallery_images WHERE id = ?", [id]);
}
async function mysqlReorderGalleryImages(items) {
  for (const item of items) {
    await mysqlExecute("UPDATE gallery_images SET display_order = ? WHERE id = ?", [
      item.displayOrder,
      item.id
    ]);
  }
}
async function mysqlReorderProducts(items) {
  for (const item of items) {
    await mysqlExecute("UPDATE products SET sort_order = ? WHERE id = ?", [
      item.sortOrder,
      item.id
    ]);
  }
}
async function mysqlCreateMediaAsset(input) {
  const res = await mysqlExecute(
    `INSERT INTO media_assets (filename, url, mime_type, size_bytes, alt_text)
     VALUES (?, ?, ?, ?, ?)`,
    [input.filename, input.url, input.mimeType, input.sizeBytes, input.altText]
  );
  const rows = await mysqlQuery("SELECT * FROM media_assets WHERE id = ? LIMIT 1", [res.insertId]);
  const r = rows[0];
  return {
    id: Number(r.id),
    filename: String(r.filename),
    url: String(r.url),
    mimeType: String(r.mime_type),
    sizeBytes: Number(r.size_bytes),
    altText: r.alt_text ? String(r.alt_text) : "",
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function mysqlGetMediaAssetById(id) {
  const rows = await mysqlQuery("SELECT * FROM media_assets WHERE id = ? LIMIT 1", [id]);
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: Number(r.id),
    filename: String(r.filename),
    url: String(r.url),
    mimeType: String(r.mime_type),
    sizeBytes: Number(r.size_bytes),
    altText: r.alt_text ? String(r.alt_text) : "",
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function mysqlDeleteMediaAsset(id) {
  await mysqlExecute("DELETE FROM media_assets WHERE id = ?", [id]);
}
async function mysqlDeleteMediaAssetByUrl(url) {
  await mysqlExecute("DELETE FROM media_assets WHERE url = ?", [url]);
}

// src/db/store.ts
function slugifyText(text2) {
  return text2.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
}
async function checkDatabaseHealth() {
  if (await shouldUseMysql()) {
    return checkMysqlHealth();
  }
  if (shouldUseMemoryStore()) {
    return { ok: true, driver: "memory" };
  }
  await db.execute(sql2`SELECT 1 AS ok`);
  return { ok: true, driver: "postgres" };
}
var postgresAuthSchemaVerified = false;
async function ensurePostgresAuthSchemaReady() {
  if (postgresAuthSchemaVerified || shouldUseMemoryStore()) return;
  try {
    const colResult = await db.execute(sql2`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name IN ('users', 'login_activity', 'gallery_images')
    `);
    const rows = Array.isArray(colResult?.rows) ? colResult.rows : [];
    const colsByTable = /* @__PURE__ */ new Map();
    for (const r of rows) {
      const t = String(r.table_name).toLowerCase();
      if (!colsByTable.has(t)) colsByTable.set(t, /* @__PURE__ */ new Set());
      colsByTable.get(t).add(String(r.column_name).toLowerCase());
    }
    const userCols = colsByTable.get("users");
    const requiredUserCols = [
      "id",
      "uid",
      "email",
      "display_name",
      "role",
      "permissions",
      "password_hash",
      "is_active",
      "last_login_at",
      "created_at",
      "updated_at"
    ];
    const missingUserCols = userCols ? requiredUserCols.filter((c) => !userCols.has(c)) : requiredUserCols;
    const hasLoginActivity = colsByTable.has("login_activity");
    const hasGalleryImages = colsByTable.has("gallery_images");
    if (missingUserCols.length === 0 && hasLoginActivity && hasGalleryImages) {
      postgresAuthSchemaVerified = true;
      return;
    }
    try {
      if (!userCols) {
        await db.execute(sql2`
          CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            uid TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL,
            display_name TEXT DEFAULT '',
            role TEXT NOT NULL DEFAULT 'viewer',
            permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
            password_hash TEXT DEFAULT '',
            is_active BOOLEAN NOT NULL DEFAULT true,
            last_login_at TIMESTAMP NULL,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          )
        `);
      } else if (missingUserCols.length > 0) {
        if (!userCols.has("display_name")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT DEFAULT ''`);
        }
        if (!userCols.has("role")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'viewer'`);
        }
        if (!userCols.has("permissions")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '[]'::jsonb`);
        }
        if (!userCols.has("password_hash")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT ''`);
        }
        if (!userCols.has("is_active")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true`);
        }
        if (!userCols.has("last_login_at")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP NULL`);
        }
        if (!userCols.has("created_at")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW()`);
        }
        if (!userCols.has("updated_at")) {
          await db.execute(sql2`ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW()`);
        }
      }
      if (!hasLoginActivity) {
        await db.execute(sql2`
          CREATE TABLE IF NOT EXISTS login_activity (
            id SERIAL PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
            email TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'success',
            ip_address TEXT DEFAULT '',
            user_agent TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT NOW()
          )
        `);
      }
      if (!hasGalleryImages) {
        await db.execute(sql2`
          CREATE TABLE IF NOT EXISTS gallery_images (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT 'Products',
            file_name TEXT NOT NULL,
            file_path TEXT NOT NULL,
            image_url TEXT NOT NULL,
            alt_text TEXT NOT NULL DEFAULT '',
            file_size INTEGER NOT NULL DEFAULT 0,
            mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
            display_order INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'Draft',
            uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
          )
        `);
      }
      postgresAuthSchemaVerified = true;
    } catch (ddlErr) {
      const ddlDetails = extractDatabaseError(ddlErr);
      const coreUserReady = userCols && ["id", "uid", "email", "role", "permissions", "password_hash", "is_active"].every(
        (c) => userCols.has(c)
      );
      if (coreUserReady && ddlDetails.code === "42501") {
        console.warn("[DB] DDL skipped due to schema privileges; core users table is ready.");
        postgresAuthSchemaVerified = true;
        return;
      }
      throw ddlErr;
    }
  } catch (err) {
    const details = extractDatabaseError(err);
    console.error("[DB] PostgreSQL auth schema verification error:", details);
    throw err;
  }
}
async function ensureSeeded() {
  if (await shouldUseMysql()) return mysqlEnsureSeeded();
  await ensurePostgresAuthSchemaReady();
  return ensureDatabaseSeeded();
}
async function fetchPublicSiteData() {
  if (await shouldUseMysql()) return mysqlGetPublicSiteData();
  return getPublicSiteData();
}
async function fetchProductBySlug(slug, includeUnpublished = false) {
  if (await shouldUseMysql()) return mysqlGetProductBySlug(slug, includeUnpublished);
  return getProductBySlug(slug, includeUnpublished);
}
async function fetchBlogBySlug(slug, includeUnpublished = false) {
  if (await shouldUseMysql()) return mysqlGetBlogBySlug(slug, includeUnpublished);
  return getBlogBySlug(slug, includeUnpublished);
}
async function hasConfiguredAdmin() {
  if (await shouldUseMysql()) return mysqlHasConfiguredAdmin();
  if (shouldUseMemoryStore()) {
    return memoryStore.users.some(
      (u) => u.isActive && Boolean(u.passwordHash && u.passwordHash.trim() !== "")
    );
  }
  await ensurePostgresAuthSchemaReady();
  const rows = await db.select({ id: users.id, passwordHash: users.passwordHash, isActive: users.isActive }).from(users);
  return rows.some((u) => u.isActive && Boolean(u.passwordHash && u.passwordHash.trim() !== ""));
}
async function setupInitialAdmin(email, displayName, passwordHash) {
  if (await shouldUseMysql()) return mysqlSetupInitialAdmin(email, displayName, passwordHash);
  const cleanEmail = email.trim().toLowerCase();
  if (shouldUseMemoryStore()) {
    memoryStore.ensureSeeded();
    const existingMem = memoryStore.users.find((u) => u.email.toLowerCase() === cleanEmail);
    const now = /* @__PURE__ */ new Date();
    if (existingMem) {
      existingMem.displayName = displayName || existingMem.displayName || "Administrator";
      existingMem.role = "super_admin";
      existingMem.permissions = ["*"];
      existingMem.passwordHash = passwordHash;
      existingMem.isActive = true;
      existingMem.lastLoginAt = now;
      existingMem.updatedAt = now;
      return existingMem;
    }
    const created = {
      id: memoryStore.nextId("users"),
      uid: `admin-${crypto2.randomUUID()}`,
      email: cleanEmail,
      displayName: displayName || "Super Admin",
      role: "super_admin",
      permissions: ["*"],
      passwordHash,
      isActive: true,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now
    };
    memoryStore.users.push(created);
    return created;
  }
  await ensurePostgresAuthSchemaReady();
  const existing = await db.select().from(users).where(ilike(users.email, cleanEmail)).limit(1);
  if (existing.length > 0) {
    const updated = await db.update(users).set({
      displayName: displayName || existing[0].displayName || "Administrator",
      role: "super_admin",
      permissions: ["*"],
      passwordHash,
      isActive: true,
      lastLoginAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq2(users.id, existing[0].id)).returning();
    return updated[0];
  }
  const inserted = await db.insert(users).values({
    uid: `admin-${crypto2.randomUUID()}`,
    email: cleanEmail,
    displayName: displayName || "Super Admin",
    role: "super_admin",
    permissions: ["*"],
    passwordHash,
    isActive: true,
    lastLoginAt: /* @__PURE__ */ new Date()
  }).returning();
  return inserted[0];
}
async function findUserByEmail(email) {
  const cleanEmail = email.trim().toLowerCase();
  if (await shouldUseMysql()) return mysqlGetUserByEmail(cleanEmail);
  if (shouldUseMemoryStore()) {
    return memoryStore.users.find((u) => u.email.toLowerCase() === cleanEmail) || null;
  }
  await ensurePostgresAuthSchemaReady();
  const rows = await db.select().from(users).where(ilike(users.email, cleanEmail)).limit(1);
  return rows[0] || null;
}
async function findUserById(id) {
  if (await shouldUseMysql()) return mysqlGetUserById(id);
  if (shouldUseMemoryStore()) {
    return memoryStore.users.find((u) => u.id === id) || null;
  }
  await ensurePostgresAuthSchemaReady();
  const rows = await db.select().from(users).where(eq2(users.id, id)).limit(1);
  return rows[0] || null;
}
async function createUserRecord(input) {
  if (await shouldUseMysql()) return mysqlCreateUser(input);
  const cleanEmail = input.email.trim().toLowerCase();
  if (shouldUseMemoryStore()) {
    const now = /* @__PURE__ */ new Date();
    const created = {
      id: memoryStore.nextId("users"),
      uid: `user-${crypto2.randomUUID()}`,
      email: cleanEmail,
      displayName: input.displayName,
      role: input.role,
      permissions: input.permissions,
      passwordHash: input.passwordHash,
      isActive: true,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now
    };
    memoryStore.users.push(created);
    return created;
  }
  await ensurePostgresAuthSchemaReady();
  const inserted = await db.insert(users).values({
    uid: `user-${crypto2.randomUUID()}`,
    email: cleanEmail,
    displayName: input.displayName,
    role: input.role,
    permissions: input.permissions,
    passwordHash: input.passwordHash,
    isActive: true
  }).returning({
    id: users.id,
    uid: users.uid,
    email: users.email,
    displayName: users.displayName,
    role: users.role,
    permissions: users.permissions,
    isActive: users.isActive,
    createdAt: users.createdAt
  });
  return inserted[0];
}
async function updateUserRecord(id, input) {
  if (await shouldUseMysql()) return mysqlUpdateUser(id, input);
  if (shouldUseMemoryStore()) {
    const user = memoryStore.users.find((u) => u.id === id);
    if (!user) return null;
    if (input.role !== void 0) user.role = input.role;
    if (input.isActive !== void 0) user.isActive = input.isActive;
    if (input.displayName !== void 0) user.displayName = input.displayName;
    if (input.passwordHash !== void 0) user.passwordHash = input.passwordHash;
    if (input.permissions !== void 0) user.permissions = input.permissions;
    user.updatedAt = /* @__PURE__ */ new Date();
    return user;
  }
  await ensurePostgresAuthSchemaReady();
  const updated = await db.update(users).set({
    ...input.role !== void 0 ? { role: input.role } : {},
    ...input.isActive !== void 0 ? { isActive: input.isActive } : {},
    ...input.displayName !== void 0 ? { displayName: input.displayName } : {},
    ...input.passwordHash !== void 0 ? { passwordHash: input.passwordHash } : {},
    ...input.permissions !== void 0 ? { permissions: input.permissions } : {},
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq2(users.id, id)).returning({
    id: users.id,
    uid: users.uid,
    email: users.email,
    displayName: users.displayName,
    role: users.role,
    permissions: users.permissions,
    isActive: users.isActive,
    createdAt: users.createdAt
  });
  return updated[0] || null;
}
async function touchLastLogin(userId) {
  if (await shouldUseMysql()) return mysqlUpdateLastLogin(userId);
  if (shouldUseMemoryStore()) {
    const u = memoryStore.users.find((x) => x.id === userId);
    if (u) {
      u.lastLoginAt = /* @__PURE__ */ new Date();
      u.updatedAt = /* @__PURE__ */ new Date();
    }
    return;
  }
  await db.update(users).set({ lastLoginAt: /* @__PURE__ */ new Date(), updatedAt: /* @__PURE__ */ new Date() }).where(eq2(users.id, userId));
}
async function logLoginAttempt(input) {
  if (await shouldUseMysql()) return mysqlRecordLoginActivity(input);
  if (shouldUseMemoryStore()) {
    memoryStore.loginActivity.unshift({
      id: memoryStore.nextId("loginActivity"),
      userId: input.userId ?? null,
      email: input.email.toLowerCase(),
      status: input.status,
      ipAddress: (input.ipAddress || "").slice(0, 64),
      userAgent: (input.userAgent || "").slice(0, 255),
      createdAt: /* @__PURE__ */ new Date()
    });
    return;
  }
  await db.insert(loginActivity).values({
    userId: input.userId ?? null,
    email: input.email.toLowerCase(),
    status: input.status,
    ipAddress: (input.ipAddress || "").slice(0, 64),
    userAgent: (input.userAgent || "").slice(0, 255)
  });
}
async function fetchDashboardOverview() {
  if (await shouldUseMysql()) return mysqlGetDashboardOverview();
  if (shouldUseMemoryStore()) {
    const overview = await getAdminOverview();
    return {
      ...overview,
      stats: {
        ...overview.stats,
        totalBuyers: 0,
        totalOrders: 0,
        totalOrderValue: 0,
        totalLeads: 0
      },
      recentLogins: memoryStore.loginActivity.slice(0, 10)
    };
  }
  await ensureDatabaseSeeded();
  const [
    allProducts,
    allCategories,
    allEnquiries,
    recentResearch,
    allBlogs,
    allBuyers,
    allOrders,
    allLeads,
    recentLogins
  ] = await Promise.all([
    db.select().from(products).orderBy(desc2(products.updatedAt)),
    db.select().from(categories).orderBy(asc2(categories.sortOrder)),
    db.select().from(enquiries).orderBy(desc2(enquiries.createdAt)),
    db.select().from(researchLogs).orderBy(desc2(researchLogs.createdAt)).limit(5),
    db.select().from(blogs).orderBy(desc2(blogs.updatedAt)),
    db.select().from(buyers),
    db.select().from(exportOrders),
    db.select().from(contactLeads),
    db.select().from(loginActivity).orderBy(desc2(loginActivity.createdAt)).limit(10)
  ]);
  const countryCounts = {};
  const statusCounts = {
    New: 0,
    Contacted: 0,
    Quoted: 0,
    Negotiation: 0,
    Converted: 0,
    Closed: 0
  };
  for (const enq of allEnquiries) {
    countryCounts[enq.country] = (countryCounts[enq.country] || 0) + 1;
    statusCounts[enq.status] = (statusCounts[enq.status] || 0) + 1;
  }
  const totalOrderValue = allOrders.reduce((sum, o) => sum + Number(o.price || 0), 0);
  return {
    stats: {
      totalProducts: allProducts.length,
      activeProducts: allProducts.filter((p) => p.isPublished).length,
      fruitProducts: allProducts.filter((p) => p.type === "fruit").length,
      vegetableProducts: allProducts.filter((p) => p.type === "vegetable").length,
      fruitCategories: allCategories.filter((c) => c.type === "fruit").length,
      vegetableCategories: allCategories.filter((c) => c.type === "vegetable").length,
      totalEnquiries: allEnquiries.length,
      newEnquiries: allEnquiries.filter((e) => e.status === "New").length,
      unreadEnquiries: allEnquiries.filter((e) => !e.isRead).length,
      uniqueCountries: Object.keys(countryCounts).length,
      totalBlogs: allBlogs.length,
      totalBuyers: allBuyers.length,
      totalOrders: allOrders.length,
      totalOrderValue,
      totalLeads: allLeads.length
    },
    countriesOfInterest: Object.entries(countryCounts).map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count),
    statusDistribution: statusCounts,
    categoryDistribution: allCategories.map((cat) => ({
      name: cat.name,
      type: cat.type,
      count: allProducts.filter((p) => p.categoryId === cat.id).length
    })),
    recentlyUpdatedProducts: allProducts.slice(0, 6),
    recentEnquiries: allEnquiries.slice(0, 6),
    recentResearch,
    recentLogins
  };
}
async function fetchAllAdminData() {
  if (await shouldUseMysql()) return mysqlGetAllAdminData();
  if (shouldUseMemoryStore()) {
    const data = await getAllAdminData();
    return {
      ...data,
      users: data.users.map((u) => ({
        id: u.id,
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        role: u.role,
        permissions: Array.isArray(u.permissions) ? u.permissions : [],
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt ?? null,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt
      })),
      galleryImages: [],
      buyers: [],
      orders: [],
      leads: []
    };
  }
  await ensureDatabaseSeeded();
  const [
    allCategories,
    allProducts,
    allEnquiries,
    allSettings,
    allResearch,
    allMedia,
    allUsers,
    allBlogs,
    allGallery,
    allGalleryImages,
    allTestimonials,
    allSubscribers,
    allBanners,
    allBuyers,
    allOrders,
    allLeads
  ] = await Promise.all([
    db.select().from(categories).orderBy(asc2(categories.type), asc2(categories.sortOrder), asc2(categories.name)),
    db.select().from(products).orderBy(asc2(products.sortOrder), asc2(products.id)),
    db.select().from(enquiries).orderBy(desc2(enquiries.createdAt)),
    db.select().from(siteSettings),
    db.select().from(researchLogs).orderBy(desc2(researchLogs.createdAt)),
    db.select().from(mediaAssets).orderBy(desc2(mediaAssets.createdAt)),
    db.select({
      id: users.id,
      uid: users.uid,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
      permissions: users.permissions,
      isActive: users.isActive,
      lastLoginAt: users.lastLoginAt,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt
    }).from(users).orderBy(asc2(users.id)),
    db.select().from(blogs).orderBy(desc2(blogs.createdAt)),
    db.select().from(galleryItems).orderBy(asc2(galleryItems.sortOrder), asc2(galleryItems.id)),
    db.select().from(galleryImages).orderBy(asc2(galleryImages.displayOrder), desc2(galleryImages.id)),
    db.select().from(testimonials).orderBy(desc2(testimonials.createdAt)),
    db.select().from(newsletterSubscribers).orderBy(desc2(newsletterSubscribers.createdAt)),
    db.select().from(heroBanners).orderBy(asc2(heroBanners.sortOrder), asc2(heroBanners.id)),
    db.select().from(buyers).orderBy(desc2(buyers.updatedAt), desc2(buyers.id)),
    db.select().from(exportOrders).orderBy(desc2(exportOrders.createdAt), desc2(exportOrders.id)),
    db.select().from(contactLeads).orderBy(desc2(contactLeads.createdAt), desc2(contactLeads.id))
  ]);
  const settings = {};
  for (const s of allSettings) {
    settings[s.sectionKey] = s.data;
  }
  return {
    categories: allCategories,
    products: allProducts,
    enquiries: allEnquiries,
    settings,
    researchLogs: allResearch,
    mediaAssets: allMedia,
    users: allUsers,
    blogs: allBlogs,
    gallery: allGallery,
    galleryImages: allGalleryImages,
    testimonials: allTestimonials,
    newsletterSubscribers: allSubscribers,
    banners: allBanners,
    buyers: allBuyers,
    orders: allOrders,
    leads: allLeads
  };
}
async function listProducts(params) {
  if (await shouldUseMysql()) return mysqlListProducts(params);
  await ensureDatabaseSeeded();
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  const all = shouldUseMemoryStore() ? [...memoryStore.products].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id) : await db.select().from(products).orderBy(asc2(products.sortOrder), asc2(products.id));
  const q = params.search?.trim().toLowerCase() || "";
  const filtered = all.filter((p) => {
    if (params.type && params.type !== "all" && p.type !== params.type) return false;
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.categoryName.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
  });
  const start = (page - 1) * limit;
  return {
    items: filtered.slice(start, start + limit),
    total: filtered.length,
    page,
    limit
  };
}
async function createProductRecord(body) {
  await ensureSeeded();
  const rawSlug = body.slug ? slugifyText(String(body.slug)) : slugifyText(String(body.name));
  if (await shouldUseMysql()) {
    const existing = await mysqlListProducts({ search: rawSlug, limit: 50 });
    const hasExact = existing.items.some((p) => p.slug === rawSlug);
    const uniqueSlug2 = hasExact ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
    return mysqlCreateProduct(
      body,
      uniqueSlug2,
      typeof body.categoryId === "number" ? body.categoryId : null,
      String(body.categoryName || "Fresh Produce")
    );
  }
  const existingSlug = await db.select({ id: products.id }).from(products).where(eq2(products.slug, rawSlug)).limit(1);
  const uniqueSlug = existingSlug.length > 0 ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
  let categoryName = String(body.categoryName || "Fresh Produce");
  const categoryId = typeof body.categoryId === "number" ? body.categoryId : null;
  if (categoryId) {
    const catRows = await db.select().from(categories).where(eq2(categories.id, categoryId)).limit(1);
    if (catRows.length > 0) categoryName = catRows[0].name;
  }
  const cleanedGallery = Array.isArray(body.galleryImages) ? body.galleryImages.map((img) => String(img || "").trim()).filter((img) => Boolean(img) && !img.startsWith("data:image/") && !img.startsWith("blob:")) : [];
  const rawPrimary = String(body.primaryImage || "").trim();
  const fallbackImg = body.type === "vegetable" ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE;
  const resolvedPrimary = rawPrimary && !rawPrimary.startsWith("data:image/") && !rawPrimary.startsWith("blob:") ? rawPrimary : cleanedGallery[0] || fallbackImg;
  const inserted = await db.insert(products).values({
    name: String(body.name).trim(),
    slug: uniqueSlug,
    type: body.type === "vegetable" ? "vegetable" : "fruit",
    categoryId,
    categoryName,
    shortDescription: String(body.shortDescription || body.name).trim(),
    description: String(body.description || body.shortDescription || body.name).trim(),
    originCountry: String(body.originCountry || "India").trim(),
    originRegion: String(body.originRegion || "India").trim(),
    varieties: Array.isArray(body.varieties) ? body.varieties : [],
    packagingOptions: Array.isArray(body.packagingOptions) ? body.packagingOptions : [],
    exportDestinations: Array.isArray(body.exportDestinations) ? body.exportDestinations : ["Dubai, UAE"],
    specifications: body.specifications && typeof body.specifications === "object" ? body.specifications : {},
    availabilityStatus: String(body.availabilityStatus || "In Season"),
    availableQuantity: String(body.availableQuantity || "20 MT / Week"),
    unitOfMeasurement: String(body.unitOfMeasurement || "MT"),
    status: String(body.status || (body.isPublished !== false ? "Active" : "Draft")),
    showPrice: Boolean(body.showPrice),
    priceText: String(body.priceText || ""),
    primaryImage: resolvedPrimary,
    galleryImages: cleanedGallery.length > 0 ? cleanedGallery : [resolvedPrimary],
    imageAlt: String(body.imageAlt || `${body.name} export from India`),
    isPublished: body.isPublished !== void 0 ? Boolean(body.isPublished) : true,
    isFeatured: Boolean(body.isFeatured),
    sortOrder: Number(body.sortOrder) || 0,
    seoTitle: String(body.seoTitle || `${body.name} Exporter from India | Addu Global`),
    seoDescription: String(body.seoDescription || body.shortDescription || ""),
    seoKeywords: String(body.seoKeywords || ""),
    canonicalUrl: String(body.canonicalUrl || `/products/${uniqueSlug}`)
  }).returning();
  return inserted[0];
}
async function updateProductRecord(id, body) {
  if (await shouldUseMysql()) return mysqlUpdateProduct(id, body);
  let categoryName = body.categoryName;
  const categoryId = body.categoryId !== void 0 && body.categoryId !== null ? Number(body.categoryId) : void 0;
  if (categoryId) {
    const catRows = await db.select().from(categories).where(eq2(categories.id, categoryId)).limit(1);
    if (catRows.length > 0) categoryName = catRows[0].name;
  }
  const updated = await db.update(products).set({
    ...body.name !== void 0 ? { name: String(body.name).trim() } : {},
    ...body.slug !== void 0 ? { slug: slugifyText(String(body.slug)) } : {},
    ...body.type !== void 0 ? { type: body.type === "vegetable" ? "vegetable" : "fruit" } : {},
    ...categoryId !== void 0 ? { categoryId } : {},
    ...categoryName !== void 0 ? { categoryName: String(categoryName) } : {},
    ...body.shortDescription !== void 0 ? { shortDescription: String(body.shortDescription) } : {},
    ...body.description !== void 0 ? { description: String(body.description) } : {},
    ...body.originCountry !== void 0 ? { originCountry: String(body.originCountry) } : {},
    ...body.originRegion !== void 0 ? { originRegion: String(body.originRegion) } : {},
    ...Array.isArray(body.varieties) ? { varieties: body.varieties } : {},
    ...Array.isArray(body.packagingOptions) ? { packagingOptions: body.packagingOptions } : {},
    ...Array.isArray(body.exportDestinations) ? { exportDestinations: body.exportDestinations } : {},
    ...body.specifications && typeof body.specifications === "object" ? { specifications: body.specifications } : {},
    ...body.availabilityStatus !== void 0 ? { availabilityStatus: String(body.availabilityStatus) } : {},
    ...body.availableQuantity !== void 0 ? { availableQuantity: String(body.availableQuantity) } : {},
    ...body.unitOfMeasurement !== void 0 ? { unitOfMeasurement: String(body.unitOfMeasurement) } : {},
    ...body.status !== void 0 ? { status: String(body.status) } : {},
    ...body.showPrice !== void 0 ? { showPrice: Boolean(body.showPrice) } : {},
    ...body.priceText !== void 0 ? { priceText: String(body.priceText) } : {},
    ...body.primaryImage !== void 0 ? { primaryImage: String(body.primaryImage) } : {},
    ...Array.isArray(body.galleryImages) ? { galleryImages: body.galleryImages } : {},
    ...body.imageAlt !== void 0 ? { imageAlt: String(body.imageAlt) } : {},
    ...body.isPublished !== void 0 ? { isPublished: Boolean(body.isPublished) } : {},
    ...body.isFeatured !== void 0 ? { isFeatured: Boolean(body.isFeatured) } : {},
    ...body.sortOrder !== void 0 ? { sortOrder: Number(body.sortOrder) } : {},
    ...body.seoTitle !== void 0 ? { seoTitle: String(body.seoTitle) } : {},
    ...body.seoDescription !== void 0 ? { seoDescription: String(body.seoDescription) } : {},
    ...body.seoKeywords !== void 0 ? { seoKeywords: String(body.seoKeywords) } : {},
    ...body.canonicalUrl !== void 0 ? { canonicalUrl: String(body.canonicalUrl) } : {},
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq2(products.id, id)).returning();
  return updated[0] || null;
}
async function deleteProductRecord(id) {
  if (await shouldUseMysql()) return mysqlDeleteProduct(id);
  await db.delete(products).where(eq2(products.id, id));
}
async function reorderProductRecords(items) {
  if (await shouldUseMysql()) return mysqlReorderProducts(items);
  if (shouldUseMemoryStore()) {
    for (const item of items) {
      const p = memoryStore.products.find((pr) => pr.id === item.id);
      if (p) p.sortOrder = item.sortOrder;
    }
    return;
  }
  for (const item of items) {
    await db.update(products).set({ sortOrder: item.sortOrder, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(products.id, item.id));
  }
}
async function listBuyers(params) {
  if (await shouldUseMysql()) return mysqlListBuyers(params);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  if (shouldUseMemoryStore()) return { items: [], total: 0, page, limit };
  const all = await db.select().from(buyers).orderBy(desc2(buyers.updatedAt), desc2(buyers.id));
  const q = params.search?.trim().toLowerCase() || "";
  const filtered = all.filter((b) => {
    if (params.status && params.status !== "all" && b.status !== params.status) return false;
    if (params.country && params.country !== "all" && b.country !== params.country) return false;
    if (!q) return true;
    return b.companyName.toLowerCase().includes(q) || b.contactPerson.toLowerCase().includes(q) || b.email.toLowerCase().includes(q) || b.country.toLowerCase().includes(q);
  });
  const start = (page - 1) * limit;
  return { items: filtered.slice(start, start + limit), total: filtered.length, page, limit };
}
async function createBuyerRecord(b) {
  if (await shouldUseMysql()) return mysqlCreateBuyer(b);
  const inserted = await db.insert(buyers).values({
    companyName: String(b.companyName).trim(),
    contactPerson: String(b.contactPerson).trim(),
    country: String(b.country).trim(),
    city: String(b.city || "").trim(),
    email: String(b.email).trim().toLowerCase(),
    whatsappNumber: String(b.whatsappNumber || "").trim(),
    website: String(b.website || "").trim(),
    businessType: String(b.businessType || "Importer & Wholesaler").trim(),
    interestedProducts: Array.isArray(b.interestedProducts) ? b.interestedProducts : [],
    status: String(b.status || "Active"),
    notes: String(b.notes || ""),
    followUpHistory: Array.isArray(b.followUpHistory) ? b.followUpHistory : []
  }).returning();
  return inserted[0];
}
async function updateBuyerRecord(id, b) {
  if (await shouldUseMysql()) return mysqlUpdateBuyer(id, b);
  const updated = await db.update(buyers).set({
    ...b.companyName !== void 0 ? { companyName: String(b.companyName).trim() } : {},
    ...b.contactPerson !== void 0 ? { contactPerson: String(b.contactPerson).trim() } : {},
    ...b.country !== void 0 ? { country: String(b.country).trim() } : {},
    ...b.city !== void 0 ? { city: String(b.city).trim() } : {},
    ...b.email !== void 0 ? { email: String(b.email).trim().toLowerCase() } : {},
    ...b.whatsappNumber !== void 0 ? { whatsappNumber: String(b.whatsappNumber).trim() } : {},
    ...b.website !== void 0 ? { website: String(b.website).trim() } : {},
    ...b.businessType !== void 0 ? { businessType: String(b.businessType).trim() } : {},
    ...Array.isArray(b.interestedProducts) ? { interestedProducts: b.interestedProducts } : {},
    ...b.status !== void 0 ? { status: String(b.status) } : {},
    ...b.notes !== void 0 ? { notes: String(b.notes) } : {},
    ...Array.isArray(b.followUpHistory) ? { followUpHistory: b.followUpHistory } : {},
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq2(buyers.id, id)).returning();
  return updated[0] || null;
}
async function deleteBuyerRecord(id) {
  if (await shouldUseMysql()) return mysqlDeleteBuyer(id);
  await db.delete(buyers).where(eq2(buyers.id, id));
}
async function createEnquiryRecord(input) {
  if (await shouldUseMysql()) return mysqlCreateEnquiry(input);
  await ensureDatabaseSeeded();
  const ref = `ENQ-${(/* @__PURE__ */ new Date()).getFullYear()}-${crypto2.randomInt(1e3, 9999)}`;
  const inserted = await db.insert(enquiries).values({
    enquiryReference: ref,
    fullName: input.fullName,
    companyName: input.companyName,
    email: input.email,
    whatsappNumber: input.whatsappNumber,
    country: input.country,
    productId: input.productId ?? null,
    productName: input.productName,
    requiredQuantity: input.requiredQuantity,
    targetPrice: input.targetPrice || "",
    packagingPreference: input.packagingPreference,
    message: input.message || "",
    status: "New",
    source: input.source || "website",
    isRead: false
  }).returning();
  return inserted[0];
}
async function convertEnquiryToExportOrder(enquiryId, input) {
  if (await shouldUseMysql()) return mysqlConvertEnquiryToOrder(enquiryId, input);
  return db.transaction(async (tx) => {
    const enqRows = await tx.select().from(enquiries).where(eq2(enquiries.id, enquiryId)).limit(1);
    if (enqRows.length === 0) {
      throw new Error("Enquiry not found.");
    }
    const enq = enqRows[0];
    const existingBuyers = await tx.select().from(buyers).where(or(ilike(buyers.email, enq.email))).limit(1);
    let buyerId;
    if (existingBuyers.length > 0) {
      buyerId = existingBuyers[0].id;
    } else {
      const insertedBuyer = await tx.insert(buyers).values({
        companyName: enq.companyName,
        contactPerson: enq.fullName,
        country: enq.country,
        city: "",
        email: enq.email.toLowerCase(),
        whatsappNumber: enq.whatsappNumber,
        businessType: "Importer & Wholesaler",
        interestedProducts: [enq.productName],
        status: "Active",
        notes: `Created automatically from enquiry ${enq.enquiryReference || `ENQ-${enq.id}`}`,
        followUpHistory: [
          {
            date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
            note: `Converted from enquiry ${enq.enquiryReference || `ENQ-${enq.id}`}`
          }
        ]
      }).returning();
      buyerId = insertedBuyer[0].id;
    }
    const orderRef = `ORD-${(/* @__PURE__ */ new Date()).getFullYear()}-${crypto2.randomInt(1e4, 99999)}`;
    const qty = input.quantity?.trim() || enq.requiredQuantity;
    const insertedOrder = await tx.insert(exportOrders).values({
      orderReference: orderRef,
      buyerId,
      enquiryId,
      buyerName: enq.fullName,
      companyName: enq.companyName,
      products: [{ name: enq.productName, quantity: qty, unitPrice: Number(input.price) || 0 }],
      quantity: qty,
      price: Math.round(Number(input.price) || 0),
      currency: input.currency || "USD",
      shippingDetails: input.shippingDetails || {
        mode: "Air / Sea Reefer",
        portOfDischarge: enq.country
      },
      paymentStatus: input.paymentStatus || "Pending",
      orderStatus: input.orderStatus || "Confirmed",
      notes: input.notes || `Converted from enquiry ${enq.enquiryReference || `ENQ-${enq.id}`}`
    }).returning();
    await tx.update(enquiries).set({ status: "Converted", isRead: true, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(enquiries.id, enquiryId));
    return insertedOrder[0];
  });
}
async function listOrders(params) {
  if (await shouldUseMysql()) return mysqlListOrders(params);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  if (shouldUseMemoryStore()) return { items: [], total: 0, page, limit };
  const all = await db.select().from(exportOrders).orderBy(desc2(exportOrders.createdAt), desc2(exportOrders.id));
  const q = params.search?.trim().toLowerCase() || "";
  const filtered = all.filter((o) => {
    if (params.orderStatus && params.orderStatus !== "all" && o.orderStatus !== params.orderStatus) return false;
    if (params.paymentStatus && params.paymentStatus !== "all" && o.paymentStatus !== params.paymentStatus) return false;
    if (!q) return true;
    return o.orderReference.toLowerCase().includes(q) || o.buyerName.toLowerCase().includes(q) || o.companyName.toLowerCase().includes(q);
  });
  const start = (page - 1) * limit;
  return { items: filtered.slice(start, start + limit), total: filtered.length, page, limit };
}
async function createOrderRecord(o) {
  if (await shouldUseMysql()) return mysqlCreateOrder(o);
  const ref = String(
    o.orderReference || `ORD-${(/* @__PURE__ */ new Date()).getFullYear()}-${crypto2.randomInt(1e4, 99999)}`
  );
  const inserted = await db.insert(exportOrders).values({
    orderReference: ref,
    buyerId: o.buyerId ? Number(o.buyerId) : null,
    enquiryId: o.enquiryId ? Number(o.enquiryId) : null,
    buyerName: String(o.buyerName).trim(),
    companyName: String(o.companyName).trim(),
    products: Array.isArray(o.products) ? o.products : [],
    quantity: String(o.quantity).trim(),
    price: Math.round(Number(o.price) || 0),
    currency: String(o.currency || "USD").trim(),
    shippingDetails: o.shippingDetails && typeof o.shippingDetails === "object" ? o.shippingDetails : {},
    paymentStatus: String(o.paymentStatus || "Pending"),
    orderStatus: String(o.orderStatus || "Confirmed"),
    notes: String(o.notes || "")
  }).returning();
  return inserted[0];
}
async function updateOrderRecord(id, o) {
  if (await shouldUseMysql()) return mysqlUpdateOrder(id, o);
  const updated = await db.update(exportOrders).set({
    ...o.buyerId !== void 0 ? { buyerId: o.buyerId ? Number(o.buyerId) : null } : {},
    ...o.buyerName !== void 0 ? { buyerName: String(o.buyerName).trim() } : {},
    ...o.companyName !== void 0 ? { companyName: String(o.companyName).trim() } : {},
    ...Array.isArray(o.products) ? { products: o.products } : {},
    ...o.quantity !== void 0 ? { quantity: String(o.quantity).trim() } : {},
    ...o.price !== void 0 ? { price: Math.round(Number(o.price) || 0) } : {},
    ...o.currency !== void 0 ? { currency: String(o.currency).trim() } : {},
    ...o.shippingDetails && typeof o.shippingDetails === "object" ? { shippingDetails: o.shippingDetails } : {},
    ...o.paymentStatus !== void 0 ? { paymentStatus: String(o.paymentStatus) } : {},
    ...o.orderStatus !== void 0 ? { orderStatus: String(o.orderStatus) } : {},
    ...o.notes !== void 0 ? { notes: String(o.notes) } : {},
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq2(exportOrders.id, id)).returning();
  return updated[0] || null;
}
async function deleteOrderRecord(id) {
  if (await shouldUseMysql()) return mysqlDeleteOrder(id);
  await db.delete(exportOrders).where(eq2(exportOrders.id, id));
}
async function listLeads(params) {
  if (await shouldUseMysql()) return mysqlListLeads(params);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  if (shouldUseMemoryStore()) return { items: [], total: 0, page, limit };
  const all = await db.select().from(contactLeads).orderBy(desc2(contactLeads.createdAt), desc2(contactLeads.id));
  const q = params.search?.trim().toLowerCase() || "";
  const filtered = all.filter((l) => {
    if (params.followUpStatus && params.followUpStatus !== "all" && l.followUpStatus !== params.followUpStatus) {
      return false;
    }
    if (!q) return true;
    return l.name.toLowerCase().includes(q) || (l.company || "").toLowerCase().includes(q) || l.email.toLowerCase().includes(q) || (l.country || "").toLowerCase().includes(q);
  });
  const start = (page - 1) * limit;
  return { items: filtered.slice(start, start + limit), total: filtered.length, page, limit };
}
async function createLeadRecord(l) {
  if (await shouldUseMysql()) return mysqlCreateLead(l);
  const inserted = await db.insert(contactLeads).values({
    name: String(l.name).trim(),
    company: String(l.company || "").trim(),
    email: String(l.email).trim().toLowerCase(),
    phone: String(l.phone || "").trim(),
    country: String(l.country || "").trim(),
    message: String(l.message || "").trim(),
    leadSource: String(l.leadSource || "website_contact"),
    followUpStatus: String(l.followUpStatus || "New"),
    internalNotes: String(l.internalNotes || "")
  }).returning();
  return inserted[0];
}
async function updateLeadRecord(id, l) {
  if (await shouldUseMysql()) return mysqlUpdateLead(id, l);
  const updated = await db.update(contactLeads).set({
    ...l.followUpStatus !== void 0 ? { followUpStatus: String(l.followUpStatus) } : {},
    ...l.internalNotes !== void 0 ? { internalNotes: String(l.internalNotes) } : {},
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq2(contactLeads.id, id)).returning();
  return updated[0] || null;
}
async function deleteLeadRecord(id) {
  if (await shouldUseMysql()) return mysqlDeleteLead(id);
  await db.delete(contactLeads).where(eq2(contactLeads.id, id));
}
async function upsertSettingRecord(sectionKey, payload) {
  if (await shouldUseMysql()) return mysqlUpsertSetting(sectionKey, payload);
  const updated = await db.insert(siteSettings).values({ sectionKey, data: payload, updatedAt: /* @__PURE__ */ new Date() }).onConflictDoUpdate({
    target: siteSettings.sectionKey,
    set: { data: payload, updatedAt: /* @__PURE__ */ new Date() }
  }).returning();
  return updated[0];
}
async function listPublicGalleryImages(category) {
  if (await shouldUseMysql()) return mysqlListPublicGalleryImages(category);
  if (shouldUseMemoryStore()) return [];
  const rows = await db.select({
    id: galleryImages.id,
    title: galleryImages.title,
    description: galleryImages.description,
    category: galleryImages.category,
    imageUrl: galleryImages.imageUrl,
    altText: galleryImages.altText,
    displayOrder: galleryImages.displayOrder,
    status: galleryImages.status,
    createdAt: galleryImages.createdAt
  }).from(galleryImages).where(eq2(galleryImages.status, "Published")).orderBy(asc2(galleryImages.displayOrder), desc2(galleryImages.id));
  if (category && category !== "All") {
    return rows.filter((r) => r.category === category);
  }
  return rows;
}
async function listAdminGalleryImages(params) {
  if (await shouldUseMysql()) return mysqlListAdminGalleryImages(params);
  if (shouldUseMemoryStore()) return [];
  const all = await db.select().from(galleryImages).orderBy(asc2(galleryImages.displayOrder), desc2(galleryImages.id));
  const q = params.search?.trim().toLowerCase() || "";
  return all.filter((img) => {
    if (params.category && params.category !== "All" && params.category !== "all" && img.category !== params.category) {
      return false;
    }
    if (params.status && params.status !== "All" && params.status !== "all" && img.status !== params.status) {
      return false;
    }
    if (!q) return true;
    return img.title.toLowerCase().includes(q) || img.description.toLowerCase().includes(q) || img.category.toLowerCase().includes(q) || img.altText.toLowerCase().includes(q);
  });
}
async function getGalleryImageById(id) {
  if (await shouldUseMysql()) return mysqlGetGalleryImageById(id);
  const rows = await db.select().from(galleryImages).where(eq2(galleryImages.id, id)).limit(1);
  return rows[0] || null;
}
async function createGalleryImageRecord(input) {
  if (await shouldUseMysql()) return mysqlCreateGalleryImage(input);
  const inserted = await db.insert(galleryImages).values({
    title: input.title,
    description: input.description,
    category: input.category,
    fileName: input.fileName,
    filePath: input.filePath,
    imageUrl: input.imageUrl,
    altText: input.altText,
    fileSize: input.fileSize,
    mimeType: input.mimeType,
    displayOrder: input.displayOrder,
    status: input.status,
    uploadedBy: input.uploadedBy
  }).returning();
  return inserted[0];
}
async function updateGalleryImageRecord(id, input) {
  if (await shouldUseMysql()) return mysqlUpdateGalleryImage(id, input);
  const updated = await db.update(galleryImages).set({
    ...input.title !== void 0 ? { title: input.title } : {},
    ...input.description !== void 0 ? { description: input.description } : {},
    ...input.category !== void 0 ? { category: input.category } : {},
    ...input.altText !== void 0 ? { altText: input.altText } : {},
    ...input.displayOrder !== void 0 ? { displayOrder: input.displayOrder } : {},
    ...input.status !== void 0 ? { status: input.status } : {},
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq2(galleryImages.id, id)).returning();
  return updated[0] || null;
}
async function deleteGalleryImageRecord(id) {
  if (await shouldUseMysql()) return mysqlDeleteGalleryImage(id);
  await db.delete(galleryImages).where(eq2(galleryImages.id, id));
}
async function reorderGalleryImages(items) {
  if (await shouldUseMysql()) return mysqlReorderGalleryImages(items);
  for (const item of items) {
    await db.update(galleryImages).set({ displayOrder: item.displayOrder, updatedAt: /* @__PURE__ */ new Date() }).where(eq2(galleryImages.id, item.id));
  }
}
async function createMediaAssetRecord(input) {
  if (await shouldUseMysql()) return mysqlCreateMediaAsset(input);
  if (shouldUseMemoryStore()) {
    const item = {
      id: memoryStore.nextId("mediaAssets"),
      filename: input.filename,
      url: input.url,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      altText: input.altText,
      createdAt: /* @__PURE__ */ new Date()
    };
    memoryStore.mediaAssets.push(item);
    return item;
  }
  const inserted = await db.insert(mediaAssets).values({
    filename: input.filename,
    url: input.url,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    altText: input.altText
  }).returning();
  return inserted[0];
}
async function getMediaAssetByIdRecord(id) {
  if (await shouldUseMysql()) return mysqlGetMediaAssetById(id);
  if (shouldUseMemoryStore()) {
    return memoryStore.mediaAssets.find((m) => m.id === id) || null;
  }
  const rows = await db.select().from(mediaAssets).where(eq2(mediaAssets.id, id)).limit(1);
  return rows[0] || null;
}
async function deleteMediaAssetRecord(id) {
  if (await shouldUseMysql()) return mysqlDeleteMediaAsset(id);
  if (shouldUseMemoryStore()) {
    memoryStore.mediaAssets = memoryStore.mediaAssets.filter((m) => m.id !== id);
    return;
  }
  await db.delete(mediaAssets).where(eq2(mediaAssets.id, id));
}
async function deleteMediaAssetByUrlRecord(url) {
  if (await shouldUseMysql()) return mysqlDeleteMediaAssetByUrl(url);
  if (shouldUseMemoryStore()) {
    memoryStore.mediaAssets = memoryStore.mediaAssets.filter((m) => m.url !== url);
    return;
  }
  await db.delete(mediaAssets).where(eq2(mediaAssets.url, url));
}

// src/lib/auth.ts
import crypto3 from "crypto";
function getAuthSecret() {
  const envSecret = process.env.AUTH_TOKEN_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!global._adduAuthSecret) {
    global._adduAuthSecret = crypto3.randomBytes(32).toString("hex");
  }
  return global._adduAuthSecret;
}
function hashPassword(password) {
  const salt = crypto3.randomBytes(16).toString("hex");
  const derived = crypto3.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}
function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const expected = Buffer.from(hashHex, "hex");
    const actual = crypto3.scryptSync(password, salt, expected.length);
    if (actual.length !== expected.length) return false;
    return crypto3.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}
function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlDecode(input) {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  return Buffer.from(padded, "base64").toString("utf8");
}
function createAuthToken(user, ttlMs = 7 * 24 * 60 * 60 * 1e3) {
  const payload = {
    userId: user.id,
    uid: user.uid,
    email: user.email,
    role: user.role,
    exp: Date.now() + ttlMs
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = crypto3.createHmac("sha256", getAuthSecret()).update(encodedPayload).digest();
  return `${encodedPayload}.${base64UrlEncode(signature)}`;
}
function verifyAuthToken(token) {
  if (!token || typeof token !== "string") return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encodedPayload = token.slice(0, dotIdx);
  const encodedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !encodedSig) return null;
  try {
    const expectedSig = crypto3.createHmac("sha256", getAuthSecret()).update(encodedPayload).digest();
    const expectedEncodedSig = base64UrlEncode(expectedSig);
    const a = Buffer.from(encodedSig);
    const b = Buffer.from(expectedEncodedSig);
    if (a.length !== b.length || !crypto3.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(base64UrlDecode(encodedPayload));
    if (!parsed || typeof parsed.userId !== "number" || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp <= Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// src/lib/csv.ts
var FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;
function escapeCsvCell(value) {
  const raw = value === null || value === void 0 ? "" : String(value);
  const safe = FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
function buildCsvDocument(headers, rows) {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  return `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}`;
}
function parseCsvText(csvText) {
  const text2 = csvText.replace(/^\uFEFF/, "");
  const rows = [];
  let currentRow = [];
  let currentField = "";
  let inQuotes = false;
  for (let i = 0; i < text2.length; i++) {
    const ch = text2[i];
    const next = text2[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        currentRow.push(currentField.trim());
        currentField = "";
      } else if (ch === "\r" && next === "\n") {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = "";
      } else {
        currentField += ch;
      }
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((row) => {
    const record = {};
    headers.forEach((header, idx) => {
      record[header] = row[idx] ?? "";
    });
    return record;
  });
}

// src/lib/gemini.ts
import { GoogleGenAI } from "@google/genai";
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in server environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
async function runExportMarketResearch(prompt) {
  const ai = getAiClient();
  const systemInstruction = `You are an international agricultural trade research analyst assisting Addu Global (an Indian fresh fruits and vegetables exporter in Risali, Chhattisgarh, India).
Use Google Search grounding to find real, current export information.
CRITICAL ACCURACY RULES:
1. Never invent certifications, export volumes, prices, or company claims.
2. Clearly separate grounded facts returned by Google Search from AI-drafted commercial copy.
3. Return ONLY valid JSON (no markdown fences) matching this exact shape:
{
  "summary": "Concise executive summary of findings",
  "verifiedFacts": ["Grounded factual bullet 1 with concrete agricultural/trade detail", "..."],
  "aiSuggestions": ["AI-drafted recommendation requiring admin verification before publishing", "..."],
  "extractedProduct": {
    "name": "Product Name",
    "type": "fruit" or "vegetable",
    "categoryHint": "Best matching category name",
    "originRegion": "Indian growing region(s)",
    "shortDescription": "1-2 sentence B2B summary (AI draft)",
    "description": "2-3 sentence editorial export description (AI draft)",
    "varieties": ["Variety 1", "Variety 2"],
    "packagingOptions": ["Standard export carton/bag option 1", "..."],
    "exportDestinations": ["Dubai, UAE", "..."],
    "specifications": {
      "HS Code": "Code if grounded, otherwise Verify before dispatch",
      "Storage Temperature": "...",
      "Peak Season": "...",
      "Transit Mode": "..."
    }
  },
  "seoTitle": "SEO title under 60 chars",
  "seoDescription": "Meta description 120-160 chars",
  "keywords": ["keyword 1", "keyword 2", "keyword 3", "keyword 4", "keyword 5"]
}`;
  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: prompt,
    config: {
      systemInstruction,
      tools: [{ googleSearch: {} }]
    }
  });
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const sources = [];
  const seenUris = /* @__PURE__ */ new Set();
  for (const chunk of chunks) {
    const uri = chunk.web?.uri;
    const title = chunk.web?.title || uri || "Web Source";
    if (uri && !seenUris.has(uri)) {
      seenUris.add(uri);
      sources.push({ title, uri });
    }
  }
  const rawText = (response.text || "").trim();
  const cleanedJson = rawText.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  let parsed;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch {
    parsed = {
      summary: rawText || "Research completed with Google Search grounding.",
      verifiedFacts: [
        "Review the grounded summary and linked external sources before drafting final product specifications."
      ],
      aiSuggestions: [
        "Verify HS codes, seasonal harvest windows, and buyer packaging tolerances before publishing."
      ],
      extractedProduct: {
        name: "Draft Indian Export Produce",
        type: "fruit",
        categoryHint: "Tropical Fruits",
        originRegion: "India",
        shortDescription: "Draft B2B product summary generated from research prompt\u2014requires admin review.",
        description: rawText.slice(0, 600),
        varieties: [],
        packagingOptions: ["Ventilated Export Carton"],
        exportDestinations: ["Dubai, UAE"],
        specifications: {
          "Verification Status": "Draft \u2014 Requires Admin Review"
        }
      },
      seoTitle: "Indian Fresh Produce Export | Addu Global",
      seoDescription: "Explore fresh Indian fruits and vegetables prepared for international B2B wholesale export with Addu Global.",
      keywords: ["Indian produce export", "Addu Global", "Dubai fresh produce"]
    };
  }
  return {
    ...parsed,
    sources
  };
}

// src/lib/mailer.ts
import nodemailer from "nodemailer";
function getSmtpSettings() {
  const host = (process.env.SMTP_HOST || "").trim();
  const port = Number(process.env.SMTP_PORT || 587) || 587;
  const user = (process.env.SMTP_USER || "").trim();
  const pass = (process.env.SMTP_PASS || process.env.SMTP_PASSWORD || "").trim();
  if (!host || !user || !pass) {
    return null;
  }
  const fromAddress = (process.env.SMTP_FROM || "").trim() || `"${COMPANY_CONFIG.companyName}" <${user}>`;
  return { host, port, user, pass, from: fromAddress };
}
function sanitizeHeaderValue(value) {
  return String(value ?? "").replace(/[\r\n]+/g, " ").trim();
}
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function sanitizeCustomerReplyTo(customerEmail) {
  const clean = sanitizeHeaderValue(customerEmail).toLowerCase();
  if (!clean || clean === COMPANY_CONFIG.officialEmail) return void 0;
  const [localPart = "", domainPart = ""] = clean.split("@");
  if (domainPart === "adduglobal.com" && (localPart === "exports" || localPart === "whatsapp-lead")) {
    return void 0;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return void 0;
  return clean;
}
function resolveNotificationRecipient(configuredCompanyEmail) {
  const envTarget = (process.env.COMPANY_NOTIFICATION_EMAIL || "").trim();
  if (envTarget && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(envTarget)) {
    return resolveCompanyEmail(envTarget);
  }
  return resolveCompanyEmail(configuredCompanyEmail);
}
function buildCompanyEmailSignatureText() {
  return [
    "--",
    `${COMPANY_CONFIG.companyName} \xB7 ${COMPANY_CONFIG.tagline}`,
    COMPANY_CONFIG.locationTitle,
    `Email: ${COMPANY_CONFIG.officialEmail}`,
    `Phone / WhatsApp: ${COMPANY_CONFIG.phone}`,
    `Website: ${COMPANY_CONFIG.websiteUrl}`
  ].join("\n");
}
function buildCompanyEmailSignatureHtml() {
  return `
    <div style="margin-top:24px;padding-top:16px;border-top:1px solid #d9e5e7;font-family:'Segoe UI',Arial,sans-serif;font-size:13px;line-height:1.5;color:#27444b;">
      <p style="margin:0;font-weight:700;color:#0B4654;font-size:14px;">${escapeHtml(COMPANY_CONFIG.companyName)}</p>
      <p style="margin:2px 0 8px;color:#FF6D45;font-weight:600;font-size:12px;">${escapeHtml(COMPANY_CONFIG.tagline)}</p>
      <p style="margin:2px 0;">${escapeHtml(COMPANY_CONFIG.locationTitle)}</p>
      <p style="margin:2px 0;">
        Email: <a href="${COMPANY_CONFIG.mailtoHref}" style="color:#0B4654;font-weight:600;text-decoration:none;">${escapeHtml(COMPANY_CONFIG.officialEmail)}</a>
        &nbsp;\xB7&nbsp;
        Phone / WhatsApp: <a href="tel:${COMPANY_CONFIG.phone.replace(/\s+/g, "")}" style="color:#0B4654;text-decoration:none;">${escapeHtml(COMPANY_CONFIG.phone)}</a>
      </p>
    </div>
  `;
}
function buildEnquiryEmailTemplate(input) {
  const ref = sanitizeHeaderValue(input.enquiryReference || "NEW-ENQUIRY");
  const subject = `[ADDU GLOBAL Export Enquiry ${ref}] ${sanitizeHeaderValue(input.productName)} \u2013 ${sanitizeHeaderValue(input.country)}`;
  const text2 = [
    `New B2B Export Enquiry (${ref})`,
    "",
    `Full Name: ${input.fullName}`,
    `Company: ${input.companyName}`,
    `Customer Email: ${input.email}`,
    `WhatsApp / Phone: ${input.whatsappNumber}`,
    `Destination Market: ${input.country}`,
    `Product: ${input.productName}`,
    `Required Quantity: ${input.requiredQuantity}`,
    input.targetPrice ? `Target Price: ${input.targetPrice}` : null,
    `Packaging Preference: ${input.packagingPreference}`,
    `Source: ${input.source || "website"}`,
    input.message ? `
Additional Requirements:
${input.message}` : null,
    "",
    buildCompanyEmailSignatureText()
  ].filter((line) => line !== null).join("\n");
  const html = `
    <div style="background:#f4f8f9;padding:24px;font-family:'Segoe UI',Arial,sans-serif;color:#0C2318;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d9e5e7;border-radius:16px;overflow:hidden;">
        <div style="background:#0B4654;color:#ffffff;padding:20px 24px;">
          <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#FF6D45;font-weight:700;">B2B EXPORT ENQUIRY ALERT</p>
          <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">${escapeHtml(input.productName)} \xB7 ${escapeHtml(input.country)}</h2>
          <p style="margin:4px 0 0;font-size:12px;color:#A8BFC4;">Reference: ${escapeHtml(ref)} \xB7 Source: ${escapeHtml(input.source || "website")}</p>
        </div>
        <div style="padding:24px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#4D6459;width:180px;">Full Name</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.fullName)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Company</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.companyName)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Customer Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(input.email)}" style="color:#0B4654;font-weight:600;">${escapeHtml(input.email)}</a></td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">WhatsApp / Phone</td><td style="padding:8px 0;">${escapeHtml(input.whatsappNumber)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Destination Market</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.country)}</td></tr>
            <tr><td style="padding:8px 0;color:#4D6459;">Required Quantity</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.requiredQuantity)}</td></tr>
            ${input.targetPrice ? `<tr><td style="padding:8px 0;color:#4D6459;">Target Price</td><td style="padding:8px 0;">${escapeHtml(input.targetPrice)}</td></tr>` : ""}
            <tr><td style="padding:8px 0;color:#4D6459;">Packaging Preference</td><td style="padding:8px 0;">${escapeHtml(input.packagingPreference)}</td></tr>
          </table>
          ${input.message ? `<div style="margin-top:16px;padding:14px;background:#F0FDFE;border-radius:10px;border:1px solid #d9e5e7;"><p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#0B4654;text-transform:uppercase;">Additional Requirements</p><p style="margin:0;font-size:14px;line-height:1.5;white-space:pre-line;">${escapeHtml(input.message)}</p></div>` : ""}
          ${buildCompanyEmailSignatureHtml()}
        </div>
      </div>
    </div>
  `;
  return { subject, text: text2, html };
}
function buildContactLeadEmailTemplate(input) {
  const subject = `[ADDU GLOBAL Contact Lead] ${sanitizeHeaderValue(input.name)}${input.country ? ` (${sanitizeHeaderValue(input.country)})` : ""}`;
  const text2 = [
    "New Website Contact Message",
    "",
    `Name: ${input.name}`,
    input.company ? `Company: ${input.company}` : null,
    `Customer Email: ${input.email}`,
    input.phone ? `Phone / WhatsApp: ${input.phone}` : null,
    input.country ? `Country: ${input.country}` : null,
    `Source: ${input.leadSource || "website_contact"}`,
    `
Message:
${input.message}`,
    "",
    buildCompanyEmailSignatureText()
  ].filter((line) => line !== null).join("\n");
  const html = `
    <div style="background:#f4f8f9;padding:24px;font-family:'Segoe UI',Arial,sans-serif;color:#0C2318;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d9e5e7;border-radius:16px;overflow:hidden;">
        <div style="background:#0B4654;color:#ffffff;padding:20px 24px;">
          <p style="margin:0;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#FF6D45;font-weight:700;">WEBSITE CONTACT LEAD</p>
          <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">Message from ${escapeHtml(input.name)}</h2>
        </div>
        <div style="padding:24px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:8px 0;color:#4D6459;width:160px;">Name</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(input.name)}</td></tr>
            ${input.company ? `<tr><td style="padding:8px 0;color:#4D6459;">Company</td><td style="padding:8px 0;">${escapeHtml(input.company)}</td></tr>` : ""}
            <tr><td style="padding:8px 0;color:#4D6459;">Customer Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(input.email)}" style="color:#0B4654;font-weight:600;">${escapeHtml(input.email)}</a></td></tr>
            ${input.phone ? `<tr><td style="padding:8px 0;color:#4D6459;">Phone / WhatsApp</td><td style="padding:8px 0;">${escapeHtml(input.phone)}</td></tr>` : ""}
            ${input.country ? `<tr><td style="padding:8px 0;color:#4D6459;">Country</td><td style="padding:8px 0;">${escapeHtml(input.country)}</td></tr>` : ""}
          </table>
          <div style="margin-top:16px;padding:14px;background:#F0FDFE;border-radius:10px;border:1px solid #d9e5e7;">
            <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#0B4654;text-transform:uppercase;">Message</p>
            <p style="margin:0;font-size:14px;line-height:1.5;white-space:pre-line;">${escapeHtml(input.message)}</p>
          </div>
          ${buildCompanyEmailSignatureHtml()}
        </div>
      </div>
    </div>
  `;
  return { subject, text: text2, html };
}
async function dispatchEmail(params) {
  const smtp = getSmtpSettings();
  if (!smtp) {
    return {
      sent: false,
      reason: "smtp_not_configured",
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject
    };
  }
  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: {
        user: smtp.user,
        pass: smtp.pass
      },
      connectionTimeout: 8e3
    });
    const info = await transporter.sendMail({
      from: smtp.from,
      to: params.to,
      ...params.replyTo ? { replyTo: params.replyTo } : {},
      subject: params.subject,
      text: params.text,
      html: params.html
    });
    return {
      sent: true,
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      messageId: info.messageId
    };
  } catch (err) {
    console.error("[Mailer] Notification email dispatch failed:", {
      code: err?.code,
      message: err?.message || "SMTP transport error",
      to: params.to
    });
    return {
      sent: false,
      reason: err?.code || "smtp_error",
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject
    };
  }
}
async function sendEnquiryNotification(enquiry, configuredCompanyEmail) {
  const to = resolveNotificationRecipient(configuredCompanyEmail);
  const replyTo = sanitizeCustomerReplyTo(enquiry.email);
  const template = buildEnquiryEmailTemplate(enquiry);
  return dispatchEmail({ to, replyTo, ...template });
}
async function sendContactLeadNotification(lead, configuredCompanyEmail) {
  const to = resolveNotificationRecipient(configuredCompanyEmail);
  const replyTo = sanitizeCustomerReplyTo(lead.email);
  const template = buildContactLeadEmailTemplate(lead);
  return dispatchEmail({ to, replyTo, ...template });
}

// src/middleware/auth.ts
var requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing authentication token" });
  }
  const token = authHeader.split("Bearer ")[1];
  try {
    const payload = verifyAuthToken(token);
    if (!payload) {
      return res.status(401).json({ error: "Unauthorized: Invalid or expired session token" });
    }
    const userRecord = await findUserById(payload.userId);
    if (!userRecord) {
      return res.status(401).json({ error: "Unauthorized: Account no longer exists" });
    }
    if (!userRecord.isActive) {
      return res.status(403).json({ error: "Access suspended for this user account" });
    }
    req.user = payload;
    req.userRecord = {
      id: userRecord.id,
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName || "",
      role: userRecord.role,
      permissions: Array.isArray(userRecord.permissions) ? userRecord.permissions : [],
      isActive: userRecord.isActive
    };
    next();
  } catch (error) {
    console.error("[Auth] Verification error:", extractDatabaseError(error));
    return res.status(401).json({ error: "Unauthorized: Authentication check failed" });
  }
};
var requireRole = (allowedRoles) => {
  return (req, res, next) => {
    const role = req.userRecord?.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({
        error: "Insufficient permissions for this action"
      });
    }
    next();
  };
};

// src/middleware/rateLimit.ts
function createRateLimiter(options) {
  const buckets = /* @__PURE__ */ new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) {
        buckets.delete(k);
      }
    }
  }, Math.max(3e4, options.windowMs));
  if (typeof timer.unref === "function") {
    timer.unref();
  }
  return (req, res, next) => {
    const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip || "unknown";
    const key = `${options.keyPrefix}:${ip}`;
    const now = Date.now();
    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      return next();
    }
    if (current.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1e3));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        error: options.message || "Too many requests. Please wait a moment and try again."
      });
    }
    current.count += 1;
    return next();
  };
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var UPLOADS_DIR = path.resolve(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
function resolveGalleryUploadDir() {
  const envDir = (process.env.GALLERY_UPLOAD_DIR || "").trim();
  if (envDir) {
    const target = path.isAbsolute(envDir) ? envDir : path.resolve(__dirname, envDir);
    try {
      fs.mkdirSync(target, { recursive: true });
      return target;
    } catch {
      const fallback = path.resolve(__dirname, "public_html", "uploads", "gallery");
      fs.mkdirSync(fallback, { recursive: true });
      return fallback;
    }
  }
  const hostingerRoot = "/public_html/uploads/gallery";
  try {
    if (fs.existsSync("/public_html")) {
      fs.mkdirSync(hostingerRoot, { recursive: true });
      return hostingerRoot;
    }
  } catch {
  }
  const localDir = path.resolve(__dirname, "public_html", "uploads", "gallery");
  fs.mkdirSync(localDir, { recursive: true });
  return localDir;
}
var GALLERY_UPLOAD_DIR = resolveGalleryUploadDir();
function resolveProductUploadDir() {
  const envDir = (process.env.PRODUCT_UPLOAD_DIR || "").trim();
  if (envDir) {
    const target = path.isAbsolute(envDir) ? envDir : path.resolve(__dirname, envDir);
    try {
      fs.mkdirSync(target, { recursive: true });
      return target;
    } catch {
      const fallback = path.resolve(__dirname, "public_html", "uploads", "products");
      fs.mkdirSync(fallback, { recursive: true });
      return fallback;
    }
  }
  const hostingerRoot = "/public_html/uploads/products";
  try {
    if (fs.existsSync("/public_html")) {
      fs.mkdirSync(hostingerRoot, { recursive: true });
      return hostingerRoot;
    }
  } catch {
  }
  const localDir = path.resolve(__dirname, "public_html", "uploads", "products");
  fs.mkdirSync(localDir, { recursive: true });
  return localDir;
}
var PRODUCT_UPLOAD_DIR = resolveProductUploadDir();
var ALLOWED_IMAGE_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};
var ALLOWED_IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([".jpg", ".jpeg", ".png", ".webp"]);
var storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_IMAGE_MIME_TYPES[file.mimetype] || ".jpg";
    const safeName = `${Date.now()}-${crypto4.randomUUID()}${ext}`;
    cb(null, safeName);
  }
});
var upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and WebP images up to 5 MB are allowed."));
    }
  }
});
var galleryStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(GALLERY_UPLOAD_DIR)) {
      fs.mkdirSync(GALLERY_UPLOAD_DIR, { recursive: true });
    }
    cb(null, GALLERY_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname || "").toLowerCase();
    const mappedExt = ALLOWED_IMAGE_EXTENSIONS.has(rawExt) && rawExt !== ".jpeg" ? rawExt : ALLOWED_IMAGE_MIME_TYPES[file.mimetype] || ".jpg";
    const safeName = `${Date.now()}-${crypto4.randomUUID()}${mappedExt}`;
    cb(null, safeName);
  }
});
var galleryUpload = multer({
  storage: galleryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 20
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mimeOk = Boolean(ALLOWED_IMAGE_MIME_TYPES[file.mimetype]);
    const extOk = ALLOWED_IMAGE_EXTENSIONS.has(ext);
    if (mimeOk && extOk) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, JPEG, PNG, and WEBP image files up to 10 MB are allowed."));
    }
  }
});
var productStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(PRODUCT_UPLOAD_DIR)) {
      fs.mkdirSync(PRODUCT_UPLOAD_DIR, { recursive: true });
    }
    cb(null, PRODUCT_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname || "").toLowerCase();
    const mappedExt = ALLOWED_IMAGE_EXTENSIONS.has(rawExt) && rawExt !== ".jpeg" ? rawExt : ALLOWED_IMAGE_MIME_TYPES[file.mimetype] || ".jpg";
    const safeName = `${Date.now()}-${crypto4.randomUUID()}${mappedExt}`;
    cb(null, safeName);
  }
});
var productUpload = multer({
  storage: productStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 15
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mimeOk = Boolean(ALLOWED_IMAGE_MIME_TYPES[file.mimetype]);
    const extOk = ALLOWED_IMAGE_EXTENSIONS.has(ext);
    if (mimeOk && extOk) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, JPEG, PNG, and WEBP image files up to 10 MB are allowed."));
    }
  }
});
function verifyImageMagicBytes(filePath) {
  try {
    const fd = fs.openSync(filePath, "r");
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    if (bytesRead < 4) return null;
    if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) {
      return "image/jpeg";
    }
    if (bytesRead >= 8 && buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71 && buf[4] === 13 && buf[5] === 10 && buf[6] === 26 && buf[7] === 10) {
      return "image/png";
    }
    if (bytesRead >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      return "image/webp";
    }
    return null;
  } catch {
    return null;
  }
}
function safeUnlinkGalleryFile(fileName) {
  const safeBase = path.basename(String(fileName || ""));
  if (!safeBase || safeBase === "." || safeBase === "..") {
    return { removed: false, missing: true };
  }
  const resolved = path.resolve(GALLERY_UPLOAD_DIR, safeBase);
  if (!resolved.startsWith(GALLERY_UPLOAD_DIR + path.sep)) {
    throw new Error("Blocked unsafe file deletion path outside gallery directory.");
  }
  try {
    fs.unlinkSync(resolved);
    return { removed: true, missing: false };
  } catch (err) {
    if (err?.code === "ENOENT") {
      return { removed: false, missing: true };
    }
    throw err;
  }
}
function safeUnlinkProductFile(fileUrlOrName) {
  const raw = String(fileUrlOrName || "").trim();
  if (!raw) return { removed: false, missing: true };
  let targetDir = null;
  if (raw.startsWith("/uploads/products/")) {
    targetDir = PRODUCT_UPLOAD_DIR;
  } else if (raw.startsWith("/uploads/") && !raw.startsWith("/uploads/gallery/")) {
    targetDir = UPLOADS_DIR;
  } else {
    return { removed: false, missing: true };
  }
  const safeBase = path.basename(raw);
  if (!safeBase || safeBase === "." || safeBase === "..") {
    return { removed: false, missing: true };
  }
  const resolved = path.resolve(targetDir, safeBase);
  if (!resolved.startsWith(targetDir + path.sep)) {
    throw new Error("Blocked unsafe file deletion path outside product uploads directory.");
  }
  try {
    fs.unlinkSync(resolved);
    return { removed: true, missing: false };
  } catch (err) {
    if (err?.code === "ENOENT") {
      return { removed: false, missing: true };
    }
    throw err;
  }
}
function isDisallowedImageString(val) {
  if (typeof val !== "string") return false;
  const trimmed = val.trim().toLowerCase();
  return trimmed.startsWith("data:image/") || trimmed.startsWith("blob:");
}
function containsDisallowedImageData(body) {
  if (isDisallowedImageString(body?.primaryImage)) return true;
  if (Array.isArray(body?.galleryImages)) {
    return body.galleryImages.some((item) => isDisallowedImageString(item));
  }
  return false;
}
function normalizeProductImagesPayload(body, isCreate = false) {
  const next = { ...body };
  const fallback = next.type === "vegetable" ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE;
  let normalizedGallery;
  if (Array.isArray(next.galleryImages)) {
    const seen = /* @__PURE__ */ new Set();
    normalizedGallery = [];
    for (const entry of next.galleryImages) {
      const s = String(entry || "").trim();
      if (!s || s.startsWith("botanical:") || seen.has(s)) continue;
      seen.add(s);
      normalizedGallery.push(s);
    }
    next.galleryImages = normalizedGallery;
  }
  if (next.primaryImage !== void 0 || isCreate) {
    const rawPrimary = String(next.primaryImage || "").trim();
    if (!rawPrimary || rawPrimary.startsWith("botanical:")) {
      next.primaryImage = normalizedGallery && normalizedGallery[0] || fallback;
    } else {
      next.primaryImage = rawPrimary;
    }
    if (normalizedGallery && normalizedGallery.length === 0) {
      next.galleryImages = [next.primaryImage];
    }
  }
  return next;
}
function slugify(text2) {
  return text2.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
}
function escapeXml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function getBaseUrl(req) {
  if (process.env.APP_URL && process.env.APP_URL !== "MY_APP_URL") {
    return process.env.APP_URL.replace(/\/$/, "");
  }
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost:3000";
  return `${proto}://${host}`;
}
async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(
    "/uploads/gallery",
    express.static(GALLERY_UPLOAD_DIR, {
      maxAge: "7d",
      fallthrough: false
    })
  );
  app.use(
    "/uploads/products",
    express.static(PRODUCT_UPLOAD_DIR, {
      maxAge: "7d",
      fallthrough: false
    })
  );
  app.use(
    "/uploads",
    express.static(UPLOADS_DIR, {
      maxAge: "7d",
      fallthrough: false
    })
  );
  const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1e3,
    maxRequests: 40,
    keyPrefix: "auth",
    message: "Too many authentication attempts. Please wait a few minutes and try again."
  });
  const publicLimiter = createRateLimiter({
    windowMs: 60 * 1e3,
    maxRequests: 60,
    keyPrefix: "public"
  });
  const adminLimiter = createRateLimiter({
    windowMs: 60 * 1e3,
    maxRequests: 180,
    keyPrefix: "admin"
  });
  app.get("/api/health", async (_req, res) => {
    try {
      const dbStatus = await checkDatabaseHealth();
      res.json({
        ok: true,
        service: "addu-global",
        database: "connected",
        driver: dbStatus.driver
      });
    } catch {
      res.status(503).json({
        ok: false,
        service: "addu-global",
        database: "disconnected"
      });
    }
  });
  app.get("/api/auth/status", authLimiter, async (_req, res) => {
    try {
      const dbStatus = await checkDatabaseHealth();
      const configured = await hasConfiguredAdmin();
      res.json({
        needsSetup: !configured,
        driver: dbStatus.driver
      });
    } catch (error) {
      const details = extractDatabaseError(error);
      console.error("[Auth] /api/auth/status database error:", details);
      res.status(500).json({ error: "Unable to verify authentication status." });
    }
  });
  app.post("/api/auth/setup", authLimiter, async (req, res) => {
    try {
      const alreadyConfigured = await hasConfiguredAdmin();
      if (alreadyConfigured) {
        return res.status(403).json({
          error: "An administrator account is already configured. Please sign in with your password."
        });
      }
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");
      const displayName = String(req.body?.displayName || "Super Admin").trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: "Please provide a valid administrator email." });
      }
      if (password.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters long." });
      }
      const passwordHash = hashPassword(password);
      const user = await setupInitialAdmin(email, displayName, passwordHash);
      const ipAddress = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip || "";
      try {
        await logLoginAttempt({
          userId: user.id,
          email: user.email,
          status: "setup_success",
          ipAddress,
          userAgent: req.headers["user-agent"] || ""
        });
      } catch (logErr) {
        console.warn("[Auth] Setup audit log warning:", extractDatabaseError(logErr));
      }
      const token = createAuthToken({
        id: user.id,
        uid: user.uid,
        email: user.email,
        role: user.role
      });
      res.status(201).json({
        token,
        user: {
          id: user.id,
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          permissions: Array.isArray(user.permissions) ? user.permissions : ["*"],
          isActive: user.isActive
        }
      });
    } catch (error) {
      const details = extractDatabaseError(error);
      console.error("[Auth] /api/auth/setup database error:", details);
      res.status(500).json({ error: "Initial administrator setup failed." });
    }
  });
  app.post("/api/auth/login", authLimiter, async (req, res) => {
    try {
      const email = String(req.body?.email || "").trim().toLowerCase();
      const password = String(req.body?.password || "");
      const ipAddress = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip || "";
      const userAgent = String(req.headers["user-agent"] || "");
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }
      const user = await findUserByEmail(email);
      if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
        try {
          await logLoginAttempt({
            userId: user?.id ?? null,
            email,
            status: "failed_invalid_credentials",
            ipAddress,
            userAgent
          });
        } catch (logErr) {
          console.warn("[Auth] Login audit log warning:", extractDatabaseError(logErr));
        }
        return res.status(401).json({ error: "Invalid email or password." });
      }
      if (!user.isActive) {
        try {
          await logLoginAttempt({
            userId: user.id,
            email,
            status: "failed_suspended",
            ipAddress,
            userAgent
          });
        } catch (logErr) {
          console.warn("[Auth] Login audit log warning:", extractDatabaseError(logErr));
        }
        return res.status(403).json({ error: "This administrator account is suspended." });
      }
      await touchLastLogin(user.id);
      try {
        await logLoginAttempt({
          userId: user.id,
          email: user.email,
          status: "success",
          ipAddress,
          userAgent
        });
      } catch (logErr) {
        console.warn("[Auth] Login audit log warning:", extractDatabaseError(logErr));
      }
      const token = createAuthToken({
        id: user.id,
        uid: user.uid,
        email: user.email,
        role: user.role
      });
      res.json({
        token,
        user: {
          id: user.id,
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          permissions: Array.isArray(user.permissions) ? user.permissions : [],
          isActive: user.isActive
        }
      });
    } catch (error) {
      const details = extractDatabaseError(error);
      console.error("[Auth] /api/auth/login database error:", details);
      res.status(500).json({ error: "Authentication check failed due to a database error." });
    }
  });
  app.get("/api/auth/me", authLimiter, requireAuth, (req, res) => {
    res.json({ user: req.userRecord });
  });
  app.post("/api/auth/logout", (_req, res) => {
    res.json({ ok: true });
  });
  app.get("/api/public/site", async (_req, res) => {
    try {
      const data = await fetchPublicSiteData();
      if (data?.settings?.contact && typeof data.settings.contact === "object") {
        data.settings.contact = {
          ...data.settings.contact,
          email: resolveCompanyEmail(data.settings.contact.email)
        };
      }
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load website data" });
    }
  });
  app.get("/api/public/products/:slug", async (req, res) => {
    try {
      const product = await fetchProductBySlug(req.params.slug, false);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      const siteData = await fetchPublicSiteData();
      const related = siteData.products.filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.type === product.type)).slice(0, 4);
      res.json({ product, related });
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load product" });
    }
  });
  app.get("/api/public/blogs/:slug", async (req, res) => {
    try {
      const blog = await fetchBlogBySlug(req.params.slug, false);
      if (!blog) {
        return res.status(404).json({ error: "Article not found" });
      }
      const siteData = await fetchPublicSiteData();
      const related = (siteData.blogs || []).filter((b) => b.id !== blog.id).slice(0, 3);
      res.json({ blog, related });
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load article" });
    }
  });
  app.post("/api/public/newsletter", publicLimiter, async (req, res) => {
    try {
      const rawEmail = String(req.body?.email || "").trim().toLowerCase();
      if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
        return res.status(400).json({ error: "Please provide a valid email address." });
      }
      await db.insert(newsletterSubscribers).values({ email: rawEmail.slice(0, 150) }).onConflictDoNothing();
      res.status(201).json({ ok: true });
    } catch (error) {
      res.status(500).json({ error: error.message || "Unable to subscribe right now." });
    }
  });
  app.post("/api/public/enquiries", publicLimiter, async (req, res) => {
    try {
      const {
        fullName,
        companyName,
        email,
        whatsappNumber,
        country,
        productId,
        productName,
        requiredQuantity,
        targetPrice,
        packagingPreference,
        message,
        source
      } = req.body || {};
      if (!fullName || typeof fullName !== "string" || fullName.trim().length < 2) {
        return res.status(400).json({ error: "Please provide your full name." });
      }
      if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ error: "Please provide a valid email address." });
      }
      if (!whatsappNumber || typeof whatsappNumber !== "string" || whatsappNumber.trim().length < 6) {
        return res.status(400).json({ error: "Please provide a valid WhatsApp or phone number." });
      }
      if (!country || typeof country !== "string") {
        return res.status(400).json({ error: "Please select or enter your destination country." });
      }
      if (!productName || typeof productName !== "string") {
        return res.status(400).json({ error: "Please select the product you are interested in." });
      }
      const saved = await createEnquiryRecord({
        fullName: fullName.trim().slice(0, 120),
        companyName: (companyName || "Direct Wholesale Buyer").toString().trim().slice(0, 150),
        email: email.trim().slice(0, 150),
        whatsappNumber: whatsappNumber.trim().slice(0, 50),
        country: country.trim().slice(0, 80),
        productId: typeof productId === "number" ? productId : null,
        productName: productName.trim().slice(0, 150),
        requiredQuantity: (requiredQuantity || "To be discussed").toString().trim().slice(0, 120),
        targetPrice: (targetPrice || "").toString().trim().slice(0, 120),
        packagingPreference: (packagingPreference || "Standard Export Carton").toString().trim().slice(0, 120),
        message: (message || "").toString().trim().slice(0, 2e3),
        source: typeof source === "string" ? source.slice(0, 40) : "website"
      });
      let configuredContactEmail = COMPANY_CONFIG.officialEmail;
      try {
        const site = await fetchPublicSiteData();
        configuredContactEmail = site.settings?.contact?.email;
      } catch {
      }
      const notification = await sendEnquiryNotification(
        {
          enquiryReference: saved?.enquiryReference || `ENQ-${saved.id}`,
          fullName: saved.fullName,
          companyName: saved.companyName,
          email: saved.email,
          whatsappNumber: saved.whatsappNumber,
          country: saved.country,
          productName: saved.productName,
          requiredQuantity: saved.requiredQuantity,
          targetPrice: saved?.targetPrice || "",
          packagingPreference: saved.packagingPreference,
          message: saved.message || "",
          source: saved.source
        },
        configuredContactEmail
      );
      res.status(201).json({
        enquiry: saved,
        notification: {
          to: notification.to,
          replyTo: notification.replyTo || null,
          sent: notification.sent
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message || "Unable to submit enquiry" });
    }
  });
  app.post("/api/public/leads", publicLimiter, async (req, res) => {
    try {
      const { name, company, email, phone, country, message, leadSource } = req.body || {};
      if (!name || String(name).trim().length < 2) {
        return res.status(400).json({ error: "Please provide your name." });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
        return res.status(400).json({ error: "Please provide a valid email address." });
      }
      if (!message || String(message).trim().length < 3) {
        return res.status(400).json({ error: "Please share a brief message." });
      }
      const lead = await createLeadRecord({
        name: String(name).trim().slice(0, 140),
        company: String(company || "").trim().slice(0, 160),
        email: String(email).trim().slice(0, 160),
        phone: String(phone || "").trim().slice(0, 60),
        country: String(country || "").trim().slice(0, 90),
        message: String(message).trim().slice(0, 2e3),
        leadSource: String(leadSource || "website_contact").slice(0, 60)
      });
      let configuredContactEmail = COMPANY_CONFIG.officialEmail;
      try {
        const site = await fetchPublicSiteData();
        configuredContactEmail = site.settings?.contact?.email;
      } catch {
      }
      const notification = await sendContactLeadNotification(
        {
          name: lead.name,
          company: lead.company || "",
          email: lead.email,
          phone: lead.phone || "",
          country: lead.country || "",
          message: lead.message,
          leadSource: lead.leadSource
        },
        configuredContactEmail
      );
      res.status(201).json({
        lead,
        notification: {
          to: notification.to,
          replyTo: notification.replyTo || null,
          sent: notification.sent
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message || "Unable to save contact lead" });
    }
  });
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const site = await fetchPublicSiteData();
      const base = getBaseUrl(req);
      const staticRoutes = [
        "/",
        "/products",
        "/fruits",
        "/vegetables",
        "/about",
        "/markets",
        "/quality",
        "/gallery",
        "/blog",
        "/contact"
      ];
      const urls = [
        ...staticRoutes.map((route) => ({
          loc: `${base}${route}`,
          changefreq: "weekly",
          priority: route === "/" ? "1.0" : "0.8"
        })),
        ...site.products.map((prod) => ({
          loc: `${base}/products/${prod.slug}`,
          changefreq: "weekly",
          priority: "0.9"
        })),
        ...(site.blogs || []).map((post) => ({
          loc: `${base}/blog/${post.slug}`,
          changefreq: "weekly",
          priority: "0.8"
        }))
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
      ).join("\n")}
</urlset>`;
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.send(xml);
    } catch (error) {
      res.status(500).send("Unable to generate sitemap");
    }
  });
  app.get("/robots.txt", async (req, res) => {
    try {
      const site = await fetchPublicSiteData();
      const seo = site.settings.seo || {};
      const base = getBaseUrl(req);
      const customRobots = typeof seo.robotsTxt === "string" && seo.robotsTxt.trim() ? seo.robotsTxt.replace(/Sitemap:\s*\/sitemap\.xml/i, `Sitemap: ${base}/sitemap.xml`) : `User-agent: *
Allow: /
Disallow: /admin/
Sitemap: ${base}/sitemap.xml`;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.send(customRobots);
    } catch {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.send("User-agent: *\nAllow: /\nDisallow: /admin/");
    }
  });
  app.get("/api/admin/me", adminLimiter, requireAuth, (req, res) => {
    res.json({ user: req.userRecord });
  });
  app.get("/api/admin/overview", adminLimiter, requireAuth, async (_req, res) => {
    try {
      const overview = await fetchDashboardOverview();
      res.json(overview);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load overview" });
    }
  });
  app.get("/api/dashboard/stats", adminLimiter, requireAuth, async (_req, res) => {
    try {
      const overview = await fetchDashboardOverview();
      res.json(overview);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load dashboard stats" });
    }
  });
  app.get("/api/admin/bootstrap", adminLimiter, requireAuth, async (_req, res) => {
    try {
      const data = await fetchAllAdminData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load admin records" });
    }
  });
  app.get("/api/products", publicLimiter, async (req, res) => {
    try {
      const result = await listProducts({
        search: typeof req.query.search === "string" ? req.query.search : void 0,
        type: typeof req.query.type === "string" ? req.query.type : void 0,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to list products" });
    }
  });
  app.post(
    "/api/products",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const body = req.body || {};
        if (!body.name || typeof body.name !== "string") {
          return res.status(400).json({ error: "Product name is required." });
        }
        const product = await createProductRecord(body);
        res.status(201).json({ product });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create product" });
      }
    }
  );
  app.put(
    "/api/products/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid product ID." });
        }
        const product = await updateProductRecord(id, req.body || {});
        if (!product) return res.status(404).json({ error: "Product not found." });
        res.json({ product });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update product" });
      }
    }
  );
  app.delete(
    "/api/products/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await deleteProductRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete product" });
      }
    }
  );
  app.get("/api/buyers", adminLimiter, requireAuth, async (req, res) => {
    try {
      const result = await listBuyers({
        search: typeof req.query.search === "string" ? req.query.search : void 0,
        status: typeof req.query.status === "string" ? req.query.status : void 0,
        country: typeof req.query.country === "string" ? req.query.country : void 0,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load buyers" });
    }
  });
  app.post(
    "/api/buyers",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const b = req.body || {};
        if (!b.companyName || !b.contactPerson || !b.country || !b.email) {
          return res.status(400).json({ error: "Company name, contact person, country, and email are required." });
        }
        const buyer = await createBuyerRecord(b);
        res.status(201).json({ buyer });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create buyer" });
      }
    }
  );
  app.put(
    "/api/buyers/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const buyer = await updateBuyerRecord(id, req.body || {});
        if (!buyer) return res.status(404).json({ error: "Buyer not found." });
        res.json({ buyer });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update buyer" });
      }
    }
  );
  app.delete(
    "/api/buyers/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await deleteBuyerRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete buyer" });
      }
    }
  );
  app.get("/api/orders", adminLimiter, requireAuth, async (req, res) => {
    try {
      const result = await listOrders({
        search: typeof req.query.search === "string" ? req.query.search : void 0,
        orderStatus: typeof req.query.orderStatus === "string" ? req.query.orderStatus : void 0,
        paymentStatus: typeof req.query.paymentStatus === "string" ? req.query.paymentStatus : void 0,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load orders" });
    }
  });
  app.post(
    "/api/orders",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const o = req.body || {};
        if (!o.buyerName || !o.companyName || !o.quantity) {
          return res.status(400).json({ error: "Buyer name, company name, and quantity are required." });
        }
        const order = await createOrderRecord(o);
        res.status(201).json({ order });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create export order" });
      }
    }
  );
  app.put(
    "/api/orders/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const order = await updateOrderRecord(Number(req.params.id), req.body || {});
        if (!order) return res.status(404).json({ error: "Export order not found." });
        res.json({ order });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update export order" });
      }
    }
  );
  app.delete(
    "/api/orders/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await deleteOrderRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete export order" });
      }
    }
  );
  app.get("/api/leads", adminLimiter, requireAuth, async (req, res) => {
    try {
      const result = await listLeads({
        search: typeof req.query.search === "string" ? req.query.search : void 0,
        followUpStatus: typeof req.query.followUpStatus === "string" ? req.query.followUpStatus : void 0,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50
      });
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load leads" });
    }
  });
  app.post(
    "/api/leads",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const l = req.body || {};
        if (!l.name || !l.email) {
          return res.status(400).json({ error: "Name and email are required." });
        }
        const lead = await createLeadRecord(l);
        res.status(201).json({ lead });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create contact lead" });
      }
    }
  );
  app.patch(
    "/api/leads/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const lead = await updateLeadRecord(Number(req.params.id), req.body || {});
        if (!lead) return res.status(404).json({ error: "Lead not found." });
        res.json({ lead });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update lead" });
      }
    }
  );
  app.delete(
    "/api/leads/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await deleteLeadRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete lead" });
      }
    }
  );
  app.get("/api/enquiries", adminLimiter, requireAuth, async (_req, res) => {
    try {
      const data = await fetchAllAdminData();
      res.json({ items: data.enquiries, total: data.enquiries.length });
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load enquiries" });
    }
  });
  app.post("/api/enquiries", publicLimiter, async (req, res) => {
    try {
      const {
        fullName,
        companyName,
        email,
        whatsappNumber,
        country,
        productId,
        productName,
        requiredQuantity,
        targetPrice,
        packagingPreference,
        message,
        source
      } = req.body || {};
      if (!fullName || !email || !whatsappNumber || !country || !productName) {
        return res.status(400).json({ error: "Missing required enquiry fields." });
      }
      const saved = await createEnquiryRecord({
        fullName: String(fullName).trim(),
        companyName: String(companyName || "Direct Wholesale Buyer").trim(),
        email: String(email).trim(),
        whatsappNumber: String(whatsappNumber).trim(),
        country: String(country).trim(),
        productId: typeof productId === "number" ? productId : null,
        productName: String(productName).trim(),
        requiredQuantity: String(requiredQuantity || "To be discussed").trim(),
        targetPrice: String(targetPrice || "").trim(),
        packagingPreference: String(packagingPreference || "Standard Export Carton").trim(),
        message: String(message || "").trim(),
        source: String(source || "website")
      });
      res.status(201).json({ enquiry: saved });
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to save enquiry" });
    }
  });
  app.post(
    "/api/enquiries/:id/convert-order",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const enquiryId = Number(req.params.id);
        const body = req.body || {};
        const order = await convertEnquiryToExportOrder(enquiryId, {
          price: Number(body.price) || 0,
          currency: body.currency ? String(body.currency) : "USD",
          quantity: body.quantity ? String(body.quantity) : void 0,
          shippingDetails: body.shippingDetails && typeof body.shippingDetails === "object" ? body.shippingDetails : void 0,
          paymentStatus: body.paymentStatus ? String(body.paymentStatus) : "Pending",
          orderStatus: body.orderStatus ? String(body.orderStatus) : "Confirmed",
          notes: body.notes ? String(body.notes) : void 0
        });
        res.status(201).json({ order });
      } catch (error) {
        res.status(400).json({ error: error.message || "Failed to convert enquiry to order" });
      }
    }
  );
  app.get("/api/settings", async (_req, res) => {
    try {
      const site = await fetchPublicSiteData();
      res.json({ settings: site.settings });
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load settings" });
    }
  });
  app.put(
    "/api/settings/:sectionKey",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const sectionKey = String(req.params.sectionKey).trim();
        const payload = req.body?.data;
        if (!payload || typeof payload !== "object") {
          return res.status(400).json({ error: "Invalid settings data payload." });
        }
        const setting = await upsertSettingRecord(sectionKey, payload);
        res.json({ setting });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to save settings" });
      }
    }
  );
  app.post(
    "/api/admin/products",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const body = req.body || {};
        if (!body.name || typeof body.name !== "string") {
          return res.status(400).json({ error: "Product name is required." });
        }
        if (containsDisallowedImageData(body)) {
          return res.status(400).json({
            error: "Base64 data URLs and temporary blob URLs are not allowed. Upload product images to server storage first."
          });
        }
        const normalized = normalizeProductImagesPayload(body, true);
        const created = await createProductRecord(normalized);
        res.status(201).json({ product: created });
      } catch (error) {
        console.error("Create product error:", error);
        res.status(500).json({ error: error.message || "Failed to create product" });
      }
    }
  );
  app.put(
    "/api/admin/products/:id",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid product ID." });
        }
        const body = req.body || {};
        if (containsDisallowedImageData(body)) {
          return res.status(400).json({
            error: "Base64 data URLs and temporary blob URLs are not allowed. Upload product images to server storage first."
          });
        }
        const normalized = normalizeProductImagesPayload(body, false);
        const updated = await updateProductRecord(id, normalized);
        if (!updated) {
          return res.status(404).json({ error: "Product not found." });
        }
        res.json({ product: updated });
      } catch (error) {
        console.error("Update product error:", error);
        res.status(500).json({ error: error.message || "Failed to update product" });
      }
    }
  );
  app.delete(
    "/api/admin/products/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await deleteProductRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete product" });
      }
    }
  );
  app.patch(
    "/api/admin/products/reorder",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const items = req.body?.items;
        if (!Array.isArray(items)) {
          return res.status(400).json({ error: "Expected items array." });
        }
        const updates = items.filter(
          (item) => typeof item?.id === "number" && typeof item?.sortOrder === "number"
        ).map((item) => ({ id: item.id, sortOrder: item.sortOrder }));
        if (updates.length > 0) {
          await reorderProductRecords(updates);
        }
        res.json({ ok: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to reorder products" });
      }
    }
  );
  app.post(
    "/api/admin/products/import-csv",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const csvText = String(req.body?.csvText || "");
        const rows = parseCsvText(csvText);
        if (rows.length === 0) {
          return res.status(400).json({ error: "CSV contains no valid data rows." });
        }
        const allCats = await db.select().from(categories);
        const catByName = new Map(allCats.map((c) => [c.name.toLowerCase(), c]));
        let importedCount = 0;
        for (const row of rows) {
          const name = row["name"] || row["product name"];
          if (!name) continue;
          const slug = slugify(row["slug"] || name);
          const type = (row["type"] || "").toLowerCase() === "vegetable" ? "vegetable" : "fruit";
          const catName = row["category"] || row["categoryname"] || (type === "fruit" ? "Tropical Fruits" : "Fresh Vegetables");
          const cat = catByName.get(catName.toLowerCase());
          const varieties = (row["varieties"] || "").split("|").map((v) => v.trim()).filter(Boolean);
          const packagingOptions = (row["packaging"] || row["packagingoptions"] || "").split("|").map((v) => v.trim()).filter(Boolean);
          const exportDestinations = (row["destinations"] || row["exportdestinations"] || "Dubai, UAE").split("|").map((v) => v.trim()).filter(Boolean);
          await db.insert(products).values({
            name,
            slug,
            type,
            categoryId: cat?.id ?? null,
            categoryName: cat?.name || catName,
            shortDescription: row["shortdescription"] || row["description"] || `${name} sourced from India for international wholesale.`,
            description: row["description"] || row["shortdescription"] || `${name} graded and packed for export.`,
            originCountry: row["origin"] || "India",
            originRegion: row["region"] || "India",
            varieties,
            packagingOptions: packagingOptions.length ? packagingOptions : ["Ventilated Export Carton"],
            exportDestinations,
            specifications: {
              "Transit Mode": row["transit"] || "Air & Sea Freight"
            },
            availabilityStatus: row["availability"] || "In Season",
            primaryImage: type === "vegetable" ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE,
            galleryImages: [
              type === "vegetable" ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE
            ],
            imageAlt: `${name} export produce from India`,
            isPublished: (row["published"] || "true").toLowerCase() !== "false"
          }).onConflictDoUpdate({
            target: products.slug,
            set: {
              name,
              shortDescription: row["shortdescription"] || row["description"] || `${name} sourced from India.`,
              updatedAt: /* @__PURE__ */ new Date()
            }
          });
          importedCount++;
        }
        res.json({ importedCount });
      } catch (error) {
        res.status(500).json({ error: error.message || "CSV import failed" });
      }
    }
  );
  app.get("/api/admin/products/export-csv", requireAuth, async (_req, res) => {
    try {
      const allProducts = await db.select().from(products).orderBy(asc3(products.sortOrder), asc3(products.id));
      const headers = [
        "Name",
        "Slug",
        "Type",
        "Category",
        "Origin",
        "Region",
        "Varieties",
        "Packaging",
        "Destinations",
        "Availability",
        "Published",
        "ShortDescription"
      ];
      const rows = allProducts.map((p) => [
        p.name,
        p.slug,
        p.type,
        p.categoryName,
        p.originCountry,
        p.originRegion,
        p.varieties.join(" | "),
        p.packagingOptions.join(" | "),
        p.exportDestinations.join(" | "),
        p.availabilityStatus,
        p.isPublished ? "true" : "false",
        p.shortDescription
      ]);
      const csv = buildCsvDocument(headers, rows);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="addu-global-products.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ error: error.message || "Export failed" });
    }
  });
  app.post(
    "/api/admin/categories",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const body = req.body || {};
        if (!body.name) return res.status(400).json({ error: "Category name is required." });
        const slug = slugify(body.slug || body.name);
        const inserted = await db.insert(categories).values({
          name: String(body.name).trim(),
          slug,
          type: body.type === "vegetable" ? "vegetable" : "fruit",
          description: String(body.description || ""),
          sortOrder: Number(body.sortOrder) || 0,
          isActive: body.isActive !== void 0 ? Boolean(body.isActive) : true,
          seoTitle: String(body.seoTitle || ""),
          seoDescription: String(body.seoDescription || "")
        }).returning();
        res.status(201).json({ category: inserted[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create category" });
      }
    }
  );
  app.put(
    "/api/admin/categories/:id",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const body = req.body || {};
        const updated = await db.update(categories).set({
          ...body.name !== void 0 ? { name: String(body.name).trim() } : {},
          ...body.description !== void 0 ? { description: String(body.description) } : {},
          ...body.sortOrder !== void 0 ? { sortOrder: Number(body.sortOrder) } : {},
          ...body.isActive !== void 0 ? { isActive: Boolean(body.isActive) } : {},
          ...body.seoTitle !== void 0 ? { seoTitle: String(body.seoTitle) } : {},
          ...body.seoDescription !== void 0 ? { seoDescription: String(body.seoDescription) } : {}
        }).where(eq3(categories.id, id)).returning();
        if (updated.length > 0 && body.name) {
          await db.update(products).set({ categoryName: updated[0].name }).where(eq3(products.categoryId, id));
        }
        res.json({ category: updated[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update category" });
      }
    }
  );
  app.delete(
    "/api/admin/categories/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        await db.delete(categories).where(eq3(categories.id, id));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete category" });
      }
    }
  );
  app.patch(
    "/api/admin/enquiries/:id",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const body = req.body || {};
        const allowedStatuses = ["New", "Contacted", "Quoted", "Negotiation", "Converted", "Closed"];
        const nextStatus = body.status && allowedStatuses.includes(body.status) ? body.status : void 0;
        const updated = await db.update(enquiries).set({
          ...nextStatus ? { status: nextStatus } : {},
          ...body.internalNotes !== void 0 ? { internalNotes: String(body.internalNotes) } : {},
          ...body.followUpDate !== void 0 ? { followUpDate: String(body.followUpDate) } : {},
          ...body.isRead !== void 0 ? { isRead: Boolean(body.isRead) } : {},
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(enquiries.id, id)).returning();
        if (updated.length === 0) {
          return res.status(404).json({ error: "Enquiry not found." });
        }
        res.json({ enquiry: updated[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update enquiry" });
      }
    }
  );
  app.delete(
    "/api/admin/enquiries/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        await db.delete(enquiries).where(eq3(enquiries.id, id));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete enquiry" });
      }
    }
  );
  app.get("/api/admin/enquiries/export-csv", requireAuth, async (_req, res) => {
    try {
      const all = await db.select().from(enquiries).orderBy(desc3(enquiries.createdAt));
      const headers = [
        "ID",
        "Date",
        "Full Name",
        "Company",
        "Email",
        "WhatsApp",
        "Country",
        "Product",
        "Quantity",
        "Packaging",
        "Status",
        "Follow-up Date",
        "Source",
        "Message",
        "Internal Notes"
      ];
      const rows = all.map((e) => [
        e.id,
        e.createdAt ? new Date(e.createdAt).toISOString() : "",
        e.fullName,
        e.companyName,
        e.email,
        e.whatsappNumber,
        e.country,
        e.productName,
        e.requiredQuantity,
        e.packagingPreference,
        e.status,
        e.followUpDate || "",
        e.source,
        e.message || "",
        e.internalNotes || ""
      ]);
      const csv = buildCsvDocument(headers, rows);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", 'attachment; filename="addu-global-enquiries.csv"');
      res.send(csv);
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to export enquiries" });
    }
  });
  app.put(
    "/api/admin/settings/:sectionKey",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const sectionKey = String(req.params.sectionKey).trim();
        const allowedKeys = [
          "heroConfig",
          "hero",
          "about",
          "advantages",
          "features",
          "markets",
          "process",
          "quality",
          "contact",
          "whatsapp",
          "seo",
          "footer",
          "layout",
          "general"
        ];
        if (!allowedKeys.includes(sectionKey)) {
          return res.status(400).json({ error: "Unknown settings section key." });
        }
        const payload = req.body?.data;
        if (!payload || typeof payload !== "object") {
          return res.status(400).json({ error: "Invalid settings data payload." });
        }
        const updated = await upsertSettingRecord(sectionKey, payload);
        res.json({ setting: updated });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to save settings" });
      }
    }
  );
  app.post(
    "/api/admin/products/upload",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    (req, res, next) => {
      productUpload.array("images", 15)(req, res, (err) => {
        if (err) {
          return res.status(400).json({ error: err.message || "Invalid product image upload." });
        }
        next();
      });
    },
    async (req, res) => {
      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) {
        return res.status(400).json({ error: "Please select at least one JPG, PNG, or WebP image." });
      }
      const uploadedAssets = [];
      try {
        for (const file of files) {
          const resolved = path.resolve(PRODUCT_UPLOAD_DIR, file.filename);
          if (!resolved.startsWith(PRODUCT_UPLOAD_DIR + path.sep)) {
            throw new Error("Blocked invalid product image path.");
          }
          const detectedMime = verifyImageMagicBytes(resolved);
          if (!detectedMime) {
            try {
              fs.unlinkSync(resolved);
            } catch {
            }
            return res.status(400).json({
              error: `Uploaded file "${file.originalname}" is not a valid JPG, PNG, or WEBP image.`
            });
          }
          const url = `/uploads/products/${file.filename}`;
          const altText = String(
            req.body?.altText || file.originalname?.replace(/\.[^.]+$/, "") || "Addu Global export product"
          ).trim();
          const asset = await createMediaAssetRecord({
            filename: file.filename,
            url,
            mimeType: detectedMime,
            sizeBytes: file.size,
            altText
          });
          uploadedAssets.push(asset);
        }
        res.status(201).json({
          assets: uploadedAssets,
          urls: uploadedAssets.map((a) => a.url)
        });
      } catch (error) {
        for (const file of files) {
          try {
            safeUnlinkProductFile(`/uploads/products/${file.filename}`);
          } catch {
          }
        }
        res.status(500).json({ error: error.message || "Product image upload failed" });
      }
    }
  );
  app.delete(
    "/api/admin/products/image",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const url = String(req.body?.url || req.query?.url || "").trim();
        if (!url) {
          return res.status(400).json({ error: "Image URL is required." });
        }
        if (isDisallowedImageString(url)) {
          return res.status(400).json({ error: "Invalid image URL." });
        }
        let removedFromDisk = false;
        if (url.startsWith("/uploads/products/") || url.startsWith("/uploads/") && !url.startsWith("/uploads/gallery/")) {
          const unlinkResult = safeUnlinkProductFile(url);
          removedFromDisk = unlinkResult.removed;
          await deleteMediaAssetByUrlRecord(url);
        }
        res.json({ deleted: true, removedFromDisk });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete product image" });
      }
    }
  );
  app.post(
    "/api/admin/upload",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    (req, res, next) => {
      upload.single("image")(req, res, (err) => {
        if (err) {
          return res.status(400).json({ error: err.message || "Invalid image upload." });
        }
        next();
      });
    },
    async (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "No image file provided." });
        }
        const resolved = path.resolve(UPLOADS_DIR, req.file.filename);
        if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
          return res.status(400).json({ error: "Invalid upload path." });
        }
        const detectedMime = verifyImageMagicBytes(resolved);
        if (!detectedMime) {
          try {
            fs.unlinkSync(resolved);
          } catch {
          }
          return res.status(400).json({ error: "Invalid JPG, PNG, or WebP image content." });
        }
        const url = `/uploads/${req.file.filename}`;
        const altText = String(req.body?.altText || req.file.originalname || "Addu Global produce image");
        const asset = await createMediaAssetRecord({
          filename: req.file.filename,
          url,
          mimeType: detectedMime,
          sizeBytes: req.file.size,
          altText
        });
        res.status(201).json({ asset });
      } catch (error) {
        res.status(500).json({ error: error.message || "Image upload failed" });
      }
    }
  );
  app.delete(
    "/api/admin/media/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const existing = await getMediaAssetByIdRecord(id);
        if (existing) {
          const url = String(existing.url || "");
          if (url.startsWith("/uploads/products/")) {
            safeUnlinkProductFile(url);
          } else {
            const filename = path.basename(existing.filename);
            const resolved = path.resolve(UPLOADS_DIR, filename);
            if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
              fs.unlinkSync(resolved);
            }
          }
          await deleteMediaAssetRecord(id);
        }
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete media asset" });
      }
    }
  );
  app.post(
    "/api/admin/research",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const prompt = String(req.body?.prompt || "").trim();
        if (prompt.length < 5) {
          return res.status(400).json({ error: "Please enter a research prompt." });
        }
        const result = await runExportMarketResearch(prompt);
        const saved = await db.insert(researchLogs).values({
          prompt,
          summary: result.summary,
          verifiedFacts: result.verifiedFacts || [],
          aiSuggestions: result.aiSuggestions || [],
          extractedProduct: result.extractedProduct || {},
          seoTitle: result.seoTitle || "",
          seoDescription: result.seoDescription || "",
          keywords: result.keywords || [],
          sources: result.sources || [],
          createdByUid: req.user?.uid || ""
        }).returning();
        res.status(201).json({ research: saved[0] });
      } catch (error) {
        console.error("Research assistant error:", error);
        res.status(500).json({ error: error.message || "Research request failed" });
      }
    }
  );
  app.post(
    "/api/admin/research/:id/convert",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const rows = await db.select().from(researchLogs).where(eq3(researchLogs.id, id)).limit(1);
        if (rows.length === 0) {
          return res.status(404).json({ error: "Research log not found." });
        }
        const log = rows[0];
        const ext = log.extractedProduct || {};
        const name = String(ext.name || "Draft Export Product");
        const type = ext.type === "vegetable" ? "vegetable" : "fruit";
        const slug = `${slugify(name)}-draft-${Date.now().toString().slice(-4)}`;
        const allCats = await db.select().from(categories);
        const matchedCat = allCats.find(
          (c) => c.type === type && c.name.toLowerCase() === String(ext.categoryHint || "").toLowerCase()
        ) || allCats.find((c) => c.type === type);
        const created = await db.insert(products).values({
          name,
          slug,
          type,
          categoryId: matchedCat?.id ?? null,
          categoryName: matchedCat?.name || (type === "fruit" ? "Tropical Fruits" : "Fresh Vegetables"),
          shortDescription: String(ext.shortDescription || log.summary.slice(0, 180)),
          description: String(ext.description || log.summary),
          originCountry: "India",
          originRegion: String(ext.originRegion || "India"),
          varieties: Array.isArray(ext.varieties) ? ext.varieties : [],
          packagingOptions: Array.isArray(ext.packagingOptions) ? ext.packagingOptions : ["Ventilated Export Carton"],
          exportDestinations: Array.isArray(ext.exportDestinations) ? ext.exportDestinations : ["Dubai, UAE"],
          specifications: ext.specifications && typeof ext.specifications === "object" ? ext.specifications : { "Verification Status": "Draft \u2014 Review before publishing" },
          availabilityStatus: "In Season",
          primaryImage: type === "vegetable" ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE,
          galleryImages: [
            type === "vegetable" ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE
          ],
          imageAlt: `${name} export from India`,
          isPublished: false,
          isFeatured: false,
          seoTitle: log.seoTitle || `${name} | Addu Global`,
          seoDescription: log.seoDescription || "",
          seoKeywords: (log.keywords || []).join(", "),
          canonicalUrl: `/products/${slug}`
        }).returning();
        await db.update(researchLogs).set({ convertedProductId: created[0].id }).where(eq3(researchLogs.id, id));
        res.status(201).json({ product: created[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to convert research to draft product" });
      }
    }
  );
  app.post(
    "/api/admin/research/:id/convert-blog",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const rows = await db.select().from(researchLogs).where(eq3(researchLogs.id, id)).limit(1);
        if (rows.length === 0) {
          return res.status(404).json({ error: "Research log not found." });
        }
        const log = rows[0];
        const ext = log.extractedProduct || {};
        const title = ext.name ? `${ext.name}: International Export Market Guide` : "Indian Fresh Produce Export Brief";
        const slug = `${slugify(title)}-draft-${Date.now().toString().slice(-4)}`;
        const factsText = (log.verifiedFacts || []).map((f) => `- ${f}`).join("\n");
        const draftBody = `${log.summary}

Key Grounded Trade Observations:
${factsText}

${ext.description || ""}

(Editorial Note: Draft generated from research log \u2014 verify facts, sourcing season, and formatting before publishing.)`;
        const created = await db.insert(blogs).values({
          title,
          slug,
          excerpt: log.summary.slice(0, 220),
          content: draftBody,
          category: "Export Insights",
          coverImage: "/src/assets/images/blog_mango_dubai_1796298157092.jpg",
          imageAlt: `${title} | Addu Global`,
          authorName: "Addu Global Export Desk",
          readTime: "4 min read",
          isPublished: false,
          seoTitle: log.seoTitle || title,
          seoDescription: log.seoDescription || log.summary.slice(0, 155),
          seoKeywords: (log.keywords || []).join(", ")
        }).returning();
        await db.update(researchLogs).set({ convertedBlogId: created[0].id }).where(eq3(researchLogs.id, id));
        res.status(201).json({ blog: created[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create draft blog article" });
      }
    }
  );
  app.post(
    "/api/admin/blogs",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const b = req.body || {};
        if (!b.title) return res.status(400).json({ error: "Article title is required." });
        const rawSlug = b.slug ? slugify(String(b.slug)) : slugify(String(b.title));
        const existingSlug = await db.select({ id: blogs.id }).from(blogs).where(eq3(blogs.slug, rawSlug)).limit(1);
        const slug = existingSlug.length > 0 ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
        const inserted = await db.insert(blogs).values({
          title: String(b.title).trim(),
          slug,
          excerpt: String(b.excerpt || b.content || b.title).slice(0, 260),
          content: String(b.content || b.excerpt || ""),
          category: String(b.category || "Export Insights"),
          coverImage: String(
            b.coverImage || "/src/assets/images/blog_mango_dubai_1796298157092.jpg"
          ),
          imageAlt: String(b.imageAlt || b.title),
          authorName: String(b.authorName || "Addu Global Export Desk"),
          readTime: String(b.readTime || "4 min read"),
          isPublished: b.isPublished !== void 0 ? Boolean(b.isPublished) : false,
          seoTitle: String(b.seoTitle || `${b.title} | Addu Global`),
          seoDescription: String(b.seoDescription || b.excerpt || ""),
          seoKeywords: String(b.seoKeywords || "")
        }).returning();
        res.status(201).json({ blog: inserted[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create blog article" });
      }
    }
  );
  app.put(
    "/api/admin/blogs/:id",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const b = req.body || {};
        const updated = await db.update(blogs).set({
          ...b.title !== void 0 ? { title: String(b.title).trim() } : {},
          ...b.slug !== void 0 ? { slug: slugify(String(b.slug)) } : {},
          ...b.excerpt !== void 0 ? { excerpt: String(b.excerpt) } : {},
          ...b.content !== void 0 ? { content: String(b.content) } : {},
          ...b.category !== void 0 ? { category: String(b.category) } : {},
          ...b.coverImage !== void 0 ? { coverImage: String(b.coverImage) } : {},
          ...b.imageAlt !== void 0 ? { imageAlt: String(b.imageAlt) } : {},
          ...b.authorName !== void 0 ? { authorName: String(b.authorName) } : {},
          ...b.readTime !== void 0 ? { readTime: String(b.readTime) } : {},
          ...b.isPublished !== void 0 ? { isPublished: Boolean(b.isPublished) } : {},
          ...b.seoTitle !== void 0 ? { seoTitle: String(b.seoTitle) } : {},
          ...b.seoDescription !== void 0 ? { seoDescription: String(b.seoDescription) } : {},
          ...b.seoKeywords !== void 0 ? { seoKeywords: String(b.seoKeywords) } : {},
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(blogs.id, id)).returning();
        if (updated.length === 0) return res.status(404).json({ error: "Article not found." });
        res.json({ blog: updated[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update article" });
      }
    }
  );
  app.delete(
    "/api/admin/blogs/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await db.delete(blogs).where(eq3(blogs.id, Number(req.params.id)));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete article" });
      }
    }
  );
  app.get("/api/gallery", publicLimiter, async (req, res) => {
    try {
      const category = typeof req.query.category === "string" ? req.query.category.trim() : void 0;
      const items = await listPublicGalleryImages(category);
      const allPublished = category && category !== "All" ? await listPublicGalleryImages() : items;
      const categoriesList = Array.from(new Set(allPublished.map((i) => i.category))).filter(Boolean);
      res.json({ items, categories: categoriesList, total: items.length });
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load published gallery images" });
    }
  });
  app.get("/api/admin/gallery", adminLimiter, requireAuth, async (req, res) => {
    try {
      const items = await listAdminGalleryImages({
        search: typeof req.query.search === "string" ? req.query.search : void 0,
        category: typeof req.query.category === "string" ? req.query.category : void 0,
        status: typeof req.query.status === "string" ? req.query.status : void 0
      });
      const allItems = req.query.search || req.query.category || req.query.status ? await listAdminGalleryImages({}) : items;
      const publishedCount = allItems.filter((i) => i.status === "Published").length;
      res.json({
        items,
        stats: {
          total: allItems.length,
          published: publishedCount,
          draft: allItems.length - publishedCount
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message || "Failed to load admin gallery images" });
    }
  });
  app.post(
    "/api/admin/gallery/upload",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    (req, res, next) => {
      galleryUpload.array("images", 20)(req, res, (err) => {
        if (err) {
          return res.status(400).json({ error: err.message || "Invalid image upload request." });
        }
        next();
      });
    },
    async (req, res) => {
      const uploadedFiles = Array.isArray(req.files) ? req.files : [];
      if (uploadedFiles.length === 0) {
        return res.status(400).json({ error: "Please select at least one JPG, PNG, or WEBP image." });
      }
      const cleanupUploaded = (filesToRemove) => {
        for (const f of filesToRemove) {
          try {
            safeUnlinkGalleryFile(f.filename);
          } catch {
          }
        }
      };
      try {
        let metaList = [];
        if (typeof req.body?.metadata === "string" && req.body.metadata.trim()) {
          try {
            const parsed = JSON.parse(req.body.metadata);
            if (Array.isArray(parsed)) metaList = parsed;
          } catch {
            cleanupUploaded(uploadedFiles);
            return res.status(400).json({ error: "Invalid metadata JSON payload." });
          }
        }
        const existing = await listAdminGalleryImages({});
        let nextOrder = existing.length > 0 ? Math.max(...existing.map((i) => Number(i.displayOrder) || 0)) + 1 : 1;
        const created = [];
        const rejected = [];
        for (let idx = 0; idx < uploadedFiles.length; idx++) {
          const file = uploadedFiles[idx];
          const resolved = path.resolve(GALLERY_UPLOAD_DIR, file.filename);
          if (!resolved.startsWith(GALLERY_UPLOAD_DIR + path.sep)) {
            rejected.push({ filename: file.originalname, reason: "Invalid storage path" });
            continue;
          }
          const detectedMime = verifyImageMagicBytes(resolved);
          if (!detectedMime) {
            try {
              safeUnlinkGalleryFile(file.filename);
            } catch {
            }
            rejected.push({
              filename: file.originalname,
              reason: "File header is not a valid JPG, PNG, or WEBP image"
            });
            continue;
          }
          const meta = metaList[idx] || {};
          const fallbackBaseTitle = path.basename(file.originalname || "Export Photo", path.extname(file.originalname || "")).replace(/[-_]+/g, " ").trim();
          const title = String(meta.title || req.body?.title || fallbackBaseTitle || "Addu Global Photo").trim().slice(0, 190);
          const description = String(meta.description ?? req.body?.description ?? "").trim().slice(0, 2e3);
          const category = String(meta.category || req.body?.category || "Products").trim().slice(0, 120);
          const altText = String(meta.altText || req.body?.altText || title).trim().slice(0, 255);
          const rawStatus = String(meta.status || req.body?.status || "Draft");
          const status = rawStatus === "Published" ? "Published" : "Draft";
          const displayOrder = meta.displayOrder !== void 0 && Number.isFinite(Number(meta.displayOrder)) ? Number(meta.displayOrder) : nextOrder++;
          const record = await createGalleryImageRecord({
            title,
            description,
            category,
            fileName: file.filename,
            filePath: `uploads/gallery/${file.filename}`,
            imageUrl: `/uploads/gallery/${file.filename}`,
            altText,
            fileSize: file.size,
            mimeType: detectedMime,
            displayOrder,
            status,
            uploadedBy: req.userRecord?.id ?? null
          });
          created.push(record);
        }
        if (created.length === 0) {
          return res.status(400).json({
            error: rejected[0]?.reason || "No valid images could be uploaded.",
            rejected
          });
        }
        res.status(201).json({
          items: created,
          uploadedCount: created.length,
          rejected
        });
      } catch (error) {
        cleanupUploaded(uploadedFiles);
        res.status(500).json({ error: error.message || "Gallery upload failed." });
      }
    }
  );
  app.put(
    "/api/admin/gallery/reorder",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const itemsRaw = req.body?.items;
        const orderedIdsRaw = req.body?.orderedIds;
        let updates = [];
        if (Array.isArray(itemsRaw)) {
          updates = itemsRaw.map((it) => ({
            id: Number(it?.id),
            displayOrder: Number(it?.displayOrder)
          })).filter((it) => Number.isInteger(it.id) && it.id > 0 && Number.isFinite(it.displayOrder));
        } else if (Array.isArray(orderedIdsRaw)) {
          updates = orderedIdsRaw.map((idVal, idx) => ({
            id: Number(idVal),
            displayOrder: idx + 1
          })).filter((it) => Number.isInteger(it.id) && it.id > 0);
        }
        if (updates.length === 0) {
          return res.status(400).json({ error: "Provide items or orderedIds array to reorder." });
        }
        await reorderGalleryImages(updates);
        res.json({ ok: true, updatedCount: updates.length });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to reorder gallery images" });
      }
    }
  );
  app.post(
    "/api/admin/gallery/bulk-delete",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const idsRaw = req.body?.ids;
        if (!Array.isArray(idsRaw) || idsRaw.length === 0) {
          return res.status(400).json({ error: "Select one or more image IDs to delete." });
        }
        const ids = Array.from(
          new Set(idsRaw.map((v) => Number(v)).filter((n) => Number.isInteger(n) && n > 0))
        );
        if (ids.length === 0) {
          return res.status(400).json({ error: "No valid image IDs provided." });
        }
        const deletedIds = [];
        const failed = [];
        for (const id of ids) {
          try {
            const existing = await getGalleryImageById(id);
            if (!existing) {
              failed.push({ id, reason: "Record not found" });
              continue;
            }
            safeUnlinkGalleryFile(existing.fileName);
            await deleteGalleryImageRecord(id);
            deletedIds.push(id);
          } catch (err) {
            failed.push({ id, reason: err?.message || "Delete failed" });
          }
        }
        res.json({
          deletedCount: deletedIds.length,
          deletedIds,
          failed
        });
      } catch (error) {
        res.status(500).json({ error: error.message || "Bulk delete failed" });
      }
    }
  );
  app.put(
    "/api/admin/gallery/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid gallery image ID." });
        }
        const g = req.body || {};
        const payload = {};
        if (g.title !== void 0) {
          const cleanTitle = String(g.title).trim().slice(0, 190);
          if (!cleanTitle) return res.status(400).json({ error: "Image title cannot be empty." });
          payload.title = cleanTitle;
        }
        if (g.description !== void 0) {
          payload.description = String(g.description).trim().slice(0, 2e3);
        }
        if (g.category !== void 0) {
          payload.category = String(g.category).trim().slice(0, 120) || "Products";
        }
        if (g.altText !== void 0) {
          payload.altText = String(g.altText).trim().slice(0, 255);
        }
        if (g.displayOrder !== void 0 && Number.isFinite(Number(g.displayOrder))) {
          payload.displayOrder = Number(g.displayOrder);
        }
        if (g.status !== void 0) {
          payload.status = g.status === "Published" ? "Published" : "Draft";
        }
        const updated = await updateGalleryImageRecord(id, payload);
        if (!updated) return res.status(404).json({ error: "Gallery image not found." });
        res.json({ item: updated });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update gallery image" });
      }
    }
  );
  app.delete(
    "/api/admin/gallery/:id",
    adminLimiter,
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid gallery image ID." });
        }
        const existing = await getGalleryImageById(id);
        if (!existing) {
          return res.status(404).json({ error: "Gallery image not found." });
        }
        const fileResult = safeUnlinkGalleryFile(existing.fileName);
        await deleteGalleryImageRecord(id);
        res.json({ deleted: true, id, fileRemoved: fileResult.removed, fileMissing: fileResult.missing });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete gallery image" });
      }
    }
  );
  app.post(
    "/api/admin/testimonials",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const t = req.body || {};
        if (!t.clientName || !t.company || !t.quote) {
          return res.status(400).json({ error: "Client name, company, and quote are required." });
        }
        const inserted = await db.insert(testimonials).values({
          clientName: String(t.clientName).trim(),
          role: String(t.role || ""),
          company: String(t.company).trim(),
          country: String(t.country || ""),
          quote: String(t.quote).trim(),
          isVerified: Boolean(t.isVerified),
          isPublished: Boolean(t.isPublished)
        }).returning();
        res.status(201).json({ testimonial: inserted[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to add testimonial" });
      }
    }
  );
  app.patch(
    "/api/admin/testimonials/:id",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const t = req.body || {};
        const updated = await db.update(testimonials).set({
          ...t.isVerified !== void 0 ? { isVerified: Boolean(t.isVerified) } : {},
          ...t.isPublished !== void 0 ? { isPublished: Boolean(t.isPublished) } : {}
        }).where(eq3(testimonials.id, Number(req.params.id))).returning();
        res.json({ testimonial: updated[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update testimonial" });
      }
    }
  );
  app.delete(
    "/api/admin/testimonials/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await db.delete(testimonials).where(eq3(testimonials.id, Number(req.params.id)));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete testimonial" });
      }
    }
  );
  app.post(
    "/api/admin/banners",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const b = req.body || {};
        if (!b.headline || !b.desktopImage) {
          return res.status(400).json({ error: "Headline and desktop banner image are required." });
        }
        const opacityRaw = Number(b.overlayOpacity);
        const overlayOpacity = Number.isFinite(opacityRaw) ? Math.max(0, Math.min(95, Math.round(opacityRaw))) : 64;
        const status = b.status === "draft" ? "draft" : "published";
        const inserted = await db.insert(heroBanners).values({
          eyebrow: String(b.eyebrow ?? "WELCOME TO ADDU GLOBAL").trim(),
          headline: String(b.headline).trim(),
          supportingHeadline: String(
            b.supportingHeadline ?? "FRESH FRUITS & VEGETABLES EXPORT FROM INDIA"
          ).trim(),
          description: String(b.description ?? "").trim(),
          serviceLabel: String(b.serviceLabel ?? "GLOBAL B2B PRODUCE EXPORT").trim(),
          corridorLabel: String(b.corridorLabel ?? "India \u2192 Dubai, UAE & Worldwide").trim(),
          desktopImage: String(b.desktopImage).trim(),
          mobileImage: String(b.mobileImage ?? "").trim(),
          imagePosition: String(b.imagePosition || "center center").trim(),
          overlayOpacity,
          overlayColor: String(b.overlayColor || "#0B4654").trim(),
          primaryCtaText: String(b.primaryCtaText ?? "EXPLORE OUR PRODUCTS").trim(),
          primaryCtaUrl: String(b.primaryCtaUrl ?? "#catalogue").trim(),
          secondaryCtaText: String(b.secondaryCtaText ?? "GET EXPORT QUOTE").trim(),
          secondaryCtaUrl: String(b.secondaryCtaUrl ?? "#contact-enquiry").trim(),
          whatsappNumber: String(b.whatsappNumber ?? "+91 97558 48187").trim(),
          status,
          isEnabled: b.isEnabled !== void 0 ? Boolean(b.isEnabled) : true,
          sortOrder: Number(b.sortOrder) || 0
        }).returning();
        res.status(201).json({ banner: inserted[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to create hero banner" });
      }
    }
  );
  app.put(
    "/api/admin/banners/:id",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid banner ID." });
        }
        const b = req.body || {};
        const overlayOpacity = b.overlayOpacity !== void 0 ? Math.max(0, Math.min(95, Math.round(Number(b.overlayOpacity) || 0))) : void 0;
        const status = b.status !== void 0 ? b.status === "draft" ? "draft" : "published" : void 0;
        const updated = await db.update(heroBanners).set({
          ...b.eyebrow !== void 0 ? { eyebrow: String(b.eyebrow).trim() } : {},
          ...b.headline !== void 0 ? { headline: String(b.headline).trim() } : {},
          ...b.supportingHeadline !== void 0 ? { supportingHeadline: String(b.supportingHeadline).trim() } : {},
          ...b.description !== void 0 ? { description: String(b.description).trim() } : {},
          ...b.serviceLabel !== void 0 ? { serviceLabel: String(b.serviceLabel).trim() } : {},
          ...b.corridorLabel !== void 0 ? { corridorLabel: String(b.corridorLabel).trim() } : {},
          ...b.desktopImage !== void 0 ? { desktopImage: String(b.desktopImage).trim() } : {},
          ...b.mobileImage !== void 0 ? { mobileImage: String(b.mobileImage).trim() } : {},
          ...b.imagePosition !== void 0 ? { imagePosition: String(b.imagePosition).trim() } : {},
          ...overlayOpacity !== void 0 ? { overlayOpacity } : {},
          ...b.overlayColor !== void 0 ? { overlayColor: String(b.overlayColor).trim() } : {},
          ...b.primaryCtaText !== void 0 ? { primaryCtaText: String(b.primaryCtaText).trim() } : {},
          ...b.primaryCtaUrl !== void 0 ? { primaryCtaUrl: String(b.primaryCtaUrl).trim() } : {},
          ...b.secondaryCtaText !== void 0 ? { secondaryCtaText: String(b.secondaryCtaText).trim() } : {},
          ...b.secondaryCtaUrl !== void 0 ? { secondaryCtaUrl: String(b.secondaryCtaUrl).trim() } : {},
          ...b.whatsappNumber !== void 0 ? { whatsappNumber: String(b.whatsappNumber).trim() } : {},
          ...status !== void 0 ? { status } : {},
          ...b.isEnabled !== void 0 ? { isEnabled: Boolean(b.isEnabled) } : {},
          ...b.sortOrder !== void 0 ? { sortOrder: Number(b.sortOrder) } : {},
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(heroBanners.id, id)).returning();
        if (updated.length === 0) {
          return res.status(404).json({ error: "Hero banner not found." });
        }
        res.json({ banner: updated[0] });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to update hero banner" });
      }
    }
  );
  app.patch(
    "/api/admin/banners/reorder",
    requireAuth,
    requireRole(["super_admin", "admin", "editor"]),
    async (req, res) => {
      try {
        const items = req.body?.items;
        if (!Array.isArray(items)) {
          return res.status(400).json({ error: "Expected items array." });
        }
        for (const item of items) {
          if (typeof item.id === "number" && typeof item.sortOrder === "number") {
            await db.update(heroBanners).set({ sortOrder: item.sortOrder, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(heroBanners.id, item.id));
          }
        }
        res.json({ ok: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to reorder banners" });
      }
    }
  );
  app.delete(
    "/api/admin/banners/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        await db.delete(heroBanners).where(eq3(heroBanners.id, Number(req.params.id)));
        res.json({ deleted: true });
      } catch (error) {
        res.status(500).json({ error: error.message || "Failed to delete hero banner" });
      }
    }
  );
  app.post(
    "/api/admin/users",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const email = String(req.body?.email || "").trim().toLowerCase();
        const displayName = String(req.body?.displayName || "").trim();
        const password = String(req.body?.password || "");
        const role = ["super_admin", "admin", "editor", "viewer"].includes(req.body?.role) ? String(req.body.role) : "editor";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return res.status(400).json({ error: "Valid email is required." });
        }
        if (password && password.length < 8) {
          return res.status(400).json({ error: "Password must be at least 8 characters long." });
        }
        const existing = await findUserByEmail(email);
        if (existing) {
          return res.status(409).json({ error: "A user with this email already exists." });
        }
        const permissions = Array.isArray(req.body?.permissions) ? req.body.permissions.map((p) => String(p)) : role === "super_admin" ? ["*"] : [];
        const created = await createUserRecord({
          email,
          displayName,
          role,
          permissions,
          passwordHash: password ? hashPassword(password) : ""
        });
        res.status(201).json({
          user: {
            id: created.id,
            uid: created.uid,
            email: created.email,
            displayName: created.displayName,
            role: created.role,
            permissions: Array.isArray(created.permissions) ? created.permissions : [],
            isActive: created.isActive,
            createdAt: created.createdAt
          }
        });
      } catch (error) {
        const details = extractDatabaseError(error);
        console.error("[Users] Failed to create user:", details);
        res.status(500).json({ error: "Failed to add user." });
      }
    }
  );
  app.patch(
    "/api/admin/users/:id",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid user ID." });
        }
        const body = req.body || {};
        const role = ["super_admin", "admin", "editor", "viewer"].includes(body.role) ? String(body.role) : void 0;
        if (body.password && String(body.password).length < 8) {
          return res.status(400).json({ error: "Password must be at least 8 characters long." });
        }
        const updated = await updateUserRecord(id, {
          ...role ? { role } : {},
          ...body.isActive !== void 0 ? { isActive: Boolean(body.isActive) } : {},
          ...body.displayName !== void 0 ? { displayName: String(body.displayName) } : {},
          ...body.password && String(body.password).length >= 8 ? { passwordHash: hashPassword(String(body.password)) } : {},
          ...Array.isArray(body.permissions) ? { permissions: body.permissions.map((p) => String(p)) } : {}
        });
        if (!updated) {
          return res.status(404).json({ error: "User not found." });
        }
        res.json({
          user: {
            id: updated.id,
            uid: updated.uid,
            email: updated.email,
            displayName: updated.displayName,
            role: updated.role,
            permissions: Array.isArray(updated.permissions) ? updated.permissions : [],
            isActive: updated.isActive,
            createdAt: updated.createdAt
          }
        });
      } catch (error) {
        const details = extractDatabaseError(error);
        console.error("[Users] Failed to update user:", details);
        res.status(500).json({ error: "Failed to update user permissions." });
      }
    }
  );
  app.get(
    "/api/admin/backup",
    requireAuth,
    requireRole(["super_admin", "admin"]),
    async (_req, res) => {
      try {
        const data = await fetchAllAdminData();
        const payload = {
          exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
          brand: "ADDU GLOBAL",
          banners: data.banners,
          categories: data.categories,
          products: data.products,
          buyers: data.buyers,
          orders: data.orders,
          leads: data.leads,
          blogs: data.blogs,
          gallery: data.gallery,
          galleryImages: data.galleryImages,
          testimonials: data.testimonials,
          enquiries: data.enquiries,
          settings: data.settings,
          researchLogs: data.researchLogs,
          mediaAssets: data.mediaAssets
        };
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="addu-global-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json"`
        );
        res.send(JSON.stringify(payload, null, 2));
      } catch (error) {
        res.status(500).json({ error: error.message || "Backup export failed" });
      }
    }
  );
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });
  const isProduction = process.env.NODE_ENV === "production";
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    const indexHtmlPath = path.join(distDir, "index.html");
    app.use(express.static(distDir));
    app.get("*", (req, res, next) => {
      if (req.path === "/api" || req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
        return next();
      }
      if (!fs.existsSync(indexHtmlPath)) {
        return res.status(503).send("Production build not found. Run bun run build first.");
      }
      res.sendFile(indexHtmlPath);
    });
  }
  app.use((err, _req, res, _next) => {
    const status = typeof err?.status === "number" ? err.status : typeof err?.statusCode === "number" ? err.statusCode : err?.name === "MulterError" ? 400 : 500;
    if (status >= 500) {
      console.error("Unhandled server error:", err);
    }
    res.status(status).json({
      error: status >= 500 ? "An unexpected server error occurred." : err?.message || "Request failed."
    });
  });
  try {
    const dbHealth = await checkDatabaseHealth();
    await ensureSeeded();
    console.log(`[DB] Database initialized successfully (driver: ${dbHealth.driver}).`);
  } catch (err) {
    console.error(
      "[DB] Initial database initialization encountered an error; continuing startup with fallback/retry:",
      err?.message || err
    );
  }
  const PORT = Number(process.env.PORT || 3e3);
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Addu Global server listening on port ${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});
