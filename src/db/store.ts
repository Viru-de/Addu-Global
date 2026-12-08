import crypto from 'crypto';
import { asc, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  blogs,
  buyers,
  categories,
  contactLeads,
  enquiries,
  exportOrders,
  galleryImages,
  galleryItems,
  heroBanners,
  loginActivity,
  mediaAssets,
  newsletterSubscribers,
  products,
  researchLogs,
  siteSettings,
  testimonials,
  users,
} from './schema.ts';
import {
  ensureDatabaseSeeded,
  getAdminOverview,
  getAllAdminData,
  getBlogBySlug,
  getProductBySlug,
  getPublicSiteData,
  shouldUseMemoryStore,
} from './queries.ts';
import { checkMysqlHealth, extractDatabaseError, shouldUseMysql } from './mysql.ts';
import { memoryStore } from './memoryStore.ts';
import { DEFAULT_FRUIT_IMAGE, DEFAULT_VEGETABLE_IMAGE } from './seedData.ts';
import {
  mysqlConvertEnquiryToOrder,
  mysqlCreateBuyer,
  mysqlCreateEnquiry,
  mysqlCreateGalleryImage,
  mysqlCreateLead,
  mysqlCreateMediaAsset,
  mysqlCreateOrder,
  mysqlCreateProduct,
  mysqlCreateUser,
  mysqlDeleteBuyer,
  mysqlDeleteGalleryImage,
  mysqlDeleteLead,
  mysqlDeleteMediaAsset,
  mysqlDeleteMediaAssetByUrl,
  mysqlDeleteOrder,
  mysqlDeleteProduct,
  mysqlEnsureSeeded,
  mysqlGetAllAdminData,
  mysqlGetBlogBySlug,
  mysqlGetDashboardOverview,
  mysqlGetGalleryImageById,
  mysqlGetMediaAssetById,
  mysqlGetProductBySlug,
  mysqlGetPublicSiteData,
  mysqlGetUserByEmail,
  mysqlGetUserById,
  mysqlHasConfiguredAdmin,
  mysqlListAdminGalleryImages,
  mysqlListBuyers,
  mysqlListLeads,
  mysqlListOrders,
  mysqlListProducts,
  mysqlListPublicGalleryImages,
  mysqlRecordLoginActivity,
  mysqlReorderGalleryImages,
  mysqlReorderProducts,
  mysqlSetupInitialAdmin,
  mysqlUpdateBuyer,
  mysqlUpdateGalleryImage,
  mysqlUpdateLastLogin,
  mysqlUpdateLead,
  mysqlUpdateOrder,
  mysqlUpdateProduct,
  mysqlUpdateUser,
  mysqlUpsertSetting,
} from './mysqlQueries.ts';

function slugifyText(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

export async function checkDatabaseHealth(): Promise<{ ok: boolean; driver: 'mysql' | 'postgres' | 'memory' }> {
  if (await shouldUseMysql()) {
    return checkMysqlHealth();
  }
  if (shouldUseMemoryStore()) {
    return { ok: true, driver: 'memory' };
  }
  await db.execute(sql`SELECT 1 AS ok`);
  return { ok: true, driver: 'postgres' };
}

let postgresAuthSchemaVerified = false;

export async function ensurePostgresAuthSchemaReady(): Promise<void> {
  if (postgresAuthSchemaVerified || shouldUseMemoryStore()) return;
  try {
    const colResult = await db.execute(sql`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name IN ('users', 'login_activity', 'gallery_images')
    `);
    const rows = Array.isArray((colResult as any)?.rows)
      ? ((colResult as any).rows as Array<{ table_name: string; column_name: string }>)
      : [];

    const colsByTable = new Map<string, Set<string>>();
    for (const r of rows) {
      const t = String(r.table_name).toLowerCase();
      if (!colsByTable.has(t)) colsByTable.set(t, new Set());
      colsByTable.get(t)!.add(String(r.column_name).toLowerCase());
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
      'created_at',
      'updated_at',
    ];
    const missingUserCols = userCols
      ? requiredUserCols.filter((c) => !userCols.has(c))
      : requiredUserCols;

    const hasLoginActivity = colsByTable.has('login_activity');
    const hasGalleryImages = colsByTable.has('gallery_images');

    if (missingUserCols.length === 0 && hasLoginActivity && hasGalleryImages) {
      postgresAuthSchemaVerified = true;
      return;
    }

    try {
      if (!userCols) {
        await db.execute(sql`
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
        if (!userCols.has('display_name')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT DEFAULT ''`);
        }
        if (!userCols.has('role')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'viewer'`);
        }
        if (!userCols.has('permissions')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '[]'::jsonb`);
        }
        if (!userCols.has('password_hash')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT ''`);
        }
        if (!userCols.has('is_active')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true`);
        }
        if (!userCols.has('last_login_at')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP NULL`);
        }
        if (!userCols.has('created_at')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW()`);
        }
        if (!userCols.has('updated_at')) {
          await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW()`);
        }
      }

      if (!hasLoginActivity) {
        await db.execute(sql`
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
        await db.execute(sql`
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
      const coreUserReady =
        userCols &&
        ['id', 'uid', 'email', 'role', 'permissions', 'password_hash', 'is_active'].every((c) =>
          userCols.has(c)
        );
      if (coreUserReady && ddlDetails.code === '42501') {
        console.warn('[DB] DDL skipped due to schema privileges; core users table is ready.');
        postgresAuthSchemaVerified = true;
        return;
      }
      throw ddlErr;
    }
  } catch (err) {
    const details = extractDatabaseError(err);
    console.error('[DB] PostgreSQL auth schema verification error:', details);
    throw err;
  }
}

export async function ensureSeeded(): Promise<void> {
  if (await shouldUseMysql()) return mysqlEnsureSeeded();
  await ensurePostgresAuthSchemaReady();
  return ensureDatabaseSeeded();
}

export async function fetchPublicSiteData() {
  if (await shouldUseMysql()) return mysqlGetPublicSiteData();
  return getPublicSiteData();
}

export async function fetchProductBySlug(slug: string, includeUnpublished = false) {
  if (await shouldUseMysql()) return mysqlGetProductBySlug(slug, includeUnpublished);
  return getProductBySlug(slug, includeUnpublished);
}

export async function fetchBlogBySlug(slug: string, includeUnpublished = false) {
  if (await shouldUseMysql()) return mysqlGetBlogBySlug(slug, includeUnpublished);
  return getBlogBySlug(slug, includeUnpublished);
}

// ---------------------------------------------------------------------------
// AUTH & USERS
// ---------------------------------------------------------------------------

export async function hasConfiguredAdmin(): Promise<boolean> {
  if (await shouldUseMysql()) return mysqlHasConfiguredAdmin();
  if (shouldUseMemoryStore()) {
    return memoryStore.users.some(
      (u) => u.isActive && Boolean(u.passwordHash && u.passwordHash.trim() !== '')
    );
  }
  await ensurePostgresAuthSchemaReady();
  const rows = await db
    .select({ id: users.id, passwordHash: users.passwordHash, isActive: users.isActive })
    .from(users);
  return rows.some((u) => u.isActive && Boolean(u.passwordHash && u.passwordHash.trim() !== ''));
}

export async function setupInitialAdmin(email: string, displayName: string, passwordHash: string) {
  if (await shouldUseMysql()) return mysqlSetupInitialAdmin(email, displayName, passwordHash);

  const cleanEmail = email.trim().toLowerCase();
  if (shouldUseMemoryStore()) {
    memoryStore.ensureSeeded();
    const existingMem = memoryStore.users.find((u) => u.email.toLowerCase() === cleanEmail);
    const now = new Date();
    if (existingMem) {
      existingMem.displayName = displayName || existingMem.displayName || 'Administrator';
      existingMem.role = 'super_admin';
      existingMem.permissions = ['*'];
      existingMem.passwordHash = passwordHash;
      existingMem.isActive = true;
      existingMem.lastLoginAt = now;
      existingMem.updatedAt = now;
      return existingMem;
    }
    const created = {
      id: memoryStore.nextId('users'),
      uid: `admin-${crypto.randomUUID()}`,
      email: cleanEmail,
      displayName: displayName || 'Super Admin',
      role: 'super_admin',
      permissions: ['*'],
      passwordHash,
      isActive: true,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.users.push(created);
    return created;
  }

  await ensurePostgresAuthSchemaReady();
  const existing = await db
    .select()
    .from(users)
    .where(ilike(users.email, cleanEmail))
    .limit(1);
  if (existing.length > 0) {
    const updated = await db
      .update(users)
      .set({
        displayName: displayName || existing[0].displayName || 'Administrator',
        role: 'super_admin',
        permissions: ['*'],
        passwordHash,
        isActive: true,
        lastLoginAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, existing[0].id))
      .returning();
    return updated[0];
  }

  const inserted = await db
    .insert(users)
    .values({
      uid: `admin-${crypto.randomUUID()}`,
      email: cleanEmail,
      displayName: displayName || 'Super Admin',
      role: 'super_admin',
      permissions: ['*'],
      passwordHash,
      isActive: true,
      lastLoginAt: new Date(),
    })
    .returning();
  return inserted[0];
}

export async function findUserByEmail(email: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (await shouldUseMysql()) return mysqlGetUserByEmail(cleanEmail);
  if (shouldUseMemoryStore()) {
    return memoryStore.users.find((u) => u.email.toLowerCase() === cleanEmail) || null;
  }
  await ensurePostgresAuthSchemaReady();
  const rows = await db
    .select()
    .from(users)
    .where(ilike(users.email, cleanEmail))
    .limit(1);
  return rows[0] || null;
}

export async function findUserById(id: number) {
  if (await shouldUseMysql()) return mysqlGetUserById(id);
  if (shouldUseMemoryStore()) {
    return memoryStore.users.find((u) => u.id === id) || null;
  }
  await ensurePostgresAuthSchemaReady();
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return rows[0] || null;
}

export async function createUserRecord(input: {
  email: string;
  displayName: string;
  role: string;
  permissions: string[];
  passwordHash: string;
}) {
  if (await shouldUseMysql()) return mysqlCreateUser(input);
  const cleanEmail = input.email.trim().toLowerCase();
  if (shouldUseMemoryStore()) {
    const now = new Date();
    const created = {
      id: memoryStore.nextId('users'),
      uid: `user-${crypto.randomUUID()}`,
      email: cleanEmail,
      displayName: input.displayName,
      role: input.role,
      permissions: input.permissions,
      passwordHash: input.passwordHash,
      isActive: true,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    };
    memoryStore.users.push(created);
    return created;
  }
  await ensurePostgresAuthSchemaReady();
  const inserted = await db
    .insert(users)
    .values({
      uid: `user-${crypto.randomUUID()}`,
      email: cleanEmail,
      displayName: input.displayName,
      role: input.role,
      permissions: input.permissions,
      passwordHash: input.passwordHash,
      isActive: true,
    })
    .returning({
      id: users.id,
      uid: users.uid,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
      permissions: users.permissions,
      isActive: users.isActive,
      createdAt: users.createdAt,
    });
  return inserted[0];
}

export async function updateUserRecord(
  id: number,
  input: Partial<{
    role: string;
    isActive: boolean;
    displayName: string;
    passwordHash: string;
    permissions: string[];
  }>
) {
  if (await shouldUseMysql()) return mysqlUpdateUser(id, input);
  if (shouldUseMemoryStore()) {
    const user = memoryStore.users.find((u) => u.id === id);
    if (!user) return null;
    if (input.role !== undefined) user.role = input.role;
    if (input.isActive !== undefined) user.isActive = input.isActive;
    if (input.displayName !== undefined) user.displayName = input.displayName;
    if (input.passwordHash !== undefined) user.passwordHash = input.passwordHash;
    if (input.permissions !== undefined) user.permissions = input.permissions;
    user.updatedAt = new Date();
    return user;
  }
  await ensurePostgresAuthSchemaReady();
  const updated = await db
    .update(users)
    .set({
      ...(input.role !== undefined ? { role: input.role } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
      ...(input.passwordHash !== undefined ? { passwordHash: input.passwordHash } : {}),
      ...(input.permissions !== undefined ? { permissions: input.permissions } : {}),
      updatedAt: new Date(),
    })
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      uid: users.uid,
      email: users.email,
      displayName: users.displayName,
      role: users.role,
      permissions: users.permissions,
      isActive: users.isActive,
      createdAt: users.createdAt,
    });
  return updated[0] || null;
}

export async function touchLastLogin(userId: number) {
  if (await shouldUseMysql()) return mysqlUpdateLastLogin(userId);
  if (shouldUseMemoryStore()) {
    const u = memoryStore.users.find((x) => x.id === userId);
    if (u) {
      u.lastLoginAt = new Date();
      u.updatedAt = new Date();
    }
    return;
  }
  await db
    .update(users)
    .set({ lastLoginAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, userId));
}

export async function logLoginAttempt(input: {
  userId?: number | null;
  email: string;
  status: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  if (await shouldUseMysql()) return mysqlRecordLoginActivity(input);
  if (shouldUseMemoryStore()) {
    memoryStore.loginActivity.unshift({
      id: memoryStore.nextId('loginActivity'),
      userId: input.userId ?? null,
      email: input.email.toLowerCase(),
      status: input.status,
      ipAddress: (input.ipAddress || '').slice(0, 64),
      userAgent: (input.userAgent || '').slice(0, 255),
      createdAt: new Date(),
    });
    return;
  }
  await db.insert(loginActivity).values({
    userId: input.userId ?? null,
    email: input.email.toLowerCase(),
    status: input.status,
    ipAddress: (input.ipAddress || '').slice(0, 64),
    userAgent: (input.userAgent || '').slice(0, 255),
  });
}

// ---------------------------------------------------------------------------
// DASHBOARD & BOOTSTRAP
// ---------------------------------------------------------------------------

export async function fetchDashboardOverview() {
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
        totalLeads: 0,
      },
      recentLogins: memoryStore.loginActivity.slice(0, 10),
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
    recentLogins,
  ] = await Promise.all([
    db.select().from(products).orderBy(desc(products.updatedAt)),
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
    db.select().from(researchLogs).orderBy(desc(researchLogs.createdAt)).limit(5),
    db.select().from(blogs).orderBy(desc(blogs.updatedAt)),
    db.select().from(buyers),
    db.select().from(exportOrders),
    db.select().from(contactLeads),
    db.select().from(loginActivity).orderBy(desc(loginActivity.createdAt)).limit(10),
  ]);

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

  const totalOrderValue = allOrders.reduce((sum, o) => sum + Number(o.price || 0), 0);

  return {
    stats: {
      totalProducts: allProducts.length,
      activeProducts: allProducts.filter((p) => p.isPublished).length,
      fruitProducts: allProducts.filter((p) => p.type === 'fruit').length,
      vegetableProducts: allProducts.filter((p) => p.type === 'vegetable').length,
      fruitCategories: allCategories.filter((c) => c.type === 'fruit').length,
      vegetableCategories: allCategories.filter((c) => c.type === 'vegetable').length,
      totalEnquiries: allEnquiries.length,
      newEnquiries: allEnquiries.filter((e) => e.status === 'New').length,
      unreadEnquiries: allEnquiries.filter((e) => !e.isRead).length,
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
    categoryDistribution: allCategories.map((cat) => ({
      name: cat.name,
      type: cat.type,
      count: allProducts.filter((p) => p.categoryId === cat.id).length,
    })),
    recentlyUpdatedProducts: allProducts.slice(0, 6),
    recentEnquiries: allEnquiries.slice(0, 6),
    recentResearch,
    recentLogins,
  };
}

export async function fetchAllAdminData() {
  if (await shouldUseMysql()) return mysqlGetAllAdminData();
  if (shouldUseMemoryStore()) {
    const data = await getAllAdminData();
    return {
      ...data,
      users: data.users.map((u: any) => ({
        id: u.id,
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        role: u.role,
        permissions: Array.isArray(u.permissions) ? u.permissions : [],
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt ?? null,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      })),
      galleryImages: [],
      buyers: [],
      orders: [],
      leads: [],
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
    allLeads,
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
    db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        permissions: users.permissions,
        isActive: users.isActive,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .orderBy(asc(users.id)),
    db.select().from(blogs).orderBy(desc(blogs.createdAt)),
    db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id)),
    db.select().from(galleryImages).orderBy(asc(galleryImages.displayOrder), desc(galleryImages.id)),
    db.select().from(testimonials).orderBy(desc(testimonials.createdAt)),
    db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)),
    db.select().from(heroBanners).orderBy(asc(heroBanners.sortOrder), asc(heroBanners.id)),
    db.select().from(buyers).orderBy(desc(buyers.updatedAt), desc(buyers.id)),
    db.select().from(exportOrders).orderBy(desc(exportOrders.createdAt), desc(exportOrders.id)),
    db.select().from(contactLeads).orderBy(desc(contactLeads.createdAt), desc(contactLeads.id)),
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
    galleryImages: allGalleryImages,
    testimonials: allTestimonials,
    newsletterSubscribers: allSubscribers,
    banners: allBanners,
    buyers: allBuyers,
    orders: allOrders,
    leads: allLeads,
  };
}

// ---------------------------------------------------------------------------
// PRODUCTS CRUD & PAGINATED LISTING
// ---------------------------------------------------------------------------

export async function listProducts(params: { search?: string; type?: string; page?: number; limit?: number }) {
  if (await shouldUseMysql()) return mysqlListProducts(params);
  await ensureDatabaseSeeded();
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  const all = shouldUseMemoryStore()
    ? [...memoryStore.products].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
    : await db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id));
  const q = params.search?.trim().toLowerCase() || '';
  const filtered = all.filter((p) => {
    if (params.type && params.type !== 'all' && p.type !== params.type) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q)
    );
  });
  const start = (page - 1) * limit;
  return {
    items: filtered.slice(start, start + limit),
    total: filtered.length,
    page,
    limit,
  };
}

export async function createProductRecord(body: Record<string, any>) {
  await ensureSeeded();
  const rawSlug = body.slug ? slugifyText(String(body.slug)) : slugifyText(String(body.name));

  if (await shouldUseMysql()) {
    const existing = await mysqlListProducts({ search: rawSlug, limit: 50 });
    const hasExact = existing.items.some((p) => p.slug === rawSlug);
    const uniqueSlug = hasExact ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
    return mysqlCreateProduct(
      body,
      uniqueSlug,
      typeof body.categoryId === 'number' ? body.categoryId : null,
      String(body.categoryName || 'Fresh Produce')
    );
  }

  const existingSlug = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, rawSlug))
    .limit(1);
  const uniqueSlug =
    existingSlug.length > 0 ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;

  let categoryName = String(body.categoryName || 'Fresh Produce');
  const categoryId: number | null =
    typeof body.categoryId === 'number' ? body.categoryId : null;
  if (categoryId) {
    const catRows = await db.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
    if (catRows.length > 0) categoryName = catRows[0].name;
  }

  const cleanedGallery = Array.isArray(body.galleryImages)
    ? body.galleryImages
        .map((img: unknown) => String(img || '').trim())
        .filter((img: string) => Boolean(img) && !img.startsWith('data:image/') && !img.startsWith('blob:'))
    : [];
  const rawPrimary = String(body.primaryImage || '').trim();
  const fallbackImg =
    body.type === 'vegetable' ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE;
  const resolvedPrimary =
    rawPrimary && !rawPrimary.startsWith('data:image/') && !rawPrimary.startsWith('blob:')
      ? rawPrimary
      : cleanedGallery[0] || fallbackImg;

  const inserted = await db
    .insert(products)
    .values({
      name: String(body.name).trim(),
      slug: uniqueSlug,
      type: body.type === 'vegetable' ? 'vegetable' : 'fruit',
      categoryId,
      categoryName,
      shortDescription: String(body.shortDescription || body.name).trim(),
      description: String(body.description || body.shortDescription || body.name).trim(),
      originCountry: String(body.originCountry || 'India').trim(),
      originRegion: String(body.originRegion || 'India').trim(),
      varieties: Array.isArray(body.varieties) ? body.varieties : [],
      packagingOptions: Array.isArray(body.packagingOptions) ? body.packagingOptions : [],
      exportDestinations: Array.isArray(body.exportDestinations) ? body.exportDestinations : ['Dubai, UAE'],
      specifications:
        body.specifications && typeof body.specifications === 'object' ? body.specifications : {},
      availabilityStatus: String(body.availabilityStatus || 'In Season'),
      availableQuantity: String(body.availableQuantity || '20 MT / Week'),
      unitOfMeasurement: String(body.unitOfMeasurement || 'MT'),
      status: String(body.status || (body.isPublished !== false ? 'Active' : 'Draft')),
      showPrice: Boolean(body.showPrice),
      priceText: String(body.priceText || ''),
      primaryImage: resolvedPrimary,
      galleryImages: cleanedGallery.length > 0 ? cleanedGallery : [resolvedPrimary],
      imageAlt: String(body.imageAlt || `${body.name} export from India`),
      isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : true,
      isFeatured: Boolean(body.isFeatured),
      sortOrder: Number(body.sortOrder) || 0,
      seoTitle: String(body.seoTitle || `${body.name} Exporter from India | Addu Global`),
      seoDescription: String(body.seoDescription || body.shortDescription || ''),
      seoKeywords: String(body.seoKeywords || ''),
      canonicalUrl: String(body.canonicalUrl || `/products/${uniqueSlug}`),
    })
    .returning();

  return inserted[0];
}

export async function updateProductRecord(id: number, body: Record<string, any>) {
  if (await shouldUseMysql()) return mysqlUpdateProduct(id, body);

  let categoryName = body.categoryName;
  const categoryId =
    body.categoryId !== undefined && body.categoryId !== null ? Number(body.categoryId) : undefined;
  if (categoryId) {
    const catRows = await db.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
    if (catRows.length > 0) categoryName = catRows[0].name;
  }

  const updated = await db
    .update(products)
    .set({
      ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
      ...(body.slug !== undefined ? { slug: slugifyText(String(body.slug)) } : {}),
      ...(body.type !== undefined ? { type: body.type === 'vegetable' ? 'vegetable' : 'fruit' } : {}),
      ...(categoryId !== undefined ? { categoryId } : {}),
      ...(categoryName !== undefined ? { categoryName: String(categoryName) } : {}),
      ...(body.shortDescription !== undefined ? { shortDescription: String(body.shortDescription) } : {}),
      ...(body.description !== undefined ? { description: String(body.description) } : {}),
      ...(body.originCountry !== undefined ? { originCountry: String(body.originCountry) } : {}),
      ...(body.originRegion !== undefined ? { originRegion: String(body.originRegion) } : {}),
      ...(Array.isArray(body.varieties) ? { varieties: body.varieties } : {}),
      ...(Array.isArray(body.packagingOptions) ? { packagingOptions: body.packagingOptions } : {}),
      ...(Array.isArray(body.exportDestinations) ? { exportDestinations: body.exportDestinations } : {}),
      ...(body.specifications && typeof body.specifications === 'object'
        ? { specifications: body.specifications }
        : {}),
      ...(body.availabilityStatus !== undefined ? { availabilityStatus: String(body.availabilityStatus) } : {}),
      ...(body.availableQuantity !== undefined ? { availableQuantity: String(body.availableQuantity) } : {}),
      ...(body.unitOfMeasurement !== undefined ? { unitOfMeasurement: String(body.unitOfMeasurement) } : {}),
      ...(body.status !== undefined ? { status: String(body.status) } : {}),
      ...(body.showPrice !== undefined ? { showPrice: Boolean(body.showPrice) } : {}),
      ...(body.priceText !== undefined ? { priceText: String(body.priceText) } : {}),
      ...(body.primaryImage !== undefined ? { primaryImage: String(body.primaryImage) } : {}),
      ...(Array.isArray(body.galleryImages) ? { galleryImages: body.galleryImages } : {}),
      ...(body.imageAlt !== undefined ? { imageAlt: String(body.imageAlt) } : {}),
      ...(body.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
      ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
      ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      ...(body.seoTitle !== undefined ? { seoTitle: String(body.seoTitle) } : {}),
      ...(body.seoDescription !== undefined ? { seoDescription: String(body.seoDescription) } : {}),
      ...(body.seoKeywords !== undefined ? { seoKeywords: String(body.seoKeywords) } : {}),
      ...(body.canonicalUrl !== undefined ? { canonicalUrl: String(body.canonicalUrl) } : {}),
      updatedAt: new Date(),
    })
    .where(eq(products.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteProductRecord(id: number) {
  if (await shouldUseMysql()) return mysqlDeleteProduct(id);
  await db.delete(products).where(eq(products.id, id));
}

export async function reorderProductRecords(items: Array<{ id: number; sortOrder: number }>) {
  if (await shouldUseMysql()) return mysqlReorderProducts(items);
  if (shouldUseMemoryStore()) {
    for (const item of items) {
      const p = memoryStore.products.find((pr) => pr.id === item.id);
      if (p) p.sortOrder = item.sortOrder;
    }
    return;
  }
  for (const item of items) {
    await db
      .update(products)
      .set({ sortOrder: item.sortOrder, updatedAt: new Date() })
      .where(eq(products.id, item.id));
  }
}

// ---------------------------------------------------------------------------
// BUYERS / IMPORTERS CRUD
// ---------------------------------------------------------------------------

export async function listBuyers(params: { search?: string; status?: string; country?: string; page?: number; limit?: number }) {
  if (await shouldUseMysql()) return mysqlListBuyers(params);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  if (shouldUseMemoryStore()) return { items: [], total: 0, page, limit };
  const all = await db.select().from(buyers).orderBy(desc(buyers.updatedAt), desc(buyers.id));
  const q = params.search?.trim().toLowerCase() || '';
  const filtered = all.filter((b) => {
    if (params.status && params.status !== 'all' && b.status !== params.status) return false;
    if (params.country && params.country !== 'all' && b.country !== params.country) return false;
    if (!q) return true;
    return (
      b.companyName.toLowerCase().includes(q) ||
      b.contactPerson.toLowerCase().includes(q) ||
      b.email.toLowerCase().includes(q) ||
      b.country.toLowerCase().includes(q)
    );
  });
  const start = (page - 1) * limit;
  return { items: filtered.slice(start, start + limit), total: filtered.length, page, limit };
}

export async function createBuyerRecord(b: Record<string, any>) {
  if (await shouldUseMysql()) return mysqlCreateBuyer(b);
  const inserted = await db
    .insert(buyers)
    .values({
      companyName: String(b.companyName).trim(),
      contactPerson: String(b.contactPerson).trim(),
      country: String(b.country).trim(),
      city: String(b.city || '').trim(),
      email: String(b.email).trim().toLowerCase(),
      whatsappNumber: String(b.whatsappNumber || '').trim(),
      website: String(b.website || '').trim(),
      businessType: String(b.businessType || 'Importer & Wholesaler').trim(),
      interestedProducts: Array.isArray(b.interestedProducts) ? b.interestedProducts : [],
      status: String(b.status || 'Active'),
      notes: String(b.notes || ''),
      followUpHistory: Array.isArray(b.followUpHistory) ? b.followUpHistory : [],
    })
    .returning();
  return inserted[0];
}

export async function updateBuyerRecord(id: number, b: Record<string, any>) {
  if (await shouldUseMysql()) return mysqlUpdateBuyer(id, b);
  const updated = await db
    .update(buyers)
    .set({
      ...(b.companyName !== undefined ? { companyName: String(b.companyName).trim() } : {}),
      ...(b.contactPerson !== undefined ? { contactPerson: String(b.contactPerson).trim() } : {}),
      ...(b.country !== undefined ? { country: String(b.country).trim() } : {}),
      ...(b.city !== undefined ? { city: String(b.city).trim() } : {}),
      ...(b.email !== undefined ? { email: String(b.email).trim().toLowerCase() } : {}),
      ...(b.whatsappNumber !== undefined ? { whatsappNumber: String(b.whatsappNumber).trim() } : {}),
      ...(b.website !== undefined ? { website: String(b.website).trim() } : {}),
      ...(b.businessType !== undefined ? { businessType: String(b.businessType).trim() } : {}),
      ...(Array.isArray(b.interestedProducts) ? { interestedProducts: b.interestedProducts } : {}),
      ...(b.status !== undefined ? { status: String(b.status) } : {}),
      ...(b.notes !== undefined ? { notes: String(b.notes) } : {}),
      ...(Array.isArray(b.followUpHistory) ? { followUpHistory: b.followUpHistory } : {}),
      updatedAt: new Date(),
    })
    .where(eq(buyers.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteBuyerRecord(id: number) {
  if (await shouldUseMysql()) return mysqlDeleteBuyer(id);
  await db.delete(buyers).where(eq(buyers.id, id));
}

// ---------------------------------------------------------------------------
// ENQUIRIES + TRANSACTIONAL CONVERSION TO EXPORT ORDER
// ---------------------------------------------------------------------------

export async function createEnquiryRecord(input: {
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
  if (await shouldUseMysql()) return mysqlCreateEnquiry(input);
  await ensureDatabaseSeeded();
  const ref = `ENQ-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
  const inserted = await db
    .insert(enquiries)
    .values({
      enquiryReference: ref,
      fullName: input.fullName,
      companyName: input.companyName,
      email: input.email,
      whatsappNumber: input.whatsappNumber,
      country: input.country,
      productId: input.productId ?? null,
      productName: input.productName,
      requiredQuantity: input.requiredQuantity,
      targetPrice: input.targetPrice || '',
      packagingPreference: input.packagingPreference,
      message: input.message || '',
      status: 'New',
      source: input.source || 'website',
      isRead: false,
    })
    .returning();
  return inserted[0];
}

export async function convertEnquiryToExportOrder(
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
  if (await shouldUseMysql()) return mysqlConvertEnquiryToOrder(enquiryId, input);

  return db.transaction(async (tx) => {
    const enqRows = await tx
      .select()
      .from(enquiries)
      .where(eq(enquiries.id, enquiryId))
      .limit(1);
    if (enqRows.length === 0) {
      throw new Error('Enquiry not found.');
    }
    const enq = enqRows[0];

    const existingBuyers = await tx
      .select()
      .from(buyers)
      .where(or(ilike(buyers.email, enq.email)))
      .limit(1);

    let buyerId: number;
    if (existingBuyers.length > 0) {
      buyerId = existingBuyers[0].id;
    } else {
      const insertedBuyer = await tx
        .insert(buyers)
        .values({
          companyName: enq.companyName,
          contactPerson: enq.fullName,
          country: enq.country,
          city: '',
          email: enq.email.toLowerCase(),
          whatsappNumber: enq.whatsappNumber,
          businessType: 'Importer & Wholesaler',
          interestedProducts: [enq.productName],
          status: 'Active',
          notes: `Created automatically from enquiry ${enq.enquiryReference || `ENQ-${enq.id}`}`,
          followUpHistory: [
            {
              date: new Date().toISOString().slice(0, 10),
              note: `Converted from enquiry ${enq.enquiryReference || `ENQ-${enq.id}`}`,
            },
          ],
        })
        .returning();
      buyerId = insertedBuyer[0].id;
    }

    const orderRef = `ORD-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;
    const qty = input.quantity?.trim() || enq.requiredQuantity;

    const insertedOrder = await tx
      .insert(exportOrders)
      .values({
        orderReference: orderRef,
        buyerId,
        enquiryId,
        buyerName: enq.fullName,
        companyName: enq.companyName,
        products: [{ name: enq.productName, quantity: qty, unitPrice: Number(input.price) || 0 }],
        quantity: qty,
        price: Math.round(Number(input.price) || 0),
        currency: input.currency || 'USD',
        shippingDetails: input.shippingDetails || {
          mode: 'Air / Sea Reefer',
          portOfDischarge: enq.country,
        },
        paymentStatus: input.paymentStatus || 'Pending',
        orderStatus: input.orderStatus || 'Confirmed',
        notes: input.notes || `Converted from enquiry ${enq.enquiryReference || `ENQ-${enq.id}`}`,
      })
      .returning();

    await tx
      .update(enquiries)
      .set({ status: 'Converted', isRead: true, updatedAt: new Date() })
      .where(eq(enquiries.id, enquiryId));

    return insertedOrder[0];
  });
}

// ---------------------------------------------------------------------------
// EXPORT ORDERS CRUD
// ---------------------------------------------------------------------------

export async function listOrders(params: { search?: string; orderStatus?: string; paymentStatus?: string; page?: number; limit?: number }) {
  if (await shouldUseMysql()) return mysqlListOrders(params);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  if (shouldUseMemoryStore()) return { items: [], total: 0, page, limit };
  const all = await db.select().from(exportOrders).orderBy(desc(exportOrders.createdAt), desc(exportOrders.id));
  const q = params.search?.trim().toLowerCase() || '';
  const filtered = all.filter((o) => {
    if (params.orderStatus && params.orderStatus !== 'all' && o.orderStatus !== params.orderStatus) return false;
    if (params.paymentStatus && params.paymentStatus !== 'all' && o.paymentStatus !== params.paymentStatus) return false;
    if (!q) return true;
    return (
      o.orderReference.toLowerCase().includes(q) ||
      o.buyerName.toLowerCase().includes(q) ||
      o.companyName.toLowerCase().includes(q)
    );
  });
  const start = (page - 1) * limit;
  return { items: filtered.slice(start, start + limit), total: filtered.length, page, limit };
}

export async function createOrderRecord(o: Record<string, any>) {
  if (await shouldUseMysql()) return mysqlCreateOrder(o);
  const ref = String(
    o.orderReference || `ORD-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`
  );
  const inserted = await db
    .insert(exportOrders)
    .values({
      orderReference: ref,
      buyerId: o.buyerId ? Number(o.buyerId) : null,
      enquiryId: o.enquiryId ? Number(o.enquiryId) : null,
      buyerName: String(o.buyerName).trim(),
      companyName: String(o.companyName).trim(),
      products: Array.isArray(o.products) ? o.products : [],
      quantity: String(o.quantity).trim(),
      price: Math.round(Number(o.price) || 0),
      currency: String(o.currency || 'USD').trim(),
      shippingDetails:
        o.shippingDetails && typeof o.shippingDetails === 'object' ? o.shippingDetails : {},
      paymentStatus: String(o.paymentStatus || 'Pending'),
      orderStatus: String(o.orderStatus || 'Confirmed'),
      notes: String(o.notes || ''),
    })
    .returning();
  return inserted[0];
}

export async function updateOrderRecord(id: number, o: Record<string, any>) {
  if (await shouldUseMysql()) return mysqlUpdateOrder(id, o);
  const updated = await db
    .update(exportOrders)
    .set({
      ...(o.buyerId !== undefined ? { buyerId: o.buyerId ? Number(o.buyerId) : null } : {}),
      ...(o.buyerName !== undefined ? { buyerName: String(o.buyerName).trim() } : {}),
      ...(o.companyName !== undefined ? { companyName: String(o.companyName).trim() } : {}),
      ...(Array.isArray(o.products) ? { products: o.products } : {}),
      ...(o.quantity !== undefined ? { quantity: String(o.quantity).trim() } : {}),
      ...(o.price !== undefined ? { price: Math.round(Number(o.price) || 0) } : {}),
      ...(o.currency !== undefined ? { currency: String(o.currency).trim() } : {}),
      ...(o.shippingDetails && typeof o.shippingDetails === 'object'
        ? { shippingDetails: o.shippingDetails }
        : {}),
      ...(o.paymentStatus !== undefined ? { paymentStatus: String(o.paymentStatus) } : {}),
      ...(o.orderStatus !== undefined ? { orderStatus: String(o.orderStatus) } : {}),
      ...(o.notes !== undefined ? { notes: String(o.notes) } : {}),
      updatedAt: new Date(),
    })
    .where(eq(exportOrders.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteOrderRecord(id: number) {
  if (await shouldUseMysql()) return mysqlDeleteOrder(id);
  await db.delete(exportOrders).where(eq(exportOrders.id, id));
}

// ---------------------------------------------------------------------------
// CONTACT LEADS CRUD
// ---------------------------------------------------------------------------

export async function listLeads(params: { search?: string; followUpStatus?: string; page?: number; limit?: number }) {
  if (await shouldUseMysql()) return mysqlListLeads(params);
  const limit = Math.min(100, Math.max(1, params.limit || 50));
  const page = Math.max(1, params.page || 1);
  if (shouldUseMemoryStore()) return { items: [], total: 0, page, limit };
  const all = await db.select().from(contactLeads).orderBy(desc(contactLeads.createdAt), desc(contactLeads.id));
  const q = params.search?.trim().toLowerCase() || '';
  const filtered = all.filter((l) => {
    if (params.followUpStatus && params.followUpStatus !== 'all' && l.followUpStatus !== params.followUpStatus) {
      return false;
    }
    if (!q) return true;
    return (
      l.name.toLowerCase().includes(q) ||
      (l.company || '').toLowerCase().includes(q) ||
      l.email.toLowerCase().includes(q) ||
      (l.country || '').toLowerCase().includes(q)
    );
  });
  const start = (page - 1) * limit;
  return { items: filtered.slice(start, start + limit), total: filtered.length, page, limit };
}

export async function createLeadRecord(l: Record<string, any>) {
  if (await shouldUseMysql()) return mysqlCreateLead(l);
  const inserted = await db
    .insert(contactLeads)
    .values({
      name: String(l.name).trim(),
      company: String(l.company || '').trim(),
      email: String(l.email).trim().toLowerCase(),
      phone: String(l.phone || '').trim(),
      country: String(l.country || '').trim(),
      message: String(l.message || '').trim(),
      leadSource: String(l.leadSource || 'website_contact'),
      followUpStatus: String(l.followUpStatus || 'New'),
      internalNotes: String(l.internalNotes || ''),
    })
    .returning();
  return inserted[0];
}

export async function updateLeadRecord(id: number, l: Record<string, any>) {
  if (await shouldUseMysql()) return mysqlUpdateLead(id, l);
  const updated = await db
    .update(contactLeads)
    .set({
      ...(l.followUpStatus !== undefined ? { followUpStatus: String(l.followUpStatus) } : {}),
      ...(l.internalNotes !== undefined ? { internalNotes: String(l.internalNotes) } : {}),
      updatedAt: new Date(),
    })
    .where(eq(contactLeads.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteLeadRecord(id: number) {
  if (await shouldUseMysql()) return mysqlDeleteLead(id);
  await db.delete(contactLeads).where(eq(contactLeads.id, id));
}

// ---------------------------------------------------------------------------
// SETTINGS UPSERT
// ---------------------------------------------------------------------------

export async function upsertSettingRecord(sectionKey: string, payload: Record<string, unknown>) {
  if (await shouldUseMysql()) return mysqlUpsertSetting(sectionKey, payload);
  const updated = await db
    .insert(siteSettings)
    .values({ sectionKey, data: payload, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteSettings.sectionKey,
      set: { data: payload, updatedAt: new Date() },
    })
    .returning();
  return updated[0];
}

// ---------------------------------------------------------------------------
// GALLERY IMAGES (PERMANENT UPLOAD STORAGE + METADATA)
// ---------------------------------------------------------------------------

export async function listPublicGalleryImages(category?: string) {
  if (await shouldUseMysql()) return mysqlListPublicGalleryImages(category);
  if (shouldUseMemoryStore()) return [];
  const rows = await db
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
    .orderBy(asc(galleryImages.displayOrder), desc(galleryImages.id));
  if (category && category !== 'All') {
    return rows.filter((r) => r.category === category);
  }
  return rows;
}

export async function listAdminGalleryImages(params: {
  search?: string;
  category?: string;
  status?: string;
}) {
  if (await shouldUseMysql()) return mysqlListAdminGalleryImages(params);
  if (shouldUseMemoryStore()) return [];
  const all = await db
    .select()
    .from(galleryImages)
    .orderBy(asc(galleryImages.displayOrder), desc(galleryImages.id));
  const q = params.search?.trim().toLowerCase() || '';
  return all.filter((img) => {
    if (params.category && params.category !== 'All' && params.category !== 'all' && img.category !== params.category) {
      return false;
    }
    if (params.status && params.status !== 'All' && params.status !== 'all' && img.status !== params.status) {
      return false;
    }
    if (!q) return true;
    return (
      img.title.toLowerCase().includes(q) ||
      img.description.toLowerCase().includes(q) ||
      img.category.toLowerCase().includes(q) ||
      img.altText.toLowerCase().includes(q)
    );
  });
}

export async function getGalleryImageById(id: number) {
  if (await shouldUseMysql()) return mysqlGetGalleryImageById(id);
  const rows = await db.select().from(galleryImages).where(eq(galleryImages.id, id)).limit(1);
  return rows[0] || null;
}

export async function createGalleryImageRecord(input: {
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
  if (await shouldUseMysql()) return mysqlCreateGalleryImage(input);
  const inserted = await db
    .insert(galleryImages)
    .values({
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
      uploadedBy: input.uploadedBy,
    })
    .returning();
  return inserted[0];
}

export async function updateGalleryImageRecord(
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
  if (await shouldUseMysql()) return mysqlUpdateGalleryImage(id, input);
  const updated = await db
    .update(galleryImages)
    .set({
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.category !== undefined ? { category: input.category } : {}),
      ...(input.altText !== undefined ? { altText: input.altText } : {}),
      ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      updatedAt: new Date(),
    })
    .where(eq(galleryImages.id, id))
    .returning();
  return updated[0] || null;
}

export async function deleteGalleryImageRecord(id: number) {
  if (await shouldUseMysql()) return mysqlDeleteGalleryImage(id);
  await db.delete(galleryImages).where(eq(galleryImages.id, id));
}

export async function reorderGalleryImages(items: Array<{ id: number; displayOrder: number }>) {
  if (await shouldUseMysql()) return mysqlReorderGalleryImages(items);
  for (const item of items) {
    await db
      .update(galleryImages)
      .set({ displayOrder: item.displayOrder, updatedAt: new Date() })
      .where(eq(galleryImages.id, item.id));
  }
}

// ---------------------------------------------------------------------------
// MEDIA ASSETS (DB-AGNOSTIC PRODUCT & SITE MEDIA TRACKING)
// ---------------------------------------------------------------------------

export async function createMediaAssetRecord(input: {
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
}) {
  if (await shouldUseMysql()) return mysqlCreateMediaAsset(input);
  if (shouldUseMemoryStore()) {
    const item = {
      id: memoryStore.nextId('mediaAssets'),
      filename: input.filename,
      url: input.url,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      altText: input.altText,
      createdAt: new Date(),
    };
    memoryStore.mediaAssets.push(item);
    return item;
  }
  const inserted = await db
    .insert(mediaAssets)
    .values({
      filename: input.filename,
      url: input.url,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      altText: input.altText,
    })
    .returning();
  return inserted[0];
}

export async function getMediaAssetByIdRecord(id: number) {
  if (await shouldUseMysql()) return mysqlGetMediaAssetById(id);
  if (shouldUseMemoryStore()) {
    return memoryStore.mediaAssets.find((m) => m.id === id) || null;
  }
  const rows = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
  return rows[0] || null;
}

export async function deleteMediaAssetRecord(id: number) {
  if (await shouldUseMysql()) return mysqlDeleteMediaAsset(id);
  if (shouldUseMemoryStore()) {
    memoryStore.mediaAssets = memoryStore.mediaAssets.filter((m) => m.id !== id);
    return;
  }
  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
}

export async function deleteMediaAssetByUrlRecord(url: string) {
  if (await shouldUseMysql()) return mysqlDeleteMediaAssetByUrl(url);
  if (shouldUseMemoryStore()) {
    memoryStore.mediaAssets = memoryStore.mediaAssets.filter((m) => m.url !== url);
    return;
  }
  await db.delete(mediaAssets).where(eq(mediaAssets.url, url));
}
