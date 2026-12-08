import crypto from 'crypto';
import type { RowDataPacket } from 'mysql2/promise';
import { mysqlExecute, mysqlQuery, withMysqlTransaction } from './mysql.ts';
import { resolveCompanyEmail } from '../config/company.ts';
import {
  DEFAULT_FRUIT_IMAGE,
  DEFAULT_VEGETABLE_IMAGE,
  LEGACY_SHARED_PRODUCT_IMAGES,
  SEED_BLOGS,
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_HERO_BANNERS,
  SEED_PRODUCTS,
  SEED_SITE_SETTINGS,
} from './seedData.ts';

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function toBool(val: unknown): boolean {
  return val === true || val === 1 || val === '1';
}

function mapUserRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    uid: String(r.uid),
    email: String(r.email),
    displayName: r.display_name ? String(r.display_name) : '',
    role: String(r.role),
    permissions: parseJsonField<string[]>(r.permissions, []),
    passwordHash: r.password_hash ? String(r.password_hash) : '',
    isActive: toBool(r.is_active),
    lastLoginAt: r.last_login_at ? new Date(r.last_login_at).toISOString() : null,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapCategoryRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    type: r.type === 'vegetable' ? ('vegetable' as const) : ('fruit' as const),
    description: r.description ? String(r.description) : '',
    sortOrder: Number(r.sort_order || 0),
    isActive: toBool(r.is_active),
    seoTitle: r.seo_title ? String(r.seo_title) : '',
    seoDescription: r.seo_description ? String(r.seo_description) : '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
  };
}

function mapProductRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    type: r.type === 'vegetable' ? ('vegetable' as const) : ('fruit' as const),
    categoryId: r.category_id !== null && r.category_id !== undefined ? Number(r.category_id) : null,
    categoryName: String(r.category_name),
    shortDescription: String(r.short_description),
    description: String(r.description),
    originCountry: String(r.origin_country || 'India'),
    originRegion: String(r.origin_region || 'India'),
    varieties: parseJsonField<string[]>(r.varieties, []),
    packagingOptions: parseJsonField<string[]>(r.packaging_options, []),
    exportDestinations: parseJsonField<string[]>(r.export_destinations, []),
    specifications: parseJsonField<Record<string, string>>(r.specifications, {}),
    availabilityStatus: String(r.availability_status || 'In Season'),
    availableQuantity: String(r.available_quantity || '20 MT / Week'),
    unitOfMeasurement: String(r.unit_of_measurement || 'MT'),
    status: String(r.status || (toBool(r.is_published) ? 'Active' : 'Draft')),
    showPrice: toBool(r.show_price),
    priceText: r.price_text ? String(r.price_text) : '',
    primaryImage: String(r.primary_image),
    galleryImages: parseJsonField<string[]>(r.gallery_images, []),
    imageAlt: String(r.image_alt || ''),
    isPublished: toBool(r.is_published),
    isFeatured: toBool(r.is_featured),
    sortOrder: Number(r.sort_order || 0),
    seoTitle: r.seo_title ? String(r.seo_title) : '',
    seoDescription: r.seo_description ? String(r.seo_description) : '',
    seoKeywords: r.seo_keywords ? String(r.seo_keywords) : '',
    canonicalUrl: r.canonical_url ? String(r.canonical_url) : '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
  };
}

function mapBuyerRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    companyName: String(r.company_name),
    contactPerson: String(r.contact_person),
    country: String(r.country),
    city: r.city ? String(r.city) : '',
    email: String(r.email),
    whatsappNumber: r.whatsapp_number ? String(r.whatsapp_number) : '',
    website: r.website ? String(r.website) : '',
    businessType: String(r.business_type || 'Importer & Wholesaler'),
    interestedProducts: parseJsonField<string[]>(r.interested_products, []),
    status: String(r.status || 'Active'),
    notes: r.notes ? String(r.notes) : '',
    followUpHistory: parseJsonField<Array<{ date: string; note: string; author?: string }>>(
      r.follow_up_history,
      []
    ),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapEnquiryRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    enquiryReference: r.enquiry_reference ? String(r.enquiry_reference) : `ENQ-${r.id}`,
    fullName: String(r.full_name),
    companyName: String(r.company_name),
    email: String(r.email),
    whatsappNumber: String(r.whatsapp_number),
    country: String(r.country),
    productId: r.product_id !== null && r.product_id !== undefined ? Number(r.product_id) : null,
    productName: String(r.product_name),
    requiredQuantity: String(r.required_quantity),
    targetPrice: r.target_price ? String(r.target_price) : '',
    packagingPreference: String(r.packaging_preference),
    message: r.message ? String(r.message) : '',
    status: String(r.status || 'New'),
    internalNotes: r.internal_notes ? String(r.internal_notes) : '',
    followUpDate: r.follow_up_date ? String(r.follow_up_date) : '',
    source: String(r.source || 'website'),
    isRead: toBool(r.is_read),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapLeadRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    name: String(r.name),
    company: r.company ? String(r.company) : '',
    email: String(r.email),
    phone: r.phone ? String(r.phone) : '',
    country: r.country ? String(r.country) : '',
    message: String(r.message),
    leadSource: String(r.lead_source || 'website_contact'),
    followUpStatus: String(r.follow_up_status || 'New'),
    internalNotes: r.internal_notes ? String(r.internal_notes) : '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapOrderRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    orderReference: String(r.order_reference),
    buyerId: r.buyer_id !== null && r.buyer_id !== undefined ? Number(r.buyer_id) : null,
    enquiryId: r.enquiry_id !== null && r.enquiry_id !== undefined ? Number(r.enquiry_id) : null,
    buyerName: String(r.buyer_name),
    companyName: String(r.company_name),
    products: parseJsonField<Array<{ name: string; quantity: string; unitPrice?: number }>>(
      r.products,
      []
    ),
    quantity: String(r.quantity),
    price: Number(r.price || 0),
    currency: String(r.currency || 'USD'),
    shippingDetails: parseJsonField<Record<string, string>>(r.shipping_details, {}),
    paymentStatus: String(r.payment_status || 'Pending'),
    orderStatus: String(r.order_status || 'Confirmed'),
    notes: r.notes ? String(r.notes) : '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapBlogRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt),
    content: String(r.content),
    category: String(r.category || 'Export Insights'),
    coverImage: String(r.cover_image),
    imageAlt: String(r.image_alt || ''),
    authorName: String(r.author_name || 'Addu Global Export Desk'),
    readTime: String(r.read_time || '4 min read'),
    isPublished: toBool(r.is_published),
    seoTitle: r.seo_title ? String(r.seo_title) : '',
    seoDescription: r.seo_description ? String(r.seo_description) : '',
    seoKeywords: r.seo_keywords ? String(r.seo_keywords) : '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapGalleryRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    title: String(r.title),
    category: String(r.category || 'Export Showcase'),
    caption: String(r.caption || ''),
    imageUrl: String(r.image_url),
    imageAlt: String(r.image_alt || ''),
    sortOrder: Number(r.sort_order || 0),
    isPublished: toBool(r.is_published),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  };
}

function mapPublicGalleryImageRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    title: String(r.title),
    description: r.description ? String(r.description) : '',
    category: String(r.category || 'Products'),
    imageUrl: String(r.image_url),
    altText: r.alt_text ? String(r.alt_text) : String(r.title),
    displayOrder: Number(r.display_order || 0),
    status: String(r.status || 'Draft'),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  };
}

function mapAdminGalleryImageRow(r: RowDataPacket) {
  return {
    ...mapPublicGalleryImageRow(r),
    fileName: String(r.file_name),
    filePath: String(r.file_path),
    fileSize: Number(r.file_size || 0),
    mimeType: String(r.mime_type || 'image/jpeg'),
    uploadedBy: r.uploaded_by !== null && r.uploaded_by !== undefined ? Number(r.uploaded_by) : null,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

function mapTestimonialRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    clientName: String(r.client_name),
    role: String(r.role || ''),
    company: String(r.company),
    country: String(r.country),
    quote: String(r.quote),
    isVerified: toBool(r.is_verified),
    isPublished: toBool(r.is_published),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  };
}

function mapBannerRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    eyebrow: String(r.eyebrow),
    headline: String(r.headline),
    supportingHeadline: String(r.supporting_headline),
    description: String(r.description),
    serviceLabel: String(r.service_label),
    corridorLabel: String(r.corridor_label),
    desktopImage: String(r.desktop_image),
    mobileImage: String(r.mobile_image || ''),
    imagePosition: String(r.image_position || 'center center'),
    overlayOpacity: Number(r.overlay_opacity ?? 64),
    overlayColor: String(r.overlay_color || '#0B4654'),
    primaryCtaText: String(r.primary_cta_text),
    primaryCtaUrl: String(r.primary_cta_url),
    secondaryCtaText: String(r.secondary_cta_text),
    secondaryCtaUrl: String(r.secondary_cta_url),
    whatsappNumber: String(r.whatsapp_number),
    status: (r.status === 'draft' ? 'draft' : 'published') as 'published' | 'draft',
    isEnabled: toBool(r.is_enabled),
    sortOrder: Number(r.sort_order || 0),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
  };
}

let mysqlSeedPromise: Promise<void> | null = null;

let mysqlAuthSchemaVerified = false;

export async function ensureMysqlAuthSchemaReady(): Promise<void> {
  if (mysqlAuthSchemaVerified) return;

  const existingCols = await mysqlQuery<RowDataPacket[]>(
    `SELECT TABLE_NAME, COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME IN ('users', 'login_activity', 'gallery_images')`
  );
  const colsByTable = new Map<string, Set<string>>();
  for (const row of existingCols) {
    const tbl = String(row.TABLE_NAME).toLowerCase();
    if (!colsByTable.has(tbl)) colsByTable.set(tbl, new Set());
    colsByTable.get(tbl)!.add(String(row.COLUMN_NAME).toLowerCase());
  }

  const userCols = colsByTable.get('users');
  const requiredUserCols = [
    'id',
    'uid',
    'email',
    'display_name',
    'role',
    'permissions',
    'password_hash',
    'is_active',
    'last_login_at',
  ];
  const missingUserCols = userCols
    ? requiredUserCols.filter((c) => !userCols.has(c))
    : requiredUserCols;
  const hasLoginActivity = colsByTable.has('login_activity');
  const hasGalleryImages = colsByTable.has('gallery_images');

  if (missingUserCols.length === 0 && hasLoginActivity && hasGalleryImages) {
    mysqlAuthSchemaVerified = true;
    return;
  }

  // Non-destructive verification: create missing tables and add any missing auth/gallery columns safely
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
    if (!userCols.has('display_name')) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN display_name VARCHAR(160) DEFAULT ''`);
    }
    if (!userCols.has('role')) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN role VARCHAR(40) NOT NULL DEFAULT 'viewer'`);
    }
    if (!userCols.has('permissions')) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN permissions JSON NULL`);
      await mysqlExecute(`UPDATE users SET permissions = JSON_ARRAY() WHERE permissions IS NULL`);
    }
    if (!userCols.has('password_hash')) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) DEFAULT ''`);
    }
    if (!userCols.has('is_active')) {
      await mysqlExecute(`ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1`);
    }
    if (!userCols.has('last_login_at')) {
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

export async function mysqlEnsureSeeded(): Promise<void> {
  if (!mysqlSeedPromise) {
    mysqlSeedPromise = (async () => {
      try {
        await ensureMysqlAuthSchemaReady();
        const existingCats = await mysqlQuery('SELECT id, slug, name FROM categories');
        const catMap = new Map<string, { id: number; name: string }>();

        if (existingCats.length === 0) {
          for (const c of SEED_CATEGORIES) {
            await mysqlExecute(
              `INSERT IGNORE INTO categories (name, slug, type, description, sort_order, is_active, seo_title, seo_description)
               VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
              [c.name, c.slug, c.type, c.description, c.sortOrder, c.seoTitle, c.seoDescription]
            );
          }
          const reloaded = await mysqlQuery('SELECT id, slug, name FROM categories');
          for (const c of reloaded) catMap.set(String(c.slug), { id: Number(c.id), name: String(c.name) });
        } else {
          for (const c of existingCats) catMap.set(String(c.slug), { id: Number(c.id), name: String(c.name) });
        }

        const existingProds = await mysqlQuery(
          'SELECT id, slug, primary_image, gallery_images FROM products'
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
                '20 MT / Week',
                'MT',
                p.primaryImage,
                JSON.stringify(p.galleryImages),
                p.imageAlt,
                p.isFeatured ? 1 : 0,
                p.sortOrder,
                p.seoTitle,
                p.seoDescription,
                p.seoKeywords,
                `/products/${p.slug}`,
              ]
            );
          }
        } else {
          // Upgrade any existing products still using botanical placeholders or shared collage photos
          const seedBySlug = new Map(SEED_PRODUCTS.map((sp) => [sp.slug, sp]));
          for (const existing of existingProds) {
            const seedMatch = seedBySlug.get(String(existing.slug));
            if (!seedMatch) continue;
            const curPrimary = String(existing.primary_image || '').trim();
            const needsPrimaryUpgrade =
              !curPrimary ||
              curPrimary.startsWith('botanical:') ||
              LEGACY_SHARED_PRODUCT_IMAGES.has(curPrimary);
            const curGallery = parseJsonField<string[]>(existing.gallery_images, []);
            const hasLegacyGallery = curGallery.some(
              (img) => !img || img.startsWith('botanical:') || LEGACY_SHARED_PRODUCT_IMAGES.has(img)
            );
            if (needsPrimaryUpgrade || hasLegacyGallery) {
              const cleanedGallery = needsPrimaryUpgrade
                ? seedMatch.galleryImages
                : curGallery.filter(
                    (img) =>
                      Boolean(img) &&
                      !img.startsWith('botanical:') &&
                      !LEGACY_SHARED_PRODUCT_IMAGES.has(img)
                  );
              await mysqlExecute(
                `UPDATE products
                 SET primary_image = ?, gallery_images = ?, image_alt = COALESCE(NULLIF(?, ''), image_alt)
                 WHERE id = ?`,
                [
                  needsPrimaryUpgrade ? seedMatch.primaryImage : curPrimary,
                  JSON.stringify(cleanedGallery.length > 0 ? cleanedGallery : seedMatch.galleryImages),
                  needsPrimaryUpgrade ? seedMatch.imageAlt : '',
                  Number(existing.id),
                ]
              );
            }
          }
        }

        const existingBlogs = await mysqlQuery('SELECT id FROM blogs LIMIT 1');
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
                b.seoKeywords,
              ]
            );
          }
        }

        const existingGallery = await mysqlQuery('SELECT id FROM gallery_items LIMIT 1');
        if (existingGallery.length === 0) {
          for (const g of SEED_GALLERY) {
            await mysqlExecute(
              `INSERT INTO gallery_items (title, category, caption, image_url, image_alt, sort_order, is_published)
               VALUES (?, ?, ?, ?, ?, ?, 1)`,
              [g.title, g.category, g.caption, g.imageUrl, g.imageAlt, g.sortOrder]
            );
          }
        }

        const existingBanners = await mysqlQuery('SELECT id FROM hero_banners LIMIT 1');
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
                b.sortOrder,
              ]
            );
          }
        }

        const existingSettings = await mysqlQuery('SELECT section_key, data FROM site_settings');
        const settingsMap = new Map(
          existingSettings.map((s) => [
            String(s.section_key),
            parseJsonField<Record<string, unknown>>(s.data, {}),
          ])
        );
        for (const [k, v] of Object.entries(SEED_SITE_SETTINGS)) {
          if (!settingsMap.has(k)) {
            await mysqlExecute(
              'INSERT IGNORE INTO site_settings (section_key, data) VALUES (?, ?)',
              [k, JSON.stringify(v)]
            );
          } else if (k === 'contact') {
            const cur = settingsMap.get('contact') || {};
            const resolvedEmail = resolveCompanyEmail(cur.email);
            if (cur.email !== resolvedEmail) {
              await mysqlExecute(
                'UPDATE site_settings SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE section_key = ?',
                [JSON.stringify({ ...v, ...cur, email: resolvedEmail }), 'contact']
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

export async function mysqlGetPublicSiteData() {
  await mysqlEnsureSeeded();
  const [cats, prods, settingsRows, pubBlogs, pubGallery, pubGalleryImages, pubTestimonials, allBanners] =
    await Promise.all([
      mysqlQuery('SELECT * FROM categories WHERE is_active = 1 ORDER BY type ASC, sort_order ASC, name ASC'),
      mysqlQuery('SELECT * FROM products WHERE is_published = 1 ORDER BY sort_order ASC, id ASC'),
      mysqlQuery('SELECT section_key, data FROM site_settings'),
      mysqlQuery('SELECT * FROM blogs WHERE is_published = 1 ORDER BY created_at DESC'),
      mysqlQuery('SELECT * FROM gallery_items WHERE is_published = 1 ORDER BY sort_order ASC, id ASC'),
      mysqlQuery("SELECT * FROM gallery_images WHERE status = 'Published' ORDER BY display_order ASC, id DESC"),
      mysqlQuery('SELECT * FROM testimonials WHERE is_published = 1 AND is_verified = 1 ORDER BY created_at DESC'),
      mysqlQuery('SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC'),
    ]);

  const settings: Record<string, Record<string, unknown>> = {};
  for (const s of settingsRows) {
    settings[String(s.section_key)] = parseJsonField<Record<string, unknown>>(s.data, {});
  }
  const heroCfg = (settings.heroConfig || {}) as Record<string, unknown>;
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
    banners: bannersEnabled
      ? mappedBanners.filter((b) => b.status === 'published' && b.isEnabled)
      : [],
  };
}

export async function mysqlGetProductBySlug(slug: string, includeUnpublished = false) {
  await mysqlEnsureSeeded();
  const rows = await mysqlQuery('SELECT * FROM products WHERE slug = ? LIMIT 1', [slug]);
  if (rows.length === 0) return null;
  const prod = mapProductRow(rows[0]);
  if (!includeUnpublished && !prod.isPublished) return null;
  return prod;
}

export async function mysqlGetBlogBySlug(slug: string, includeUnpublished = false) {
  await mysqlEnsureSeeded();
  const rows = await mysqlQuery('SELECT * FROM blogs WHERE slug = ? LIMIT 1', [slug]);
  if (rows.length === 0) return null;
  const blog = mapBlogRow(rows[0]);
  if (!includeUnpublished && !blog.isPublished) return null;
  return blog;
}

export async function mysqlHasConfiguredAdmin(): Promise<boolean> {
  await ensureMysqlAuthSchemaReady();
  const rows = await mysqlQuery(
    "SELECT id FROM users WHERE password_hash IS NOT NULL AND password_hash <> '' AND is_active = 1 LIMIT 1"
  );
  return rows.length > 0;
}

export async function mysqlSetupInitialAdmin(email: string, displayName: string, passwordHash: string) {
  await ensureMysqlAuthSchemaReady();
  const cleanEmail = email.trim().toLowerCase();
  const existing = await mysqlQuery('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1', [cleanEmail]);
  if (existing.length > 0) {
    await mysqlExecute(
      `UPDATE users SET display_name = ?, role = 'super_admin', permissions = ?, password_hash = ?, is_active = 1, last_login_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [displayName || existing[0].display_name || 'Administrator', JSON.stringify(['*']), passwordHash, existing[0].id]
    );
    const reloaded = await mysqlQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [existing[0].id]);
    return mapUserRow(reloaded[0]);
  }
  const uid = `admin-${crypto.randomUUID()}`;
  const res = await mysqlExecute(
    `INSERT INTO users (uid, email, display_name, role, permissions, password_hash, is_active, last_login_at)
     VALUES (?, ?, ?, 'super_admin', ?, ?, 1, CURRENT_TIMESTAMP)`,
    [uid, cleanEmail, displayName || 'Super Admin', JSON.stringify(['*']), passwordHash]
  );
  const created = await mysqlQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [res.insertId]);
  return mapUserRow(created[0]);
}

export async function mysqlGetUserByEmail(email: string) {
  await ensureMysqlAuthSchemaReady();
  const rows = await mysqlQuery('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1', [email.trim().toLowerCase()]);
  return rows.length > 0 ? mapUserRow(rows[0]) : null;
}

export async function mysqlGetUserById(id: number) {
  await ensureMysqlAuthSchemaReady();
  const rows = await mysqlQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return rows.length > 0 ? mapUserRow(rows[0]) : null;
}

export async function mysqlCreateUser(input: {
  email: string;
  displayName: string;
  role: string;
  permissions: string[];
  passwordHash: string;
}) {
  await ensureMysqlAuthSchemaReady();
  const cleanEmail = input.email.trim().toLowerCase();
  const uid = `user-${crypto.randomUUID()}`;
  const res = await mysqlExecute(
    `INSERT INTO users (uid, email, display_name, role, permissions, password_hash, is_active)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [uid, cleanEmail, input.displayName, input.role, JSON.stringify(input.permissions), input.passwordHash]
  );
  const rows = await mysqlQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [res.insertId]);
  return mapUserRow(rows[0]);
}

export async function mysqlUpdateUser(
  id: number,
  input: Partial<{
    role: string;
    isActive: boolean;
    displayName: string;
    passwordHash: string;
    permissions: string[];
  }>
) {
  await ensureMysqlAuthSchemaReady();
  const existing = await mysqlQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  if (existing.length === 0) return null;
  const cur = mapUserRow(existing[0]);
  await mysqlExecute(
    `UPDATE users SET role = ?, is_active = ?, display_name = ?, password_hash = ?, permissions = ? WHERE id = ?`,
    [
      input.role !== undefined ? input.role : cur.role,
      input.isActive !== undefined ? (input.isActive ? 1 : 0) : (cur.isActive ? 1 : 0),
      input.displayName !== undefined ? input.displayName : cur.displayName,
      input.passwordHash !== undefined ? input.passwordHash : cur.passwordHash,
      JSON.stringify(input.permissions !== undefined ? input.permissions : cur.permissions),
      id,
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return mapUserRow(rows[0]);
}

export async function mysqlUpdateLastLogin(userId: number) {
  await mysqlExecute('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [userId]);
}

export async function mysqlRecordLoginActivity(input: {
  userId?: number | null;
  email: string;
  status: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  await mysqlExecute(
    `INSERT INTO login_activity (user_id, email, status, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)`,
    [
      input.userId ?? null,
      input.email.toLowerCase(),
      input.status,
      (input.ipAddress || '').slice(0, 64),
      (input.userAgent || '').slice(0, 255),
    ]
  );
}

export async function mysqlCreateEnquiry(input: {
  fullName: string;
  companyName: string;
  email: string;
  whatsappNumber: string;
  country: string;
  productId?: number | null;
  productName: string;
  requiredQuantity: string;
  targetPrice?: string;
  packagingPreference: string;
  message?: string;
  source?: string;
}) {
  await mysqlEnsureSeeded();
  const ref = `ENQ-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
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
      input.targetPrice || '',
      input.packagingPreference,
      input.message || '',
      input.source || 'website',
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM enquiries WHERE id = ? LIMIT 1', [res.insertId]);
  return mapEnquiryRow(rows[0]);
}

export async function mysqlConvertEnquiryToOrder(
  enquiryId: number,
  input: {
    price: number;
    currency?: string;
    quantity?: string;
    shippingDetails?: Record<string, string>;
    paymentStatus?: string;
    orderStatus?: string;
    notes?: string;
  }
) {
  return withMysqlTransaction(async (conn) => {
    const [enqRows] = await conn.execute<RowDataPacket[]>(
      'SELECT * FROM enquiries WHERE id = ? LIMIT 1 FOR UPDATE',
      [enquiryId]
    );
    if (enqRows.length === 0) {
      throw new Error('Enquiry not found.');
    }
    const enq = mapEnquiryRow(enqRows[0]);

    // Find or create buyer record cleanly within same transaction
    const [existingBuyers] = await conn.execute<RowDataPacket[]>(
      'SELECT * FROM buyers WHERE LOWER(email) = LOWER(?) LIMIT 1',
      [enq.email]
    );

    let buyerId: number;
    if (existingBuyers.length > 0) {
      buyerId = Number(existingBuyers[0].id);
    } else {
      const [buyerInsert] = await conn.execute<any>(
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
          JSON.stringify([{ date: new Date().toISOString().slice(0, 10), note: `Converted from ${enq.enquiryReference}` }]),
        ]
      );
      buyerId = Number(buyerInsert.insertId);
    }

    const orderRef = `ORD-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;
    const qty = input.quantity?.trim() || enq.requiredQuantity;
    const productsJson = JSON.stringify([{ name: enq.productName, quantity: qty, unitPrice: input.price }]);
    const shippingJson = JSON.stringify(input.shippingDetails || { mode: 'Air / Sea Reefer', portOfDischarge: enq.country });

    const [orderInsert] = await conn.execute<any>(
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
        input.currency || 'USD',
        shippingJson,
        input.paymentStatus || 'Pending',
        input.orderStatus || 'Confirmed',
        input.notes || `Converted from enquiry ${enq.enquiryReference}`,
      ]
    );

    await conn.execute(
      `UPDATE enquiries SET status = 'Converted', is_read = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [enquiryId]
    );

    const [createdOrders] = await conn.execute<RowDataPacket[]>(
      'SELECT * FROM export_orders WHERE id = ? LIMIT 1',
      [orderInsert.insertId]
    );
    return mapOrderRow(createdOrders[0]);
  });
}

export async function mysqlGetDashboardOverview() {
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
    recentLogins,
  ] = await Promise.all([
    mysqlQuery('SELECT * FROM products ORDER BY updated_at DESC'),
    mysqlQuery('SELECT * FROM categories ORDER BY sort_order ASC'),
    mysqlQuery('SELECT * FROM enquiries ORDER BY created_at DESC'),
    mysqlQuery('SELECT * FROM research_logs ORDER BY created_at DESC LIMIT 5'),
    mysqlQuery('SELECT * FROM blogs ORDER BY updated_at DESC'),
    mysqlQuery('SELECT id, country, status FROM buyers'),
    mysqlQuery('SELECT id, price, order_status, payment_status FROM export_orders'),
    mysqlQuery('SELECT id, follow_up_status FROM contact_leads'),
    mysqlQuery('SELECT id, email, status, ip_address, created_at FROM login_activity ORDER BY created_at DESC LIMIT 10'),
  ]);

  const mappedProducts = allProducts.map(mapProductRow);
  const mappedCategories = allCategories.map(mapCategoryRow);
  const mappedEnquiries = allEnquiries.map(mapEnquiryRow);

  const countryCounts: Record<string, number> = {};
  const statusCounts: Record<string, number> = {
    New: 0,
    Contacted: 0,
    Quoted: 0,
    Negotiation: 0,
    Converted: 0,
    Closed: 0,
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
      fruitProducts: mappedProducts.filter((p) => p.type === 'fruit').length,
      vegetableProducts: mappedProducts.filter((p) => p.type === 'vegetable').length,
      fruitCategories: mappedCategories.filter((c) => c.type === 'fruit').length,
      vegetableCategories: mappedCategories.filter((c) => c.type === 'vegetable').length,
      totalEnquiries: mappedEnquiries.length,
      newEnquiries: mappedEnquiries.filter((e) => e.status === 'New').length,
      unreadEnquiries: mappedEnquiries.filter((e) => !e.isRead).length,
      uniqueCountries: Object.keys(countryCounts).length,
      totalBlogs: allBlogs.length,
      totalBuyers: allBuyers.length,
      totalOrders: allOrders.length,
      totalOrderValue,
      totalLeads: allLeads.length,
    },
    countriesOfInterest: Object.entries(countryCounts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count),
    statusDistribution: statusCounts,
    categoryDistribution: mappedCategories.map((cat) => ({
      name: cat.name,
      type: cat.type,
      count: mappedProducts.filter((p) => p.categoryId === cat.id).length,
    })),
    recentlyUpdatedProducts: mappedProducts.slice(0, 6),
    recentEnquiries: mappedEnquiries.slice(0, 6),
    recentResearch: recentResearch.map((r) => ({
      ...r,
      verifiedFacts: parseJsonField(r.verified_facts, []),
      aiSuggestions: parseJsonField(r.ai_suggestions, []),
      extractedProduct: parseJsonField(r.extracted_product, {}),
      keywords: parseJsonField(r.keywords, []),
      sources: parseJsonField(r.sources, []),
    })),
    recentLogins: recentLogins.map((l) => ({
      id: Number(l.id),
      email: String(l.email),
      status: String(l.status),
      ipAddress: l.ip_address ? String(l.ip_address) : '',
      createdAt: l.created_at ? new Date(l.created_at).toISOString() : new Date().toISOString(),
    })),
  };
}

export async function mysqlGetAllAdminData() {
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
    allLeads,
  ] = await Promise.all([
    mysqlQuery('SELECT * FROM categories ORDER BY type ASC, sort_order ASC, name ASC'),
    mysqlQuery('SELECT * FROM products ORDER BY sort_order ASC, id ASC'),
    mysqlQuery('SELECT * FROM enquiries ORDER BY created_at DESC'),
    mysqlQuery('SELECT section_key, data FROM site_settings'),
    mysqlQuery('SELECT * FROM research_logs ORDER BY created_at DESC'),
    mysqlQuery('SELECT * FROM media_assets ORDER BY created_at DESC'),
    mysqlQuery('SELECT id, uid, email, display_name, role, permissions, is_active, last_login_at, created_at, updated_at FROM users ORDER BY id ASC'),
    mysqlQuery('SELECT * FROM blogs ORDER BY created_at DESC'),
    mysqlQuery('SELECT * FROM gallery_items ORDER BY sort_order ASC, id ASC'),
    mysqlQuery('SELECT * FROM gallery_images ORDER BY display_order ASC, id DESC'),
    mysqlQuery('SELECT * FROM testimonials ORDER BY created_at DESC'),
    mysqlQuery('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC'),
    mysqlQuery('SELECT * FROM hero_banners ORDER BY sort_order ASC, id ASC'),
    mysqlQuery('SELECT * FROM buyers ORDER BY updated_at DESC, id DESC'),
    mysqlQuery('SELECT * FROM export_orders ORDER BY created_at DESC, id DESC'),
    mysqlQuery('SELECT * FROM contact_leads ORDER BY created_at DESC, id DESC'),
  ]);

  const settings: Record<string, Record<string, unknown>> = {};
  for (const s of allSettings) {
    settings[String(s.section_key)] = parseJsonField<Record<string, unknown>>(s.data, {});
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
      seoTitle: String(r.seo_title || ''),
      seoDescription: String(r.seo_description || ''),
      keywords: parseJsonField(r.keywords, []),
      sources: parseJsonField(r.sources, []),
      createdByUid: r.created_by_uid ? String(r.created_by_uid) : '',
      convertedProductId: r.converted_product_id ? Number(r.converted_product_id) : null,
      convertedBlogId: r.converted_blog_id ? Number(r.converted_blog_id) : null,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    })),
    mediaAssets: allMedia.map((m) => ({
      id: Number(m.id),
      filename: String(m.filename),
      url: String(m.url),
      mimeType: String(m.mime_type),
      sizeBytes: Number(m.size_bytes),
      altText: m.alt_text ? String(m.alt_text) : '',
      createdAt: m.created_at ? new Date(m.created_at).toISOString() : new Date().toISOString(),
    })),
    users: allUsers.map(mapUserRow),
    blogs: allBlogs.map(mapBlogRow),
    gallery: allGallery.map(mapGalleryRow),
    galleryImages: allGalleryImages.map(mapAdminGalleryImageRow),
    testimonials: allTestimonials.map(mapTestimonialRow),
    newsletterSubscribers: allSubscribers.map((s) => ({
      id: Number(s.id),
      email: String(s.email),
      createdAt: s.created_at ? new Date(s.created_at).toISOString() : new Date().toISOString(),
    })),
    banners: allBanners.map(mapBannerRow),
    buyers: allBuyers.map(mapBuyerRow),
    orders: allOrders.map(mapOrderRow),
    leads: allLeads.map(mapLeadRow),
  };
}

export async function mysqlListBuyers(params: { search?: string; status?: string; country?: string; page?: number; limit?: number }) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (params.status && params.status !== 'all') {
    where.push('status = ?');
    args.push(params.status);
  }
  if (params.country && params.country !== 'all') {
    where.push('country = ?');
    args.push(params.country);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push('(LOWER(company_name) LIKE ? OR LOWER(contact_person) LIKE ? OR LOWER(email) LIKE ? OR LOWER(country) LIKE ?)');
    args.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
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
    limit,
  };
}

export async function mysqlCreateBuyer(b: Record<string, any>) {
  const res = await mysqlExecute(
    `INSERT INTO buyers (company_name, contact_person, country, city, email, whatsapp_number, website, business_type, interested_products, status, notes, follow_up_history)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(b.companyName).trim(),
      String(b.contactPerson).trim(),
      String(b.country).trim(),
      String(b.city || '').trim(),
      String(b.email).trim().toLowerCase(),
      String(b.whatsappNumber || '').trim(),
      String(b.website || '').trim(),
      String(b.businessType || 'Importer & Wholesaler').trim(),
      JSON.stringify(Array.isArray(b.interestedProducts) ? b.interestedProducts : []),
      String(b.status || 'Active'),
      String(b.notes || ''),
      JSON.stringify(Array.isArray(b.followUpHistory) ? b.followUpHistory : []),
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM buyers WHERE id = ? LIMIT 1', [res.insertId]);
  return mapBuyerRow(rows[0]);
}

export async function mysqlUpdateBuyer(id: number, b: Record<string, any>) {
  const existing = await mysqlQuery('SELECT * FROM buyers WHERE id = ? LIMIT 1', [id]);
  if (existing.length === 0) return null;
  const cur = mapBuyerRow(existing[0]);
  await mysqlExecute(
    `UPDATE buyers SET company_name = ?, contact_person = ?, country = ?, city = ?, email = ?, whatsapp_number = ?, website = ?, business_type = ?, interested_products = ?, status = ?, notes = ?, follow_up_history = ? WHERE id = ?`,
    [
      b.companyName !== undefined ? String(b.companyName).trim() : cur.companyName,
      b.contactPerson !== undefined ? String(b.contactPerson).trim() : cur.contactPerson,
      b.country !== undefined ? String(b.country).trim() : cur.country,
      b.city !== undefined ? String(b.city).trim() : cur.city,
      b.email !== undefined ? String(b.email).trim().toLowerCase() : cur.email,
      b.whatsappNumber !== undefined ? String(b.whatsappNumber).trim() : cur.whatsappNumber,
      b.website !== undefined ? String(b.website).trim() : cur.website,
      b.businessType !== undefined ? String(b.businessType).trim() : cur.businessType,
      JSON.stringify(Array.isArray(b.interestedProducts) ? b.interestedProducts : cur.interestedProducts),
      b.status !== undefined ? String(b.status) : cur.status,
      b.notes !== undefined ? String(b.notes) : cur.notes,
      JSON.stringify(Array.isArray(b.followUpHistory) ? b.followUpHistory : cur.followUpHistory),
      id,
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM buyers WHERE id = ? LIMIT 1', [id]);
  return mapBuyerRow(rows[0]);
}

export async function mysqlDeleteBuyer(id: number) {
  await mysqlExecute('DELETE FROM buyers WHERE id = ?', [id]);
}

export async function mysqlListOrders(params: { search?: string; orderStatus?: string; paymentStatus?: string; page?: number; limit?: number }) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (params.orderStatus && params.orderStatus !== 'all') {
    where.push('order_status = ?');
    args.push(params.orderStatus);
  }
  if (params.paymentStatus && params.paymentStatus !== 'all') {
    where.push('payment_status = ?');
    args.push(params.paymentStatus);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push('(LOWER(order_reference) LIKE ? OR LOWER(buyer_name) LIKE ? OR LOWER(company_name) LIKE ?)');
    args.push(q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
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
    limit,
  };
}

export async function mysqlCreateOrder(o: Record<string, any>) {
  const ref = String(o.orderReference || `ORD-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`);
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
      String(o.currency || 'USD').trim(),
      JSON.stringify(o.shippingDetails && typeof o.shippingDetails === 'object' ? o.shippingDetails : {}),
      String(o.paymentStatus || 'Pending'),
      String(o.orderStatus || 'Confirmed'),
      String(o.notes || ''),
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM export_orders WHERE id = ? LIMIT 1', [res.insertId]);
  return mapOrderRow(rows[0]);
}

export async function mysqlUpdateOrder(id: number, o: Record<string, any>) {
  const existing = await mysqlQuery('SELECT * FROM export_orders WHERE id = ? LIMIT 1', [id]);
  if (existing.length === 0) return null;
  const cur = mapOrderRow(existing[0]);
  await mysqlExecute(
    `UPDATE export_orders SET buyer_id = ?, buyer_name = ?, company_name = ?, products = ?, quantity = ?, price = ?, currency = ?, shipping_details = ?, payment_status = ?, order_status = ?, notes = ? WHERE id = ?`,
    [
      o.buyerId !== undefined ? (o.buyerId ? Number(o.buyerId) : null) : cur.buyerId,
      o.buyerName !== undefined ? String(o.buyerName).trim() : cur.buyerName,
      o.companyName !== undefined ? String(o.companyName).trim() : cur.companyName,
      JSON.stringify(Array.isArray(o.products) ? o.products : cur.products),
      o.quantity !== undefined ? String(o.quantity).trim() : cur.quantity,
      o.price !== undefined ? Number(o.price) || 0 : cur.price,
      o.currency !== undefined ? String(o.currency).trim() : cur.currency,
      JSON.stringify(o.shippingDetails && typeof o.shippingDetails === 'object' ? o.shippingDetails : cur.shippingDetails),
      o.paymentStatus !== undefined ? String(o.paymentStatus) : cur.paymentStatus,
      o.orderStatus !== undefined ? String(o.orderStatus) : cur.orderStatus,
      o.notes !== undefined ? String(o.notes) : cur.notes,
      id,
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM export_orders WHERE id = ? LIMIT 1', [id]);
  return mapOrderRow(rows[0]);
}

export async function mysqlDeleteOrder(id: number) {
  await mysqlExecute('DELETE FROM export_orders WHERE id = ?', [id]);
}

export async function mysqlListLeads(params: { search?: string; followUpStatus?: string; page?: number; limit?: number }) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (params.followUpStatus && params.followUpStatus !== 'all') {
    where.push('follow_up_status = ?');
    args.push(params.followUpStatus);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push('(LOWER(name) LIKE ? OR LOWER(company) LIKE ? OR LOWER(email) LIKE ? OR LOWER(country) LIKE ?)');
    args.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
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
    limit,
  };
}

export async function mysqlCreateLead(l: Record<string, any>) {
  const res = await mysqlExecute(
    `INSERT INTO contact_leads (name, company, email, phone, country, message, lead_source, follow_up_status, internal_notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(l.name).trim(),
      String(l.company || '').trim(),
      String(l.email).trim().toLowerCase(),
      String(l.phone || '').trim(),
      String(l.country || '').trim(),
      String(l.message || '').trim(),
      String(l.leadSource || 'website_contact'),
      String(l.followUpStatus || 'New'),
      String(l.internalNotes || ''),
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM contact_leads WHERE id = ? LIMIT 1', [res.insertId]);
  return mapLeadRow(rows[0]);
}

export async function mysqlUpdateLead(id: number, l: Record<string, any>) {
  const existing = await mysqlQuery('SELECT * FROM contact_leads WHERE id = ? LIMIT 1', [id]);
  if (existing.length === 0) return null;
  const cur = mapLeadRow(existing[0]);
  await mysqlExecute(
    `UPDATE contact_leads SET follow_up_status = ?, internal_notes = ? WHERE id = ?`,
    [
      l.followUpStatus !== undefined ? String(l.followUpStatus) : cur.followUpStatus,
      l.internalNotes !== undefined ? String(l.internalNotes) : cur.internalNotes,
      id,
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM contact_leads WHERE id = ? LIMIT 1', [id]);
  return mapLeadRow(rows[0]);
}

export async function mysqlDeleteLead(id: number) {
  await mysqlExecute('DELETE FROM contact_leads WHERE id = ?', [id]);
}

export async function mysqlUpsertSetting(sectionKey: string, payload: Record<string, unknown>) {
  await mysqlExecute(
    `INSERT INTO site_settings (section_key, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = CURRENT_TIMESTAMP`,
    [sectionKey, JSON.stringify(payload)]
  );
  const rows = await mysqlQuery('SELECT * FROM site_settings WHERE section_key = ? LIMIT 1', [sectionKey]);
  return {
    id: Number(rows[0].id),
    sectionKey: String(rows[0].section_key),
    data: parseJsonField<Record<string, unknown>>(rows[0].data, {}),
    updatedAt: rows[0].updated_at ? new Date(rows[0].updated_at).toISOString() : new Date().toISOString(),
  };
}

export async function mysqlListProducts(params: { search?: string; type?: string; page?: number; limit?: number }) {
  await mysqlEnsureSeeded();
  const where: string[] = [];
  const args: unknown[] = [];
  if (params.type && params.type !== 'all') {
    where.push('type = ?');
    args.push(params.type);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push('(LOWER(name) LIKE ? OR LOWER(category_name) LIKE ? OR LOWER(slug) LIKE ?)');
    args.push(q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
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
    limit,
  };
}

export async function mysqlCreateProduct(p: Record<string, any>, uniqueSlug: string, categoryId: number | null, categoryName: string) {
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
      p.type === 'vegetable' ? 'vegetable' : 'fruit',
      categoryId,
      categoryName,
      String(p.shortDescription || p.name).trim(),
      String(p.description || p.shortDescription || p.name).trim(),
      String(p.originCountry || 'India').trim(),
      String(p.originRegion || 'India').trim(),
      JSON.stringify(Array.isArray(p.varieties) ? p.varieties : []),
      JSON.stringify(Array.isArray(p.packagingOptions) ? p.packagingOptions : []),
      JSON.stringify(Array.isArray(p.exportDestinations) ? p.exportDestinations : ['Dubai, UAE']),
      JSON.stringify(p.specifications && typeof p.specifications === 'object' ? p.specifications : {}),
      String(p.availabilityStatus || 'In Season'),
      String(p.availableQuantity || '20 MT / Week'),
      String(p.unitOfMeasurement || 'MT'),
      String(p.status || (p.isPublished !== false ? 'Active' : 'Draft')),
      p.showPrice ? 1 : 0,
      String(p.priceText || ''),
      String(
        p.primaryImage ||
          (p.type === 'vegetable' ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE)
      ),
      JSON.stringify(Array.isArray(p.galleryImages) ? p.galleryImages : []),
      String(p.imageAlt || `${p.name} export from India`),
      p.isPublished !== undefined ? (p.isPublished ? 1 : 0) : 1,
      p.isFeatured ? 1 : 0,
      Number(p.sortOrder) || 0,
      String(p.seoTitle || `${p.name} Exporter from India | Addu Global`),
      String(p.seoDescription || p.shortDescription || ''),
      String(p.seoKeywords || ''),
      String(p.canonicalUrl || `/products/${uniqueSlug}`),
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM products WHERE id = ? LIMIT 1', [res.insertId]);
  return mapProductRow(rows[0]);
}

export async function mysqlUpdateProduct(id: number, p: Record<string, any>) {
  const existing = await mysqlQuery('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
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
      p.name !== undefined ? String(p.name).trim() : cur.name,
      p.slug !== undefined ? String(p.slug) : cur.slug,
      p.type !== undefined ? (p.type === 'vegetable' ? 'vegetable' : 'fruit') : cur.type,
      p.categoryId !== undefined ? p.categoryId : cur.categoryId,
      p.categoryName !== undefined ? String(p.categoryName) : cur.categoryName,
      p.shortDescription !== undefined ? String(p.shortDescription) : cur.shortDescription,
      p.description !== undefined ? String(p.description) : cur.description,
      p.originCountry !== undefined ? String(p.originCountry) : cur.originCountry,
      p.originRegion !== undefined ? String(p.originRegion) : cur.originRegion,
      JSON.stringify(Array.isArray(p.varieties) ? p.varieties : cur.varieties),
      JSON.stringify(Array.isArray(p.packagingOptions) ? p.packagingOptions : cur.packagingOptions),
      JSON.stringify(Array.isArray(p.exportDestinations) ? p.exportDestinations : cur.exportDestinations),
      JSON.stringify(p.specifications && typeof p.specifications === 'object' ? p.specifications : cur.specifications),
      p.availabilityStatus !== undefined ? String(p.availabilityStatus) : cur.availabilityStatus,
      p.availableQuantity !== undefined ? String(p.availableQuantity) : cur.availableQuantity,
      p.unitOfMeasurement !== undefined ? String(p.unitOfMeasurement) : cur.unitOfMeasurement,
      p.status !== undefined ? String(p.status) : cur.status,
      p.showPrice !== undefined ? (p.showPrice ? 1 : 0) : (cur.showPrice ? 1 : 0),
      p.priceText !== undefined ? String(p.priceText) : cur.priceText,
      p.primaryImage !== undefined ? String(p.primaryImage) : cur.primaryImage,
      JSON.stringify(Array.isArray(p.galleryImages) ? p.galleryImages : cur.galleryImages),
      p.imageAlt !== undefined ? String(p.imageAlt) : cur.imageAlt,
      p.isPublished !== undefined ? (p.isPublished ? 1 : 0) : (cur.isPublished ? 1 : 0),
      p.isFeatured !== undefined ? (p.isFeatured ? 1 : 0) : (cur.isFeatured ? 1 : 0),
      p.sortOrder !== undefined ? Number(p.sortOrder) : cur.sortOrder,
      p.seoTitle !== undefined ? String(p.seoTitle) : cur.seoTitle,
      p.seoDescription !== undefined ? String(p.seoDescription) : cur.seoDescription,
      p.seoKeywords !== undefined ? String(p.seoKeywords) : cur.seoKeywords,
      p.canonicalUrl !== undefined ? String(p.canonicalUrl) : cur.canonicalUrl,
      id,
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
  return mapProductRow(rows[0]);
}

export async function mysqlDeleteProduct(id: number) {
  await mysqlExecute('DELETE FROM products WHERE id = ?', [id]);
}

// ---------------------------------------------------------------------------
// GALLERY IMAGES (HOSTINGER UPLOAD & METADATA CRUD)
// ---------------------------------------------------------------------------

export async function mysqlListPublicGalleryImages(category?: string) {
  const args: unknown[] = [];
  let where = "WHERE status = 'Published'";
  if (category && category !== 'All') {
    where += ' AND category = ?';
    args.push(category);
  }
  const rows = await mysqlQuery(
    `SELECT * FROM gallery_images ${where} ORDER BY display_order ASC, id DESC`,
    args
  );
  return rows.map(mapPublicGalleryImageRow);
}

export async function mysqlListAdminGalleryImages(params: {
  search?: string;
  category?: string;
  status?: string;
}) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (params.category && params.category !== 'All' && params.category !== 'all') {
    where.push('category = ?');
    args.push(params.category);
  }
  if (params.status && params.status !== 'All' && params.status !== 'all') {
    where.push('status = ?');
    args.push(params.status);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ? OR LOWER(alt_text) LIKE ?)');
    args.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = await mysqlQuery(
    `SELECT * FROM gallery_images ${whereSql} ORDER BY display_order ASC, id DESC`,
    args
  );
  return rows.map(mapAdminGalleryImageRow);
}

export async function mysqlGetGalleryImageById(id: number) {
  const rows = await mysqlQuery('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [id]);
  return rows.length > 0 ? mapAdminGalleryImageRow(rows[0]) : null;
}

export async function mysqlCreateGalleryImage(input: {
  title: string;
  description: string;
  category: string;
  fileName: string;
  filePath: string;
  imageUrl: string;
  altText: string;
  fileSize: number;
  mimeType: string;
  displayOrder: number;
  status: string;
  uploadedBy: number | null;
}) {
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
      input.uploadedBy,
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [res.insertId]);
  return mapAdminGalleryImageRow(rows[0]);
}

export async function mysqlUpdateGalleryImage(
  id: number,
  input: Partial<{
    title: string;
    description: string;
    category: string;
    altText: string;
    displayOrder: number;
    status: string;
  }>
) {
  const existing = await mysqlQuery('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [id]);
  if (existing.length === 0) return null;
  const cur = mapAdminGalleryImageRow(existing[0]);
  await mysqlExecute(
    `UPDATE gallery_images
     SET title = ?, description = ?, category = ?, alt_text = ?, display_order = ?, status = ?
     WHERE id = ?`,
    [
      input.title !== undefined ? input.title : cur.title,
      input.description !== undefined ? input.description : cur.description,
      input.category !== undefined ? input.category : cur.category,
      input.altText !== undefined ? input.altText : cur.altText,
      input.displayOrder !== undefined ? input.displayOrder : cur.displayOrder,
      input.status !== undefined ? input.status : cur.status,
      id,
    ]
  );
  const rows = await mysqlQuery('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [id]);
  return mapAdminGalleryImageRow(rows[0]);
}

export async function mysqlDeleteGalleryImage(id: number) {
  await mysqlExecute('DELETE FROM gallery_images WHERE id = ?', [id]);
}

export async function mysqlReorderGalleryImages(items: Array<{ id: number; displayOrder: number }>) {
  for (const item of items) {
    await mysqlExecute('UPDATE gallery_images SET display_order = ? WHERE id = ?', [
      item.displayOrder,
      item.id,
    ]);
  }
}

export async function mysqlReorderProducts(items: Array<{ id: number; sortOrder: number }>) {
  for (const item of items) {
    await mysqlExecute('UPDATE products SET sort_order = ? WHERE id = ?', [
      item.sortOrder,
      item.id,
    ]);
  }
}

export async function mysqlCreateMediaAsset(input: {
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
}) {
  const res = await mysqlExecute(
    `INSERT INTO media_assets (filename, url, mime_type, size_bytes, alt_text)
     VALUES (?, ?, ?, ?, ?)`,
    [input.filename, input.url, input.mimeType, input.sizeBytes, input.altText]
  );
  const rows = await mysqlQuery('SELECT * FROM media_assets WHERE id = ? LIMIT 1', [res.insertId]);
  const r = rows[0];
  return {
    id: Number(r.id),
    filename: String(r.filename),
    url: String(r.url),
    mimeType: String(r.mime_type),
    sizeBytes: Number(r.size_bytes),
    altText: r.alt_text ? String(r.alt_text) : '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  };
}

export async function mysqlGetMediaAssetById(id: number) {
  const rows = await mysqlQuery('SELECT * FROM media_assets WHERE id = ? LIMIT 1', [id]);
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: Number(r.id),
    filename: String(r.filename),
    url: String(r.url),
    mimeType: String(r.mime_type),
    sizeBytes: Number(r.size_bytes),
    altText: r.alt_text ? String(r.alt_text) : '',
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  };
}

export async function mysqlDeleteMediaAsset(id: number) {
  await mysqlExecute('DELETE FROM media_assets WHERE id = ?', [id]);
}

export async function mysqlDeleteMediaAssetByUrl(url: string) {
  await mysqlExecute('DELETE FROM media_assets WHERE url = ?', [url]);
}
