import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').default(''),
  role: text('role').notNull().default('viewer'), // 'super_admin' | 'admin' | 'editor' | 'viewer'
  permissions: jsonb('permissions').$type<string[]>().notNull().default([]),
  passwordHash: text('password_hash').default(''),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const loginActivity = pgTable('login_activity', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  email: text('email').notNull(),
  status: text('status').notNull().default('success'),
  ipAddress: text('ip_address').default(''),
  userAgent: text('user_agent').default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  type: text('type').notNull(), // 'fruit' | 'vegetable'
  description: text('description').default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  seoTitle: text('seo_title').default(''),
  seoDescription: text('seo_description').default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  type: text('type').notNull(), // 'fruit' | 'vegetable'
  categoryId: integer('category_id').references(() => categories.id, {
    onDelete: 'set null',
  }),
  categoryName: text('category_name').notNull(),
  shortDescription: text('short_description').notNull(),
  description: text('description').notNull(),
  originCountry: text('origin_country').notNull().default('India'),
  originRegion: text('origin_region').notNull().default('India'),
  varieties: jsonb('varieties').$type<string[]>().notNull().default([]),
  packagingOptions: jsonb('packaging_options').$type<string[]>().notNull().default([]),
  exportDestinations: jsonb('export_destinations').$type<string[]>().notNull().default([]),
  specifications: jsonb('specifications').$type<Record<string, string>>().notNull().default({}),
  availabilityStatus: text('availability_status').notNull().default('In Season'),
  availableQuantity: text('available_quantity').notNull().default('20 MT / Week'),
  unitOfMeasurement: text('unit_of_measurement').notNull().default('MT'),
  status: text('status').notNull().default('Active'),
  showPrice: boolean('show_price').notNull().default(false),
  priceText: text('price_text').default(''),
  primaryImage: text('primary_image').notNull(),
  galleryImages: jsonb('gallery_images').$type<string[]>().notNull().default([]),
  imageAlt: text('image_alt').notNull().default(''),
  isPublished: boolean('is_published').notNull().default(true),
  isFeatured: boolean('is_featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  seoTitle: text('seo_title').default(''),
  seoDescription: text('seo_description').default(''),
  seoKeywords: text('seo_keywords').default(''),
  canonicalUrl: text('canonical_url').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const buyers = pgTable('buyers', {
  id: serial('id').primaryKey(),
  companyName: text('company_name').notNull(),
  contactPerson: text('contact_person').notNull(),
  country: text('country').notNull(),
  city: text('city').default(''),
  email: text('email').notNull(),
  whatsappNumber: text('whatsapp_number').default(''),
  website: text('website').default(''),
  businessType: text('business_type').notNull().default('Importer & Wholesaler'),
  interestedProducts: jsonb('interested_products').$type<string[]>().notNull().default([]),
  status: text('status').notNull().default('Active'), // 'Active' | 'Prospect' | 'VIP' | 'Inactive'
  notes: text('notes').default(''),
  followUpHistory: jsonb('follow_up_history')
    .$type<Array<{ date: string; note: string; author?: string }>>()
    .notNull()
    .default([]),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  enquiryReference: text('enquiry_reference').default(''),
  fullName: text('full_name').notNull(),
  companyName: text('company_name').notNull(),
  email: text('email').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  country: text('country').notNull(),
  productId: integer('product_id'),
  productName: text('product_name').notNull(),
  requiredQuantity: text('required_quantity').notNull(),
  targetPrice: text('target_price').default(''),
  packagingPreference: text('packaging_preference').notNull(),
  message: text('message').default(''),
  status: text('status').notNull().default('New'), // 'New' | 'Contacted' | 'Quoted' | 'Negotiation' | 'Converted' | 'Closed'
  internalNotes: text('internal_notes').default(''),
  followUpDate: text('follow_up_date').default(''),
  source: text('source').notNull().default('website'), // 'website' | 'product_page' | 'whatsapp_assistant'
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const contactLeads = pgTable('contact_leads', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  company: text('company').default(''),
  email: text('email').notNull(),
  phone: text('phone').default(''),
  country: text('country').default(''),
  message: text('message').notNull(),
  leadSource: text('lead_source').notNull().default('website_contact'),
  followUpStatus: text('follow_up_status').notNull().default('New'), // 'New' | 'Contacted' | 'Qualified' | 'Closed'
  internalNotes: text('internal_notes').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const exportOrders = pgTable('export_orders', {
  id: serial('id').primaryKey(),
  orderReference: text('order_reference').notNull().unique(),
  buyerId: integer('buyer_id').references(() => buyers.id, { onDelete: 'set null' }),
  enquiryId: integer('enquiry_id').references(() => enquiries.id, { onDelete: 'set null' }),
  buyerName: text('buyer_name').notNull(),
  companyName: text('company_name').notNull(),
  products: jsonb('products')
    .$type<Array<{ name: string; quantity: string; unitPrice?: number }>>()
    .notNull()
    .default([]),
  quantity: text('quantity').notNull(),
  price: integer('price').notNull().default(0), // Stored in minor/whole numeric currency units; numeric text also supported cleanly
  currency: text('currency').notNull().default('USD'),
  shippingDetails: jsonb('shipping_details')
    .$type<{
      mode?: string;
      incoterm?: string;
      portOfLoading?: string;
      portOfDischarge?: string;
      containerOrFlight?: string;
      etd?: string;
    }>()
    .notNull()
    .default({}),
  paymentStatus: text('payment_status').notNull().default('Pending'), // 'Pending' | 'Advance Paid' | 'LC Issued' | 'Paid'
  orderStatus: text('order_status').notNull().default('Confirmed'), // 'Confirmed' | 'Packing' | 'Shipped' | 'Delivered' | 'Cancelled'
  notes: text('notes').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  sectionKey: text('section_key').notNull().unique(),
  data: jsonb('data').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const researchLogs = pgTable('research_logs', {
  id: serial('id').primaryKey(),
  prompt: text('prompt').notNull(),
  summary: text('summary').notNull(),
  verifiedFacts: jsonb('verified_facts').$type<string[]>().notNull().default([]),
  aiSuggestions: jsonb('ai_suggestions').$type<string[]>().notNull().default([]),
  extractedProduct: jsonb('extracted_product').$type<Record<string, unknown>>().notNull().default({}),
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  keywords: jsonb('keywords').$type<string[]>().notNull().default([]),
  sources: jsonb('sources').$type<Array<{ title: string; uri: string }>>().notNull().default([]),
  createdByUid: text('created_by_uid').default(''),
  convertedProductId: integer('converted_product_id'),
  convertedBlogId: integer('converted_blog_id'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  url: text('url').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  altText: text('alt_text').default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const blogs = pgTable('blogs', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  category: text('category').notNull().default('Export Insights'),
  coverImage: text('cover_image').notNull(),
  imageAlt: text('image_alt').notNull().default(''),
  authorName: text('author_name').notNull().default('Addu Global Export Desk'),
  readTime: text('read_time').notNull().default('4 min read'),
  isPublished: boolean('is_published').notNull().default(true),
  seoTitle: text('seo_title').default(''),
  seoDescription: text('seo_description').default(''),
  seoKeywords: text('seo_keywords').default(''),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const galleryItems = pgTable('gallery_items', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Export Showcase'),
  caption: text('caption').notNull().default(''),
  imageUrl: text('image_url').notNull(),
  imageAlt: text('image_alt').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const galleryImages = pgTable('gallery_images', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  category: text('category').notNull().default('Products'),
  fileName: text('file_name').notNull(),
  filePath: text('file_path').notNull(),
  imageUrl: text('image_url').notNull(),
  altText: text('alt_text').notNull().default(''),
  fileSize: integer('file_size').notNull().default(0),
  mimeType: text('mime_type').notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  status: text('status').notNull().default('Draft'), // 'Published' | 'Draft'
  uploadedBy: integer('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  clientName: text('client_name').notNull(),
  role: text('role').notNull().default(''),
  company: text('company').notNull(),
  country: text('country').notNull(),
  quote: text('quote').notNull(),
  isVerified: boolean('is_verified').notNull().default(false),
  isPublished: boolean('is_published').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const heroBanners = pgTable('hero_banners', {
  id: serial('id').primaryKey(),
  eyebrow: text('eyebrow').notNull().default('WELCOME TO ADDU GLOBAL'),
  headline: text('headline').notNull(),
  supportingHeadline: text('supporting_headline')
    .notNull()
    .default('FRESH FRUITS & VEGETABLES EXPORT FROM INDIA'),
  description: text('description').notNull(),
  serviceLabel: text('service_label')
    .notNull()
    .default('GLOBAL B2B PRODUCE EXPORT'),
  corridorLabel: text('corridor_label')
    .notNull()
    .default('India → Dubai, UAE & Worldwide'),
  desktopImage: text('desktop_image').notNull(),
  mobileImage: text('mobile_image').notNull().default(''),
  imagePosition: text('image_position').notNull().default('center center'),
  overlayOpacity: integer('overlay_opacity').notNull().default(64),
  overlayColor: text('overlay_color').notNull().default('#0B4654'),
  primaryCtaText: text('primary_cta_text')
    .notNull()
    .default('EXPLORE OUR PRODUCTS'),
  primaryCtaUrl: text('primary_cta_url').notNull().default('#catalogue'),
  secondaryCtaText: text('secondary_cta_text')
    .notNull()
    .default('GET EXPORT QUOTE'),
  secondaryCtaUrl: text('secondary_cta_url')
    .notNull()
    .default('#contact-enquiry'),
  whatsappNumber: text('whatsapp_number').notNull().default('+91 97558 48187'),
  status: text('status').notNull().default('published'), // 'published' | 'draft'
  isEnabled: boolean('is_enabled').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
}));
