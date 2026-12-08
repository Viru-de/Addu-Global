import { asc, desc, eq, sql } from 'drizzle-orm';
import { db, isDatabaseConfigured } from './index.ts';
import { memoryStore } from './memoryStore.ts';
import { COMPANY_CONFIG, resolveCompanyEmail } from '../config/company.ts';
import {
  blogs,
  categories,
  enquiries,
  galleryImages,
  galleryItems,
  heroBanners,
  mediaAssets,
  newsletterSubscribers,
  products,
  researchLogs,
  siteSettings,
  testimonials,
  users,
} from './schema.ts';
import {
  LEGACY_SHARED_PRODUCT_IMAGES,
  SEED_BLOGS,
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_HERO_BANNERS,
  SEED_PRODUCTS,
  SEED_SITE_SETTINGS,
} from './seedData.ts';

let seedingPromise: Promise<void> | null = null;
let memoryFallbackActive = !isDatabaseConfigured;

export function shouldUseMemoryStore(): boolean {
  return memoryFallbackActive || !isDatabaseConfigured;
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (shouldUseMemoryStore()) {
    memoryStore.ensureSeeded();
    return;
  }
  if (!seedingPromise) {
    seedingPromise = (async () => {
      try {
        const existingCats = await db.select().from(categories);
        let catMap = new Map<string, { id: number; name: string }>();

        if (existingCats.length === 0) {
          const insertedCats = await db
            .insert(categories)
            .values(SEED_CATEGORIES)
            .onConflictDoNothing()
            .returning();
          const allCats =
            insertedCats.length > 0 ? insertedCats : await db.select().from(categories);
          for (const c of allCats) {
            catMap.set(c.slug, { id: c.id, name: c.name });
          }
        } else {
          for (const c of existingCats) {
            catMap.set(c.slug, { id: c.id, name: c.name });
          }
        }

        // Seed products if empty, or ensure split Alphonso + Kesar Mango exists cleanly
        const existingProds = await db
          .select({
            id: products.id,
            slug: products.slug,
            name: products.name,
            primaryImage: products.primaryImage,
            galleryImages: products.galleryImages,
          })
          .from(products);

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
                  (entry): entry is [string, string] => typeof entry[1] === 'string'
                )
              ),
              availabilityStatus: p.availabilityStatus,
              showPrice: false,
              priceText: '',
              primaryImage: p.primaryImage,
              galleryImages: p.galleryImages,
              imageAlt: p.imageAlt,
              isPublished: true,
              isFeatured: p.isFeatured,
              sortOrder: p.sortOrder,
              seoTitle: p.seoTitle,
              seoDescription: p.seoDescription,
              seoKeywords: p.seoKeywords,
              canonicalUrl: `/products/${p.slug}`,
            };
          });
          await db.insert(products).values(productRows).onConflictDoNothing();
        } else {
          // Ensure separated Kesar Mango is seeded if not yet present
          const kesarExists = existingProds.some((p) => p.slug === 'indian-kesar-mango');
          if (!kesarExists) {
            const kesarSeed = SEED_PRODUCTS.find((p) => p.slug === 'indian-kesar-mango');
            if (kesarSeed) {
              const cat = catMap.get(kesarSeed.categorySlug);
              await db
                .insert(products)
                .values({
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
                      (entry): entry is [string, string] => typeof entry[1] === 'string'
                    )
                  ),
                  availabilityStatus: kesarSeed.availabilityStatus,
                  showPrice: false,
                  priceText: '',
                  primaryImage: kesarSeed.primaryImage,
                  galleryImages: kesarSeed.galleryImages,
                  imageAlt: kesarSeed.imageAlt,
                  isPublished: true,
                  isFeatured: kesarSeed.isFeatured,
                  sortOrder: kesarSeed.sortOrder,
                  seoTitle: kesarSeed.seoTitle,
                  seoDescription: kesarSeed.seoDescription,
                  seoKeywords: kesarSeed.seoKeywords,
                  canonicalUrl: `/products/${kesarSeed.slug}`,
                })
                .onConflictDoNothing();
            }
          }
          const combinedMango = existingProds.find(
            (p) =>
              p.slug === 'indian-alphonso-mango' &&
              p.name === 'Indian Alphonso & Kesar Mango'
          );
          if (combinedMango) {
            await db
              .update(products)
              .set({
                name: 'Alphonso Mango',
                varieties: ['Ratnagiri Alphonso', 'Devgad Hapus'],
                updatedAt: new Date(),
              })
              .where(eq(products.id, combinedMango.id));
          }

          // Upgrade any existing products still using botanical placeholders or shared collage photos
          const seedBySlug = new Map(SEED_PRODUCTS.map((sp) => [sp.slug, sp]));
          for (const existing of existingProds) {
            const seedMatch = seedBySlug.get(existing.slug);
            if (!seedMatch) continue;
            const curPrimary = String(existing.primaryImage || '').trim();
            const needsPrimaryUpgrade =
              !curPrimary ||
              curPrimary.startsWith('botanical:') ||
              LEGACY_SHARED_PRODUCT_IMAGES.has(curPrimary);
            const curGallery = Array.isArray(existing.galleryImages)
              ? existing.galleryImages
              : [];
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
              await db
                .update(products)
                .set({
                  primaryImage: needsPrimaryUpgrade ? seedMatch.primaryImage : curPrimary,
                  galleryImages:
                    cleanedGallery.length > 0 ? cleanedGallery : seedMatch.galleryImages,
                  ...(needsPrimaryUpgrade ? { imageAlt: seedMatch.imageAlt } : {}),
                  updatedAt: new Date(),
                })
                .where(eq(products.id, existing.id));
            }
          }
        }

        // Seed Blogs if empty or missing any default seed post
        const existingBlogs = await db.select({ slug: blogs.slug }).from(blogs);
        const existingBlogSlugs = new Set(existingBlogs.map((b) => b.slug));
        const missingBlogs = SEED_BLOGS.filter((b) => !existingBlogSlugs.has(b.slug));
        if (missingBlogs.length > 0) {
          await db.insert(blogs).values(missingBlogs).onConflictDoNothing();
        }

        // Seed Export Gallery if empty
        const existingGallery = await db
          .select({ id: galleryItems.id })
          .from(galleryItems)
          .limit(1);
        if (existingGallery.length === 0) {
          await db.insert(galleryItems).values(SEED_GALLERY).onConflictDoNothing();
        }

        // Seed Hero Banners if empty
        const existingBanners = await db
          .select({ id: heroBanners.id })
          .from(heroBanners)
          .limit(1);
        if (existingBanners.length === 0) {
          await db.insert(heroBanners).values(SEED_HERO_BANNERS);
        }

        // Ensure Site Settings exist & upgrade placeholder contact number or old headings cleanly
        const existingSettings = await db.select().from(siteSettings);
        const existingMap = new Map(existingSettings.map((s) => [s.sectionKey, s.data]));

        for (const [key, value] of Object.entries(SEED_SITE_SETTINGS)) {
          if (!existingMap.has(key)) {
            await db
              .insert(siteSettings)
              .values({ sectionKey: key, data: value })
              .onConflictDoNothing();
          } else if (key === 'contact') {
            const cur = existingMap.get('contact') || {};
            const needsPhoneUpgrade =
              cur.phone === '+91 90000 00000' ||
              cur.whatsappNumber === '919000000000';
            const resolvedEmail = resolveCompanyEmail(cur.email);
            const needsEmailUpgrade = cur.email !== resolvedEmail;

            if (needsPhoneUpgrade || needsEmailUpgrade) {
              await db
                .update(siteSettings)
                .set({
                  data: {
                    ...value,
                    ...cur,
                    ...(needsPhoneUpgrade
                      ? {
                          companyName: COMPANY_CONFIG.companyName,
                          tagline: COMPANY_CONFIG.tagline,
                          supportingTagline: COMPANY_CONFIG.supportingTagline,
                          phone: COMPANY_CONFIG.phone,
                          whatsappNumber: COMPANY_CONFIG.whatsappNumber,
                        }
                      : {}),
                    email: resolvedEmail,
                  },
                  updatedAt: new Date(),
                })
                .where(eq(siteSettings.sectionKey, 'contact'));
            }
          } else if (key === 'whatsapp') {
            const cur = existingMap.get('whatsapp') || {};
            if (cur.whatsappNumber === '919000000000' || 'cloudApiEnabled' in cur || !cur.defaultMessage) {
              const cleaned = { ...cur };
              delete cleaned.cloudApiEnabled;
              delete cleaned.greeting;
              await db
                .update(siteSettings)
                .set({
                  data: {
                    ...value,
                    ...cleaned,
                    whatsappNumber:
                      cur.whatsappNumber && cur.whatsappNumber !== '919000000000'
                        ? cur.whatsappNumber
                        : COMPANY_CONFIG.whatsappNumber,
                    defaultMessage:
                      typeof cur.defaultMessage === 'string' && cur.defaultMessage.trim()
                        ? cur.defaultMessage
                        : COMPANY_CONFIG.whatsappDefaultMessage,
                  },
                  updatedAt: new Date(),
                })
                .where(eq(siteSettings.sectionKey, 'whatsapp'));
            }
          } else if (key === 'hero') {
            const cur = existingMap.get('hero') || {};
            if (
              cur.headline === "India's Freshest Produce. Delivered to the World." ||
              cur.headline === "INDIA'S FINEST FRESH PRODUCE DELIVERED TO THE WORLD"
            ) {
              await db
                .update(siteSettings)
                .set({ data: value, updatedAt: new Date() })
                .where(eq(siteSettings.sectionKey, 'hero'));
            }
          } else if (key === 'advantages') {
            const cur = existingMap.get('advantages') || {};
            if (cur.eyebrow === 'ADDU GLOBAL ADVANTAGES') {
              await db
                .update(siteSettings)
                .set({ data: value, updatedAt: new Date() })
                .where(eq(siteSettings.sectionKey, 'advantages'));
            }
          } else if (key === 'process') {
            const cur = existingMap.get('process') || {};
            if (cur.heading === 'Our Simple Export Process') {
              await db
                .update(siteSettings)
                .set({ data: value, updatedAt: new Date() })
                .where(eq(siteSettings.sectionKey, 'process'));
            }
          } else if (key === 'about') {
            const cur = existingMap.get('about') || {};
            if (
              !cur.missionTitle ||
              cur.title === 'Connecting India’s Harvest to Global Opportunities'
            ) {
              await db
                .update(siteSettings)
                .set({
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
                    missionImage2: value.missionImage2,
                  },
                  updatedAt: new Date(),
                })
                .where(eq(siteSettings.sectionKey, 'about'));
            }
          }
        }
      } catch (error) {
        seedingPromise = null;
        console.warn('Database unreachable — activating in-memory fallback store:', error);
        memoryFallbackActive = true;
        memoryStore.ensureSeeded();
      }
    })();
  }
  return seedingPromise;
}

export async function getOrCreateUser(uid: string, email: string, displayName: string) {
  if (shouldUseMemoryStore()) {
    memoryStore.ensureSeeded();
    const byUid = memoryStore.users.find((u) => u.uid === uid);
    if (byUid) {
      byUid.email = email || byUid.email;
      byUid.displayName = displayName || byUid.displayName;
      byUid.updatedAt = new Date();
      return byUid;
    }
    if (email) {
      const byEmail = memoryStore.users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );
      if (byEmail) {
        byEmail.uid = uid;
        byEmail.displayName = displayName || byEmail.displayName;
        byEmail.updatedAt = new Date();
        return byEmail;
      }
    }
    const assignedRole =
      memoryStore.users.length === 0 || email.toLowerCase() === 'viru.patel513@gmail.com'
        ? 'super_admin'
        : 'admin';
    const created = {
      id: memoryStore.nextId('users'),
      uid,
      email: email.toLowerCase(),
      displayName,
      role: assignedRole,
      permissions: assignedRole === 'super_admin' ? ['*'] : [],
      passwordHash: '',
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryStore.users.push(created);
    return created;
  }
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({
          email: email || existing[0].email,
          displayName: displayName || existing[0].displayName,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    if (email) {
      const byEmail = await db
        .select()
        .from(users)
        .where(eq(users.email, email.toLowerCase()))
        .limit(1);
      if (byEmail.length > 0) {
        const updated = await db
          .update(users)
          .set({
            uid,
            displayName: displayName || byEmail[0].displayName,
            updatedAt: new Date(),
          })
          .where(eq(users.id, byEmail[0].id))
          .returning();
        return updated[0];
      }
    }

    const anyAdmin = await db.select({ id: users.id }).from(users).limit(1);
    const assignedRole =
      anyAdmin.length === 0 || email.toLowerCase() === 'viru.patel513@gmail.com'
        ? 'super_admin'
        : 'admin';

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email: email.toLowerCase(),
        displayName,
        role: assignedRole,
        isActive: true,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: email.toLowerCase(), displayName, updatedAt: new Date() },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('getOrCreateUser error:', error);
    throw new Error('Failed to verify user record.', { cause: error });
  }
}

export async function getPublicSiteData() {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      const cats = memoryStore.categories
        .filter((c) => c.isActive)
        .sort(
          (a, b) =>
            a.type.localeCompare(b.type) ||
            a.sortOrder - b.sortOrder ||
            a.name.localeCompare(b.name)
        );
      const prods = memoryStore.products
        .filter((p) => p.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      const pubBlogs = memoryStore.blogs
        .filter((b) => b.isPublished)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      const pubGallery = memoryStore.galleryItems
        .filter((g) => g.isPublished)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      const verifiedTestimonials = memoryStore.testimonials
        .filter((t) => t.isPublished && t.isVerified)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      const heroCfg = (memoryStore.settings.heroConfig || {}) as Record<string, unknown>;
      const bannersEnabled = heroCfg.bannersEnabled !== false;
      const activeBanners = bannersEnabled
        ? memoryStore.heroBanners
            .filter((b) => b.status === 'published' && b.isEnabled)
            .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        : [];
      return {
        categories: cats,
        products: prods,
        settings: memoryStore.settings,
        blogs: pubBlogs,
        gallery: pubGallery,
        galleryImages: [],
        testimonials: verifiedTestimonials,
        banners: activeBanners,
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
      allBanners,
    ] = await Promise.all([
      db
        .select()
        .from(categories)
        .where(eq(categories.isActive, true))
        .orderBy(asc(categories.type), asc(categories.sortOrder), asc(categories.name)),
      db
        .select()
        .from(products)
        .where(eq(products.isPublished, true))
        .orderBy(asc(products.sortOrder), asc(products.id)),
      db.select().from(siteSettings),
      db
        .select()
        .from(blogs)
        .where(eq(blogs.isPublished, true))
        .orderBy(desc(blogs.createdAt)),
      db
        .select()
        .from(galleryItems)
        .where(eq(galleryItems.isPublished, true))
        .orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
      db
        .select({
          id: galleryImages.id,
          title: galleryImages.title,
          description: galleryImages.description,
          category: galleryImages.category,
          imageUrl: galleryImages.imageUrl,
          altText: galleryImages.altText,
          displayOrder: galleryImages.displayOrder,
          status: galleryImages.status,
          createdAt: galleryImages.createdAt,
        })
        .from(galleryImages)
        .where(eq(galleryImages.status, 'Published'))
        .orderBy(asc(galleryImages.displayOrder), desc(galleryImages.id)),
      db
        .select()
        .from(testimonials)
        .where(eq(testimonials.isPublished, true))
        .orderBy(desc(testimonials.createdAt)),
      db
        .select()
        .from(heroBanners)
        .orderBy(asc(heroBanners.sortOrder), asc(heroBanners.id)),
    ]);

    const settings: Record<string, Record<string, unknown>> = {};
    for (const row of settingsRows) {
      settings[row.sectionKey] = row.data;
    }

    const heroCfg = (settings.heroConfig || {}) as Record<string, unknown>;
    const bannersEnabled = heroCfg.bannersEnabled !== false;
    const activeBanners = bannersEnabled
      ? allBanners.filter((b) => b.status === 'published' && b.isEnabled)
      : [];

    const verifiedTestimonials = pubTestimonials.filter((t) => t.isVerified);

    return {
      categories: cats,
      products: prods,
      settings,
      blogs: pubBlogs,
      gallery: pubGallery,
      galleryImages: pubGalleryImages,
      testimonials: verifiedTestimonials,
      banners: activeBanners,
    };
  } catch (error) {
    console.error('getPublicSiteData error:', error);
    throw new Error('Failed to load site data.', { cause: error });
  }
}

export async function getProductBySlug(slug: string, includeUnpublished = false) {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      const found = memoryStore.products.find((p) => p.slug === slug);
      if (!found) return null;
      if (!includeUnpublished && !found.isPublished) return null;
      return found;
    }
    const rows = await db
      .select()
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);
    if (rows.length === 0) return null;
    if (!includeUnpublished && !rows[0].isPublished) return null;
    return rows[0];
  } catch (error) {
    console.error('getProductBySlug error:', error);
    throw new Error('Failed to load product details.', { cause: error });
  }
}

export async function getBlogBySlug(slug: string, includeUnpublished = false) {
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
    console.error('getBlogBySlug error:', error);
    throw new Error('Failed to load article.', { cause: error });
  }
}

export async function createEnquiry(input: {
  fullName: string;
  companyName: string;
  email: string;
  whatsappNumber: string;
  country: string;
  productId?: number | null;
  productName: string;
  requiredQuantity: string;
  packagingPreference: string;
  message?: string;
  source?: string;
}) {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      const now = new Date();
      const created = {
        id: memoryStore.nextId('enquiries'),
        fullName: input.fullName,
        companyName: input.companyName,
        email: input.email,
        whatsappNumber: input.whatsappNumber,
        country: input.country,
        productId: input.productId ?? null,
        productName: input.productName,
        requiredQuantity: input.requiredQuantity,
        packagingPreference: input.packagingPreference,
        message: input.message || '',
        status: 'New',
        internalNotes: '',
        followUpDate: '',
        source: input.source || 'website',
        isRead: false,
        createdAt: now,
        updatedAt: now,
      };
      memoryStore.enquiries.unshift(created);
      return created;
    }
    const inserted = await db
      .insert(enquiries)
      .values({
        fullName: input.fullName,
        companyName: input.companyName,
        email: input.email,
        whatsappNumber: input.whatsappNumber,
        country: input.country,
        productId: input.productId ?? null,
        productName: input.productName,
        requiredQuantity: input.requiredQuantity,
        packagingPreference: input.packagingPreference,
        message: input.message || '',
        status: 'New',
        source: input.source || 'website',
        isRead: false,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('createEnquiry error:', error);
    throw new Error('Failed to save export enquiry.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    await ensureDatabaseSeeded();
    const [allProducts, allCategories, allEnquiries, recentResearch, allBlogs] =
      shouldUseMemoryStore()
        ? [
            [...memoryStore.products].sort(
              (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
            ),
            [...memoryStore.categories].sort((a, b) => a.sortOrder - b.sortOrder),
            [...memoryStore.enquiries].sort(
              (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
            ),
            [...memoryStore.researchLogs]
              .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
              .slice(0, 5),
            [...memoryStore.blogs].sort(
              (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
            ),
          ]
        : await Promise.all([
            db.select().from(products).orderBy(desc(products.updatedAt)),
            db.select().from(categories).orderBy(asc(categories.sortOrder)),
            db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
            db.select().from(researchLogs).orderBy(desc(researchLogs.createdAt)).limit(5),
            db.select().from(blogs).orderBy(desc(blogs.updatedAt)),
          ]);

    const fruitCategoriesCount = allCategories.filter((c) => c.type === 'fruit').length;
    const vegetableCategoriesCount = allCategories.filter(
      (c) => c.type === 'vegetable'
    ).length;
    const activeProductsCount = allProducts.filter((p) => p.isPublished).length;
    const newEnquiriesCount = allEnquiries.filter((e) => e.status === 'New').length;
    const unreadEnquiriesCount = allEnquiries.filter((e) => !e.isRead).length;

    const countryCounts: Record<string, number> = {};
    const statusCounts: Record<string, number> = {
      New: 0,
      Contacted: 0,
      Quoted: 0,
      Negotiation: 0,
      Converted: 0,
      Closed: 0,
    };

    for (const enq of allEnquiries) {
      countryCounts[enq.country] = (countryCounts[enq.country] || 0) + 1;
      statusCounts[enq.status] = (statusCounts[enq.status] || 0) + 1;
    }

    const countriesOfInterest = Object.entries(countryCounts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);

    const categoryDistribution = allCategories.map((cat) => ({
      name: cat.name,
      type: cat.type,
      count: allProducts.filter((p) => p.categoryId === cat.id).length,
    }));

    return {
      stats: {
        totalProducts: allProducts.length,
        activeProducts: activeProductsCount,
        fruitProducts: allProducts.filter((p) => p.type === 'fruit').length,
        vegetableProducts: allProducts.filter((p) => p.type === 'vegetable').length,
        fruitCategories: fruitCategoriesCount,
        vegetableCategories: vegetableCategoriesCount,
        totalEnquiries: allEnquiries.length,
        newEnquiries: newEnquiriesCount,
        unreadEnquiries: unreadEnquiriesCount,
        uniqueCountries: countriesOfInterest.length,
        totalBlogs: allBlogs.length,
      },
      countriesOfInterest,
      statusDistribution: statusCounts,
      categoryDistribution,
      recentlyUpdatedProducts: allProducts.slice(0, 6),
      recentEnquiries: allEnquiries.slice(0, 6),
      recentResearch,
    };
  } catch (error) {
    console.error('getAdminOverview error:', error);
    throw new Error('Failed to load dashboard overview.', { cause: error });
  }
}

export async function getAllAdminData() {
  try {
    await ensureDatabaseSeeded();
    if (shouldUseMemoryStore()) {
      return {
        categories: [...memoryStore.categories].sort(
          (a, b) =>
            a.type.localeCompare(b.type) ||
            a.sortOrder - b.sortOrder ||
            a.name.localeCompare(b.name)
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
        ),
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
      allBanners,
    ] = await Promise.all([
      db
        .select()
        .from(categories)
        .orderBy(asc(categories.type), asc(categories.sortOrder), asc(categories.name)),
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
      db.select().from(heroBanners).orderBy(asc(heroBanners.sortOrder), asc(heroBanners.id)),
    ]);

    const settings: Record<string, Record<string, unknown>> = {};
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
      banners: allBanners,
    };
  } catch (error) {
    console.error('getAllAdminData error:', error);
    throw new Error('Failed to load admin records.', { cause: error });
  }
}

export async function verifyDatabaseSchemaColumns() {
  if (shouldUseMemoryStore()) {
    return [];
  }
  try {
    const result = await db.execute(
      sql`SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' ORDER BY table_name, ordinal_position`
    );
    return result.rows;
  } catch (error) {
    console.error('Schema inspection failed:', error);
    throw new Error('Failed to verify database schema.', { cause: error });
  }
}
