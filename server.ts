import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import { extractDatabaseError } from './src/db/mysql.ts';
import {
  blogs,
  categories,
  enquiries,
  heroBanners,
  mediaAssets,
  newsletterSubscribers,
  products,
  researchLogs,
  testimonials,
} from './src/db/schema.ts';
import {
  checkDatabaseHealth,
  convertEnquiryToExportOrder,
  createBuyerRecord,
  createEnquiryRecord,
  createGalleryImageRecord,
  createLeadRecord,
  createMediaAssetRecord,
  createOrderRecord,
  createProductRecord,
  createUserRecord,
  deleteBuyerRecord,
  deleteGalleryImageRecord,
  deleteLeadRecord,
  deleteMediaAssetByUrlRecord,
  deleteMediaAssetRecord,
  deleteOrderRecord,
  deleteProductRecord,
  ensureSeeded,
  fetchAllAdminData,
  fetchBlogBySlug,
  fetchDashboardOverview,
  fetchProductBySlug,
  fetchPublicSiteData,
  findUserByEmail,
  getGalleryImageById,
  getMediaAssetByIdRecord,
  hasConfiguredAdmin,
  listAdminGalleryImages,
  listBuyers,
  listLeads,
  listOrders,
  listProducts,
  listPublicGalleryImages,
  logLoginAttempt,
  reorderGalleryImages,
  reorderProductRecords,
  setupInitialAdmin,
  touchLastLogin,
  updateBuyerRecord,
  updateGalleryImageRecord,
  updateLeadRecord,
  updateOrderRecord,
  updateProductRecord,
  updateUserRecord,
  upsertSettingRecord,
} from './src/db/store.ts';
import { DEFAULT_FRUIT_IMAGE, DEFAULT_VEGETABLE_IMAGE } from './src/db/seedData.ts';
import { createAuthToken, hashPassword, verifyPassword } from './src/lib/auth.ts';
import { buildCsvDocument, parseCsvText } from './src/lib/csv.ts';
import { runExportMarketResearch } from './src/lib/gemini.ts';
import { COMPANY_CONFIG, resolveCompanyEmail } from './src/config/company.ts';
import {
  sendContactLeadNotification,
  sendEnquiryNotification,
} from './src/lib/mailer.ts';
import { requireAuth, requireRole } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import { createRateLimiter } from './src/middleware/rateLimit.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function resolveGalleryUploadDir(): string {
  const envDir = (process.env.GALLERY_UPLOAD_DIR || '').trim();
  if (envDir) {
    const target = path.isAbsolute(envDir) ? envDir : path.resolve(__dirname, envDir);
    try {
      fs.mkdirSync(target, { recursive: true });
      return target;
    } catch {
      const fallback = path.resolve(__dirname, 'public_html', 'uploads', 'gallery');
      fs.mkdirSync(fallback, { recursive: true });
      return fallback;
    }
  }
  const hostingerRoot = '/public_html/uploads/gallery';
  try {
    if (fs.existsSync('/public_html')) {
      fs.mkdirSync(hostingerRoot, { recursive: true });
      return hostingerRoot;
    }
  } catch {
    // Fallback to project-local public_html/uploads/gallery
  }
  const localDir = path.resolve(__dirname, 'public_html', 'uploads', 'gallery');
  fs.mkdirSync(localDir, { recursive: true });
  return localDir;
}

const GALLERY_UPLOAD_DIR = resolveGalleryUploadDir();

function resolveProductUploadDir(): string {
  const envDir = (process.env.PRODUCT_UPLOAD_DIR || '').trim();
  if (envDir) {
    const target = path.isAbsolute(envDir) ? envDir : path.resolve(__dirname, envDir);
    try {
      fs.mkdirSync(target, { recursive: true });
      return target;
    } catch {
      const fallback = path.resolve(__dirname, 'public_html', 'uploads', 'products');
      fs.mkdirSync(fallback, { recursive: true });
      return fallback;
    }
  }
  const hostingerRoot = '/public_html/uploads/products';
  try {
    if (fs.existsSync('/public_html')) {
      fs.mkdirSync(hostingerRoot, { recursive: true });
      return hostingerRoot;
    }
  } catch {
    // Fallback to project-local public_html/uploads/products
  }
  const localDir = path.resolve(__dirname, 'public_html', 'uploads', 'products');
  fs.mkdirSync(localDir, { recursive: true });
  return localDir;
}

const PRODUCT_UPLOAD_DIR = resolveProductUploadDir();

const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_IMAGE_MIME_TYPES[file.mimetype] || '.jpg';
    const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images up to 5 MB are allowed.'));
    }
  },
});

const galleryStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(GALLERY_UPLOAD_DIR)) {
      fs.mkdirSync(GALLERY_UPLOAD_DIR, { recursive: true });
    }
    cb(null, GALLERY_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname || '').toLowerCase();
    const mappedExt =
      ALLOWED_IMAGE_EXTENSIONS.has(rawExt) && rawExt !== '.jpeg'
        ? rawExt
        : ALLOWED_IMAGE_MIME_TYPES[file.mimetype] || '.jpg';
    const safeName = `${Date.now()}-${crypto.randomUUID()}${mappedExt}`;
    cb(null, safeName);
  },
});

const galleryUpload = multer({
  storage: galleryStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 20,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mimeOk = Boolean(ALLOWED_IMAGE_MIME_TYPES[file.mimetype]);
    const extOk = ALLOWED_IMAGE_EXTENSIONS.has(ext);
    if (mimeOk && extOk) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, PNG, and WEBP image files up to 10 MB are allowed.'));
    }
  },
});

const productStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(PRODUCT_UPLOAD_DIR)) {
      fs.mkdirSync(PRODUCT_UPLOAD_DIR, { recursive: true });
    }
    cb(null, PRODUCT_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const rawExt = path.extname(file.originalname || '').toLowerCase();
    const mappedExt =
      ALLOWED_IMAGE_EXTENSIONS.has(rawExt) && rawExt !== '.jpeg'
        ? rawExt
        : ALLOWED_IMAGE_MIME_TYPES[file.mimetype] || '.jpg';
    const safeName = `${Date.now()}-${crypto.randomUUID()}${mappedExt}`;
    cb(null, safeName);
  },
});

const productUpload = multer({
  storage: productStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 15,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mimeOk = Boolean(ALLOWED_IMAGE_MIME_TYPES[file.mimetype]);
    const extOk = ALLOWED_IMAGE_EXTENSIONS.has(ext);
    if (mimeOk && extOk) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, JPEG, PNG, and WEBP image files up to 10 MB are allowed.'));
    }
  },
});

function verifyImageMagicBytes(filePath: string): string | null {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    if (bytesRead < 4) return null;

    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return 'image/jpeg';
    }
    if (
      bytesRead >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    ) {
      return 'image/png';
    }
    if (
      bytesRead >= 12 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP'
    ) {
      return 'image/webp';
    }
    return null;
  } catch {
    return null;
  }
}

function safeUnlinkGalleryFile(fileName: string): { removed: boolean; missing: boolean } {
  const safeBase = path.basename(String(fileName || ''));
  if (!safeBase || safeBase === '.' || safeBase === '..') {
    return { removed: false, missing: true };
  }
  const resolved = path.resolve(GALLERY_UPLOAD_DIR, safeBase);
  if (!resolved.startsWith(GALLERY_UPLOAD_DIR + path.sep)) {
    throw new Error('Blocked unsafe file deletion path outside gallery directory.');
  }
  try {
    fs.unlinkSync(resolved);
    return { removed: true, missing: false };
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      return { removed: false, missing: true };
    }
    throw err;
  }
}

function safeUnlinkProductFile(fileUrlOrName: string): { removed: boolean; missing: boolean } {
  const raw = String(fileUrlOrName || '').trim();
  if (!raw) return { removed: false, missing: true };

  let targetDir: string | null = null;
  if (raw.startsWith('/uploads/products/')) {
    targetDir = PRODUCT_UPLOAD_DIR;
  } else if (raw.startsWith('/uploads/') && !raw.startsWith('/uploads/gallery/')) {
    targetDir = UPLOADS_DIR;
  } else {
    return { removed: false, missing: true };
  }

  const safeBase = path.basename(raw);
  if (!safeBase || safeBase === '.' || safeBase === '..') {
    return { removed: false, missing: true };
  }
  const resolved = path.resolve(targetDir, safeBase);
  if (!resolved.startsWith(targetDir + path.sep)) {
    throw new Error('Blocked unsafe file deletion path outside product uploads directory.');
  }
  try {
    fs.unlinkSync(resolved);
    return { removed: true, missing: false };
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      return { removed: false, missing: true };
    }
    throw err;
  }
}

function isDisallowedImageString(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim().toLowerCase();
  return trimmed.startsWith('data:image/') || trimmed.startsWith('blob:');
}

function containsDisallowedImageData(body: Record<string, any>): boolean {
  if (isDisallowedImageString(body?.primaryImage)) return true;
  if (Array.isArray(body?.galleryImages)) {
    return body.galleryImages.some((item: unknown) => isDisallowedImageString(item));
  }
  return false;
}

function normalizeProductImagesPayload(body: Record<string, any>, isCreate = false): Record<string, any> {
  const next = { ...body };
  const fallback =
    next.type === 'vegetable' ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE;

  let normalizedGallery: string[] | undefined;
  if (Array.isArray(next.galleryImages)) {
    const seen = new Set<string>();
    normalizedGallery = [];
    for (const entry of next.galleryImages) {
      const s = String(entry || '').trim();
      if (!s || s.startsWith('botanical:') || seen.has(s)) continue;
      seen.add(s);
      normalizedGallery.push(s);
    }
    next.galleryImages = normalizedGallery;
  }

  if (next.primaryImage !== undefined || isCreate) {
    const rawPrimary = String(next.primaryImage || '').trim();
    if (!rawPrimary || rawPrimary.startsWith('botanical:')) {
      next.primaryImage =
        (normalizedGallery && normalizedGallery[0]) || fallback;
    } else {
      next.primaryImage = rawPrimary;
    }
    if (normalizedGallery && normalizedGallery.length === 0) {
      next.galleryImages = [next.primaryImage];
    }
  }
  return next;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Serve persistent uploaded gallery and product images first, then general uploads
  app.use(
    '/uploads/gallery',
    express.static(GALLERY_UPLOAD_DIR, {
      maxAge: '7d',
      fallthrough: false,
    })
  );

  app.use(
    '/uploads/products',
    express.static(PRODUCT_UPLOAD_DIR, {
      maxAge: '7d',
      fallthrough: false,
    })
  );

  // Serve persistent uploaded produce images
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '7d',
      fallthrough: false,
    })
  );

  // Rate Limiters
  const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 40,
    keyPrefix: 'auth',
    message: 'Too many authentication attempts. Please wait a few minutes and try again.',
  });
  const publicLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 60,
    keyPrefix: 'public',
  });
  const adminLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: 180,
    keyPrefix: 'admin',
  });

  // Live Health Check (runs SELECT 1 against active DB pool)
  app.get('/api/health', async (_req, res) => {
    try {
      const dbStatus = await checkDatabaseHealth();
      res.json({
        ok: true,
        service: 'addu-global',
        database: 'connected',
        driver: dbStatus.driver,
      });
    } catch {
      res.status(503).json({
        ok: false,
        service: 'addu-global',
        database: 'disconnected',
      });
    }
  });

  // ---------------------------------------------------------------------------
  // AUTHENTICATION ROUTES (DB-backed scrypt + HMAC Bearer Tokens)
  // ---------------------------------------------------------------------------

  app.get('/api/auth/status', authLimiter, async (_req, res) => {
    try {
      const dbStatus = await checkDatabaseHealth();
      const configured = await hasConfiguredAdmin();
      res.json({
        needsSetup: !configured,
        driver: dbStatus.driver,
      });
    } catch (error: any) {
      const details = extractDatabaseError(error);
      console.error('[Auth] /api/auth/status database error:', details);
      res.status(500).json({ error: 'Unable to verify authentication status.' });
    }
  });

  app.post('/api/auth/setup', authLimiter, async (req, res) => {
    try {
      const alreadyConfigured = await hasConfiguredAdmin();
      if (alreadyConfigured) {
        return res.status(403).json({
          error: 'An administrator account is already configured. Please sign in with your password.',
        });
      }

      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const displayName = String(req.body?.displayName || 'Super Admin').trim();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Please provide a valid administrator email.' });
      }
      if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      }

      const passwordHash = hashPassword(password);
      const user = await setupInitialAdmin(email, displayName, passwordHash);

      const ipAddress =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || '';
      try {
        await logLoginAttempt({
          userId: user.id,
          email: user.email,
          status: 'setup_success',
          ipAddress,
          userAgent: req.headers['user-agent'] || '',
        });
      } catch (logErr) {
        console.warn('[Auth] Setup audit log warning:', extractDatabaseError(logErr));
      }

      const token = createAuthToken({
        id: user.id,
        uid: user.uid,
        email: user.email,
        role: user.role,
      });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          permissions: Array.isArray(user.permissions) ? user.permissions : ['*'],
          isActive: user.isActive,
        },
      });
    } catch (error: any) {
      const details = extractDatabaseError(error);
      console.error('[Auth] /api/auth/setup database error:', details);
      res.status(500).json({ error: 'Initial administrator setup failed.' });
    }
  });

  app.post('/api/auth/login', authLimiter, async (req, res) => {
    try {
      const email = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      const ipAddress =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || '';
      const userAgent = String(req.headers['user-agent'] || '');

      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const user = await findUserByEmail(email);
      if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
        try {
          await logLoginAttempt({
            userId: user?.id ?? null,
            email,
            status: 'failed_invalid_credentials',
            ipAddress,
            userAgent,
          });
        } catch (logErr) {
          console.warn('[Auth] Login audit log warning:', extractDatabaseError(logErr));
        }
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      if (!user.isActive) {
        try {
          await logLoginAttempt({
            userId: user.id,
            email,
            status: 'failed_suspended',
            ipAddress,
            userAgent,
          });
        } catch (logErr) {
          console.warn('[Auth] Login audit log warning:', extractDatabaseError(logErr));
        }
        return res.status(403).json({ error: 'This administrator account is suspended.' });
      }

      await touchLastLogin(user.id);
      try {
        await logLoginAttempt({
          userId: user.id,
          email: user.email,
          status: 'success',
          ipAddress,
          userAgent,
        });
      } catch (logErr) {
        console.warn('[Auth] Login audit log warning:', extractDatabaseError(logErr));
      }

      const token = createAuthToken({
        id: user.id,
        uid: user.uid,
        email: user.email,
        role: user.role,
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
          isActive: user.isActive,
        },
      });
    } catch (error: any) {
      const details = extractDatabaseError(error);
      console.error('[Auth] /api/auth/login database error:', details);
      res.status(500).json({ error: 'Authentication check failed due to a database error.' });
    }
  });

  app.get('/api/auth/me', authLimiter, requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.userRecord });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // PUBLIC API ROUTES
  // ---------------------------------------------------------------------------

  app.get('/api/public/site', async (_req, res) => {
    try {
      const data = await fetchPublicSiteData();
      if (data?.settings?.contact && typeof data.settings.contact === 'object') {
        data.settings.contact = {
          ...data.settings.contact,
          email: resolveCompanyEmail((data.settings.contact as Record<string, unknown>).email),
        };
      }
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load website data' });
    }
  });

  app.get('/api/public/products/:slug', async (req, res) => {
    try {
      const product = await fetchProductBySlug(req.params.slug, false);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      const siteData = await fetchPublicSiteData();
      const related = siteData.products
        .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.type === product.type))
        .slice(0, 4);
      res.json({ product, related });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load product' });
    }
  });

  app.get('/api/public/blogs/:slug', async (req, res) => {
    try {
      const blog = await fetchBlogBySlug(req.params.slug, false);
      if (!blog) {
        return res.status(404).json({ error: 'Article not found' });
      }
      const siteData = await fetchPublicSiteData();
      const related = (siteData.blogs || [])
        .filter((b) => b.id !== blog.id)
        .slice(0, 3);
      res.json({ blog, related });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load article' });
    }
  });

  app.post('/api/public/newsletter', publicLimiter, async (req, res) => {
    try {
      const rawEmail = String(req.body?.email || '').trim().toLowerCase();
      if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      await db
        .insert(newsletterSubscribers)
        .values({ email: rawEmail.slice(0, 150) })
        .onConflictDoNothing();
      res.status(201).json({ ok: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Unable to subscribe right now.' });
    }
  });

  app.post('/api/public/enquiries', publicLimiter, async (req, res) => {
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
        source,
      } = req.body || {};

      if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
        return res.status(400).json({ error: 'Please provide your full name.' });
      }
      if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      if (!whatsappNumber || typeof whatsappNumber !== 'string' || whatsappNumber.trim().length < 6) {
        return res.status(400).json({ error: 'Please provide a valid WhatsApp or phone number.' });
      }
      if (!country || typeof country !== 'string') {
        return res.status(400).json({ error: 'Please select or enter your destination country.' });
      }
      if (!productName || typeof productName !== 'string') {
        return res.status(400).json({ error: 'Please select the product you are interested in.' });
      }

      const saved = await createEnquiryRecord({
        fullName: fullName.trim().slice(0, 120),
        companyName: (companyName || 'Direct Wholesale Buyer').toString().trim().slice(0, 150),
        email: email.trim().slice(0, 150),
        whatsappNumber: whatsappNumber.trim().slice(0, 50),
        country: country.trim().slice(0, 80),
        productId: typeof productId === 'number' ? productId : null,
        productName: productName.trim().slice(0, 150),
        requiredQuantity: (requiredQuantity || 'To be discussed').toString().trim().slice(0, 120),
        targetPrice: (targetPrice || '').toString().trim().slice(0, 120),
        packagingPreference: (packagingPreference || 'Standard Export Carton').toString().trim().slice(0, 120),
        message: (message || '').toString().trim().slice(0, 2000),
        source: typeof source === 'string' ? source.slice(0, 40) : 'website',
      });

      let configuredContactEmail: unknown = COMPANY_CONFIG.officialEmail;
      try {
        const site = await fetchPublicSiteData();
        configuredContactEmail = (site.settings?.contact as Record<string, unknown> | undefined)?.email;
      } catch {
        // Fallback safely to centralized official email
      }

      const notification = await sendEnquiryNotification(
        {
          enquiryReference: (saved as any)?.enquiryReference || `ENQ-${saved.id}`,
          fullName: saved.fullName,
          companyName: saved.companyName,
          email: saved.email,
          whatsappNumber: saved.whatsappNumber,
          country: saved.country,
          productName: saved.productName,
          requiredQuantity: saved.requiredQuantity,
          targetPrice: (saved as any)?.targetPrice || '',
          packagingPreference: saved.packagingPreference,
          message: saved.message || '',
          source: saved.source,
        },
        configuredContactEmail
      );

      res.status(201).json({
        enquiry: saved,
        notification: {
          to: notification.to,
          replyTo: notification.replyTo || null,
          sent: notification.sent,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Unable to submit enquiry' });
    }
  });

  app.post('/api/public/leads', publicLimiter, async (req, res) => {
    try {
      const { name, company, email, phone, country, message, leadSource } = req.body || {};
      if (!name || String(name).trim().length < 2) {
        return res.status(400).json({ error: 'Please provide your name.' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      if (!message || String(message).trim().length < 3) {
        return res.status(400).json({ error: 'Please share a brief message.' });
      }
      const lead = await createLeadRecord({
        name: String(name).trim().slice(0, 140),
        company: String(company || '').trim().slice(0, 160),
        email: String(email).trim().slice(0, 160),
        phone: String(phone || '').trim().slice(0, 60),
        country: String(country || '').trim().slice(0, 90),
        message: String(message).trim().slice(0, 2000),
        leadSource: String(leadSource || 'website_contact').slice(0, 60),
      });

      let configuredContactEmail: unknown = COMPANY_CONFIG.officialEmail;
      try {
        const site = await fetchPublicSiteData();
        configuredContactEmail = (site.settings?.contact as Record<string, unknown> | undefined)?.email;
      } catch {
        // Fallback safely to centralized official email
      }

      const notification = await sendContactLeadNotification(
        {
          name: lead.name,
          company: lead.company || '',
          email: lead.email,
          phone: lead.phone || '',
          country: lead.country || '',
          message: lead.message,
          leadSource: lead.leadSource,
        },
        configuredContactEmail
      );

      res.status(201).json({
        lead,
        notification: {
          to: notification.to,
          replyTo: notification.replyTo || null,
          sent: notification.sent,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Unable to save contact lead' });
    }
  });

  // Dynamic SEO Sitemap & Robots.txt
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const site = await fetchPublicSiteData();
      const base = getBaseUrl(req);
      const staticRoutes = [
        '/',
        '/products',
        '/fruits',
        '/vegetables',
        '/about',
        '/markets',
        '/quality',
        '/gallery',
        '/blog',
        '/contact',
      ];
      const urls = [
        ...staticRoutes.map((route) => ({
          loc: `${base}${route}`,
          changefreq: 'weekly',
          priority: route === '/' ? '1.0' : '0.8',
        })),
        ...site.products.map((prod) => ({
          loc: `${base}/products/${prod.slug}`,
          changefreq: 'weekly',
          priority: '0.9',
        })),
        ...(site.blogs || []).map((post) => ({
          loc: `${base}/blog/${post.slug}`,
          changefreq: 'weekly',
          priority: '0.8',
        })),
      ];

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map(
          (u) =>
            `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
        )
        .join('\n')}\n</urlset>`;

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.send(xml);
    } catch (error: any) {
      res.status(500).send('Unable to generate sitemap');
    }
  });

  app.get('/robots.txt', async (req, res) => {
    try {
      const site = await fetchPublicSiteData();
      const seo = (site.settings.seo || {}) as Record<string, unknown>;
      const base = getBaseUrl(req);
      const customRobots =
        typeof seo.robotsTxt === 'string' && seo.robotsTxt.trim()
          ? seo.robotsTxt.replace(/Sitemap:\s*\/sitemap\.xml/i, `Sitemap: ${base}/sitemap.xml`)
          : `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${base}/sitemap.xml`;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(customRobots);
    } catch {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send('User-agent: *\nAllow: /\nDisallow: /admin/');
    }
  });

  // ---------------------------------------------------------------------------
  // ADMIN & CRM REST API ROUTES (PROTECTED BY DB AUTH + RBAC + RATE LIMIT)
  // ---------------------------------------------------------------------------

  app.get('/api/admin/me', adminLimiter, requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.userRecord });
  });

  app.get('/api/admin/overview', adminLimiter, requireAuth, async (_req, res) => {
    try {
      const overview = await fetchDashboardOverview();
      res.json(overview);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load overview' });
    }
  });

  app.get('/api/dashboard/stats', adminLimiter, requireAuth, async (_req, res) => {
    try {
      const overview = await fetchDashboardOverview();
      res.json(overview);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load dashboard stats' });
    }
  });

  app.get('/api/admin/bootstrap', adminLimiter, requireAuth, async (_req, res) => {
    try {
      const data = await fetchAllAdminData();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load admin records' });
    }
  });

  // Unified REST: Products
  app.get('/api/products', publicLimiter, async (req, res) => {
    try {
      const result = await listProducts({
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        type: typeof req.query.type === 'string' ? req.query.type : undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50,
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to list products' });
    }
  });

  app.post(
    '/api/products',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const body = req.body || {};
        if (!body.name || typeof body.name !== 'string') {
          return res.status(400).json({ error: 'Product name is required.' });
        }
        const product = await createProductRecord(body);
        res.status(201).json({ product });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create product' });
      }
    }
  );

  app.put(
    '/api/products/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid product ID.' });
        }
        const product = await updateProductRecord(id, req.body || {});
        if (!product) return res.status(404).json({ error: 'Product not found.' });
        res.json({ product });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update product' });
      }
    }
  );

  app.delete(
    '/api/products/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await deleteProductRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete product' });
      }
    }
  );

  // Unified REST: Buyers / Importers
  app.get('/api/buyers', adminLimiter, requireAuth, async (req, res) => {
    try {
      const result = await listBuyers({
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
        country: typeof req.query.country === 'string' ? req.query.country : undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50,
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load buyers' });
    }
  });

  app.post(
    '/api/buyers',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const b = req.body || {};
        if (!b.companyName || !b.contactPerson || !b.country || !b.email) {
          return res
            .status(400)
            .json({ error: 'Company name, contact person, country, and email are required.' });
        }
        const buyer = await createBuyerRecord(b);
        res.status(201).json({ buyer });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create buyer' });
      }
    }
  );

  app.put(
    '/api/buyers/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const buyer = await updateBuyerRecord(id, req.body || {});
        if (!buyer) return res.status(404).json({ error: 'Buyer not found.' });
        res.json({ buyer });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update buyer' });
      }
    }
  );

  app.delete(
    '/api/buyers/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await deleteBuyerRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete buyer' });
      }
    }
  );

  // Unified REST: Export Orders
  app.get('/api/orders', adminLimiter, requireAuth, async (req, res) => {
    try {
      const result = await listOrders({
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        orderStatus: typeof req.query.orderStatus === 'string' ? req.query.orderStatus : undefined,
        paymentStatus:
          typeof req.query.paymentStatus === 'string' ? req.query.paymentStatus : undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50,
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load orders' });
    }
  });

  app.post(
    '/api/orders',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const o = req.body || {};
        if (!o.buyerName || !o.companyName || !o.quantity) {
          return res
            .status(400)
            .json({ error: 'Buyer name, company name, and quantity are required.' });
        }
        const order = await createOrderRecord(o);
        res.status(201).json({ order });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create export order' });
      }
    }
  );

  app.put(
    '/api/orders/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const order = await updateOrderRecord(Number(req.params.id), req.body || {});
        if (!order) return res.status(404).json({ error: 'Export order not found.' });
        res.json({ order });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update export order' });
      }
    }
  );

  app.delete(
    '/api/orders/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await deleteOrderRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete export order' });
      }
    }
  );

  // Unified REST: Contact Leads
  app.get('/api/leads', adminLimiter, requireAuth, async (req, res) => {
    try {
      const result = await listLeads({
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        followUpStatus:
          typeof req.query.followUpStatus === 'string' ? req.query.followUpStatus : undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 50,
      });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load leads' });
    }
  });

  app.post(
    '/api/leads',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const l = req.body || {};
        if (!l.name || !l.email) {
          return res.status(400).json({ error: 'Name and email are required.' });
        }
        const lead = await createLeadRecord(l);
        res.status(201).json({ lead });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create contact lead' });
      }
    }
  );

  app.patch(
    '/api/leads/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const lead = await updateLeadRecord(Number(req.params.id), req.body || {});
        if (!lead) return res.status(404).json({ error: 'Lead not found.' });
        res.json({ lead });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update lead' });
      }
    }
  );

  app.delete(
    '/api/leads/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await deleteLeadRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete lead' });
      }
    }
  );

  // Unified REST: Enquiries + Transactional Conversion to Export Order
  app.get('/api/enquiries', adminLimiter, requireAuth, async (_req, res) => {
    try {
      const data = await fetchAllAdminData();
      res.json({ items: data.enquiries, total: data.enquiries.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load enquiries' });
    }
  });

  app.post('/api/enquiries', publicLimiter, async (req, res) => {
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
        source,
      } = req.body || {};

      if (!fullName || !email || !whatsappNumber || !country || !productName) {
        return res.status(400).json({ error: 'Missing required enquiry fields.' });
      }
      const saved = await createEnquiryRecord({
        fullName: String(fullName).trim(),
        companyName: String(companyName || 'Direct Wholesale Buyer').trim(),
        email: String(email).trim(),
        whatsappNumber: String(whatsappNumber).trim(),
        country: String(country).trim(),
        productId: typeof productId === 'number' ? productId : null,
        productName: String(productName).trim(),
        requiredQuantity: String(requiredQuantity || 'To be discussed').trim(),
        targetPrice: String(targetPrice || '').trim(),
        packagingPreference: String(packagingPreference || 'Standard Export Carton').trim(),
        message: String(message || '').trim(),
        source: String(source || 'website'),
      });
      res.status(201).json({ enquiry: saved });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to save enquiry' });
    }
  });

  app.post(
    '/api/enquiries/:id/convert-order',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const enquiryId = Number(req.params.id);
        const body = req.body || {};
        const order = await convertEnquiryToExportOrder(enquiryId, {
          price: Number(body.price) || 0,
          currency: body.currency ? String(body.currency) : 'USD',
          quantity: body.quantity ? String(body.quantity) : undefined,
          shippingDetails:
            body.shippingDetails && typeof body.shippingDetails === 'object'
              ? body.shippingDetails
              : undefined,
          paymentStatus: body.paymentStatus ? String(body.paymentStatus) : 'Pending',
          orderStatus: body.orderStatus ? String(body.orderStatus) : 'Confirmed',
          notes: body.notes ? String(body.notes) : undefined,
        });
        res.status(201).json({ order });
      } catch (error: any) {
        res.status(400).json({ error: error.message || 'Failed to convert enquiry to order' });
      }
    }
  );

  // Unified REST: Settings
  app.get('/api/settings', async (_req, res) => {
    try {
      const site = await fetchPublicSiteData();
      res.json({ settings: site.settings });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load settings' });
    }
  });

  app.put(
    '/api/settings/:sectionKey',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const sectionKey = String(req.params.sectionKey).trim();
        const payload = req.body?.data;
        if (!payload || typeof payload !== 'object') {
          return res.status(400).json({ error: 'Invalid settings data payload.' });
        }
        const setting = await upsertSettingRecord(sectionKey, payload);
        res.json({ setting });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to save settings' });
      }
    }
  );

  // Product Management
  app.post(
    '/api/admin/products',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const body = req.body || {};
        if (!body.name || typeof body.name !== 'string') {
          return res.status(400).json({ error: 'Product name is required.' });
        }
        if (containsDisallowedImageData(body)) {
          return res.status(400).json({
            error:
              'Base64 data URLs and temporary blob URLs are not allowed. Upload product images to server storage first.',
          });
        }
        const normalized = normalizeProductImagesPayload(body, true);
        const created = await createProductRecord(normalized);
        res.status(201).json({ product: created });
      } catch (error: any) {
        console.error('Create product error:', error);
        res.status(500).json({ error: error.message || 'Failed to create product' });
      }
    }
  );

  app.put(
    '/api/admin/products/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid product ID.' });
        }
        const body = req.body || {};
        if (containsDisallowedImageData(body)) {
          return res.status(400).json({
            error:
              'Base64 data URLs and temporary blob URLs are not allowed. Upload product images to server storage first.',
          });
        }
        const normalized = normalizeProductImagesPayload(body, false);
        const updated = await updateProductRecord(id, normalized);
        if (!updated) {
          return res.status(404).json({ error: 'Product not found.' });
        }
        res.json({ product: updated });
      } catch (error: any) {
        console.error('Update product error:', error);
        res.status(500).json({ error: error.message || 'Failed to update product' });
      }
    }
  );

  app.delete(
    '/api/admin/products/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await deleteProductRecord(Number(req.params.id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete product' });
      }
    }
  );

  app.patch(
    '/api/admin/products/reorder',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const items = req.body?.items;
        if (!Array.isArray(items)) {
          return res.status(400).json({ error: 'Expected items array.' });
        }
        const updates = items
          .filter(
            (item: any) => typeof item?.id === 'number' && typeof item?.sortOrder === 'number'
          )
          .map((item: any) => ({ id: item.id, sortOrder: item.sortOrder }));
        if (updates.length > 0) {
          await reorderProductRecords(updates);
        }
        res.json({ ok: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to reorder products' });
      }
    }
  );

  app.post(
    '/api/admin/products/import-csv',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const csvText = String(req.body?.csvText || '');
        const rows = parseCsvText(csvText);
        if (rows.length === 0) {
          return res.status(400).json({ error: 'CSV contains no valid data rows.' });
        }

        const allCats = await db.select().from(categories);
        const catByName = new Map(allCats.map((c) => [c.name.toLowerCase(), c]));
        let importedCount = 0;

        for (const row of rows) {
          const name = row['name'] || row['product name'];
          if (!name) continue;
          const slug = slugify(row['slug'] || name);
          const type = (row['type'] || '').toLowerCase() === 'vegetable' ? 'vegetable' : 'fruit';
          const catName = row['category'] || row['categoryname'] || (type === 'fruit' ? 'Tropical Fruits' : 'Fresh Vegetables');
          const cat = catByName.get(catName.toLowerCase());
          const varieties = (row['varieties'] || '')
            .split('|')
            .map((v) => v.trim())
            .filter(Boolean);
          const packagingOptions = (row['packaging'] || row['packagingoptions'] || '')
            .split('|')
            .map((v) => v.trim())
            .filter(Boolean);
          const exportDestinations = (row['destinations'] || row['exportdestinations'] || 'Dubai, UAE')
            .split('|')
            .map((v) => v.trim())
            .filter(Boolean);

          await db
            .insert(products)
            .values({
              name,
              slug,
              type,
              categoryId: cat?.id ?? null,
              categoryName: cat?.name || catName,
              shortDescription: row['shortdescription'] || row['description'] || `${name} sourced from India for international wholesale.`,
              description: row['description'] || row['shortdescription'] || `${name} graded and packed for export.`,
              originCountry: row['origin'] || 'India',
              originRegion: row['region'] || 'India',
              varieties,
              packagingOptions: packagingOptions.length ? packagingOptions : ['Ventilated Export Carton'],
              exportDestinations,
              specifications: {
                'Transit Mode': row['transit'] || 'Air & Sea Freight',
              },
              availabilityStatus: row['availability'] || 'In Season',
              primaryImage:
                type === 'vegetable' ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE,
              galleryImages: [
                type === 'vegetable' ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE,
              ],
              imageAlt: `${name} export produce from India`,
              isPublished: (row['published'] || 'true').toLowerCase() !== 'false',
            })
            .onConflictDoUpdate({
              target: products.slug,
              set: {
                name,
                shortDescription: row['shortdescription'] || row['description'] || `${name} sourced from India.`,
                updatedAt: new Date(),
              },
            });
          importedCount++;
        }

        res.json({ importedCount });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'CSV import failed' });
      }
    }
  );

  app.get('/api/admin/products/export-csv', requireAuth, async (_req, res) => {
    try {
      const allProducts = await db
        .select()
        .from(products)
        .orderBy(asc(products.sortOrder), asc(products.id));
      const headers = [
        'Name',
        'Slug',
        'Type',
        'Category',
        'Origin',
        'Region',
        'Varieties',
        'Packaging',
        'Destinations',
        'Availability',
        'Published',
        'ShortDescription',
      ];
      const rows = allProducts.map((p) => [
        p.name,
        p.slug,
        p.type,
        p.categoryName,
        p.originCountry,
        p.originRegion,
        p.varieties.join(' | '),
        p.packagingOptions.join(' | '),
        p.exportDestinations.join(' | '),
        p.availabilityStatus,
        p.isPublished ? 'true' : 'false',
        p.shortDescription,
      ]);
      const csv = buildCsvDocument(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="addu-global-products.csv"');
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Export failed' });
    }
  });

  // Category Management
  app.post(
    '/api/admin/categories',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const body = req.body || {};
        if (!body.name) return res.status(400).json({ error: 'Category name is required.' });
        const slug = slugify(body.slug || body.name);
        const inserted = await db
          .insert(categories)
          .values({
            name: String(body.name).trim(),
            slug,
            type: body.type === 'vegetable' ? 'vegetable' : 'fruit',
            description: String(body.description || ''),
            sortOrder: Number(body.sortOrder) || 0,
            isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
            seoTitle: String(body.seoTitle || ''),
            seoDescription: String(body.seoDescription || ''),
          })
          .returning();
        res.status(201).json({ category: inserted[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create category' });
      }
    }
  );

  app.put(
    '/api/admin/categories/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const body = req.body || {};
        const updated = await db
          .update(categories)
          .set({
            ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.seoTitle !== undefined ? { seoTitle: String(body.seoTitle) } : {}),
            ...(body.seoDescription !== undefined ? { seoDescription: String(body.seoDescription) } : {}),
          })
          .where(eq(categories.id, id))
          .returning();

        if (updated.length > 0 && body.name) {
          await db
            .update(products)
            .set({ categoryName: updated[0].name })
            .where(eq(products.categoryId, id));
        }

        res.json({ category: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update category' });
      }
    }
  );

  app.delete(
    '/api/admin/categories/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        await db.delete(categories).where(eq(categories.id, id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete category' });
      }
    }
  );

  // Enquiries & Customers Management
  app.patch(
    '/api/admin/enquiries/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const body = req.body || {};
        const allowedStatuses = ['New', 'Contacted', 'Quoted', 'Negotiation', 'Converted', 'Closed'];
        const nextStatus =
          body.status && allowedStatuses.includes(body.status) ? body.status : undefined;

        const updated = await db
          .update(enquiries)
          .set({
            ...(nextStatus ? { status: nextStatus } : {}),
            ...(body.internalNotes !== undefined ? { internalNotes: String(body.internalNotes) } : {}),
            ...(body.followUpDate !== undefined ? { followUpDate: String(body.followUpDate) } : {}),
            ...(body.isRead !== undefined ? { isRead: Boolean(body.isRead) } : {}),
            updatedAt: new Date(),
          })
          .where(eq(enquiries.id, id))
          .returning();

        if (updated.length === 0) {
          return res.status(404).json({ error: 'Enquiry not found.' });
        }
        res.json({ enquiry: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update enquiry' });
      }
    }
  );

  app.delete(
    '/api/admin/enquiries/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        await db.delete(enquiries).where(eq(enquiries.id, id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete enquiry' });
      }
    }
  );

  app.get('/api/admin/enquiries/export-csv', requireAuth, async (_req, res) => {
    try {
      const all = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
      const headers = [
        'ID',
        'Date',
        'Full Name',
        'Company',
        'Email',
        'WhatsApp',
        'Country',
        'Product',
        'Quantity',
        'Packaging',
        'Status',
        'Follow-up Date',
        'Source',
        'Message',
        'Internal Notes',
      ];
      const rows = all.map((e) => [
        e.id,
        e.createdAt ? new Date(e.createdAt).toISOString() : '',
        e.fullName,
        e.companyName,
        e.email,
        e.whatsappNumber,
        e.country,
        e.productName,
        e.requiredQuantity,
        e.packagingPreference,
        e.status,
        e.followUpDate || '',
        e.source,
        e.message || '',
        e.internalNotes || '',
      ]);
      const csv = buildCsvDocument(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="addu-global-enquiries.csv"');
      res.send(csv);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to export enquiries' });
    }
  });

  // Site Settings (Hero, About, Features, Markets, Quality, Contact, WhatsApp, SEO, Footer)
  app.put(
    '/api/admin/settings/:sectionKey',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const sectionKey = String(req.params.sectionKey).trim();
        const allowedKeys = [
          'heroConfig',
          'hero',
          'about',
          'advantages',
          'features',
          'markets',
          'process',
          'quality',
          'contact',
          'whatsapp',
          'seo',
          'footer',
          'layout',
          'general',
        ];
        if (!allowedKeys.includes(sectionKey)) {
          return res.status(400).json({ error: 'Unknown settings section key.' });
        }
        const payload = req.body?.data;
        if (!payload || typeof payload !== 'object') {
          return res.status(400).json({ error: 'Invalid settings data payload.' });
        }

        const updated = await upsertSettingRecord(sectionKey, payload);
        res.json({ setting: updated });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to save settings' });
      }
    }
  );

  // Multi-Image Product Upload to Hostinger Permanent Storage (/uploads/products)
  app.post(
    '/api/admin/products/upload',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    (req, res, next) => {
      productUpload.array('images', 15)(req, res, (err: any) => {
        if (err) {
          return res.status(400).json({ error: err.message || 'Invalid product image upload.' });
        }
        next();
      });
    },
    async (req: AuthRequest, res) => {
      const files = (Array.isArray(req.files) ? req.files : []) as Express.Multer.File[];
      if (files.length === 0) {
        return res.status(400).json({ error: 'Please select at least one JPG, PNG, or WebP image.' });
      }

      const uploadedAssets = [];
      try {
        for (const file of files) {
          const resolved = path.resolve(PRODUCT_UPLOAD_DIR, file.filename);
          if (!resolved.startsWith(PRODUCT_UPLOAD_DIR + path.sep)) {
            throw new Error('Blocked invalid product image path.');
          }
          const detectedMime = verifyImageMagicBytes(resolved);
          if (!detectedMime) {
            try {
              fs.unlinkSync(resolved);
            } catch {
              // ignore cleanup failure
            }
            return res.status(400).json({
              error: `Uploaded file "${file.originalname}" is not a valid JPG, PNG, or WEBP image.`,
            });
          }

          const url = `/uploads/products/${file.filename}`;
          const altText = String(
            req.body?.altText || file.originalname?.replace(/\.[^.]+$/, '') || 'Addu Global export product'
          ).trim();
          const asset = await createMediaAssetRecord({
            filename: file.filename,
            url,
            mimeType: detectedMime,
            sizeBytes: file.size,
            altText,
          });
          uploadedAssets.push(asset);
        }

        res.status(201).json({
          assets: uploadedAssets,
          urls: uploadedAssets.map((a) => a.url),
        });
      } catch (error: any) {
        for (const file of files) {
          try {
            safeUnlinkProductFile(`/uploads/products/${file.filename}`);
          } catch {
            // ignore cleanup failure
          }
        }
        res.status(500).json({ error: error.message || 'Product image upload failed' });
      }
    }
  );

  // Delete an uploaded product image from permanent Hostinger storage and media_assets
  app.delete(
    '/api/admin/products/image',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const url = String(req.body?.url || req.query?.url || '').trim();
        if (!url) {
          return res.status(400).json({ error: 'Image URL is required.' });
        }
        if (isDisallowedImageString(url)) {
          return res.status(400).json({ error: 'Invalid image URL.' });
        }
        let removedFromDisk = false;
        if (url.startsWith('/uploads/products/') || (url.startsWith('/uploads/') && !url.startsWith('/uploads/gallery/'))) {
          const unlinkResult = safeUnlinkProductFile(url);
          removedFromDisk = unlinkResult.removed;
          await deleteMediaAssetByUrlRecord(url);
        }
        res.json({ deleted: true, removedFromDisk });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete product image' });
      }
    }
  );

  // Persistent Image Upload & Media Library
  app.post(
    '/api/admin/upload',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    (req, res, next) => {
      upload.single('image')(req, res, (err: any) => {
        if (err) {
          return res.status(400).json({ error: err.message || 'Invalid image upload.' });
        }
        next();
      });
    },
    async (req: AuthRequest, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: 'No image file provided.' });
        }
        const resolved = path.resolve(UPLOADS_DIR, req.file.filename);
        if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
          return res.status(400).json({ error: 'Invalid upload path.' });
        }
        const detectedMime = verifyImageMagicBytes(resolved);
        if (!detectedMime) {
          try {
            fs.unlinkSync(resolved);
          } catch {
            // ignore
          }
          return res.status(400).json({ error: 'Invalid JPG, PNG, or WebP image content.' });
        }

        const url = `/uploads/${req.file.filename}`;
        const altText = String(req.body?.altText || req.file.originalname || 'Addu Global produce image');
        const asset = await createMediaAssetRecord({
          filename: req.file.filename,
          url,
          mimeType: detectedMime,
          sizeBytes: req.file.size,
          altText,
        });

        res.status(201).json({ asset });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Image upload failed' });
      }
    }
  );

  app.delete(
    '/api/admin/media/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const existing = await getMediaAssetByIdRecord(id);
        if (existing) {
          const url = String(existing.url || '');
          if (url.startsWith('/uploads/products/')) {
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
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete media asset' });
      }
    }
  );

  // Google Research Assistant (Gemini + Google Search Grounding)
  app.post(
    '/api/admin/research',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req: AuthRequest, res) => {
      try {
        const prompt = String(req.body?.prompt || '').trim();
        if (prompt.length < 5) {
          return res.status(400).json({ error: 'Please enter a research prompt.' });
        }

        const result = await runExportMarketResearch(prompt);

        const saved = await db
          .insert(researchLogs)
          .values({
            prompt,
            summary: result.summary,
            verifiedFacts: result.verifiedFacts || [],
            aiSuggestions: result.aiSuggestions || [],
            extractedProduct: result.extractedProduct || {},
            seoTitle: result.seoTitle || '',
            seoDescription: result.seoDescription || '',
            keywords: result.keywords || [],
            sources: result.sources || [],
            createdByUid: req.user?.uid || '',
          })
          .returning();

        res.status(201).json({ research: saved[0] });
      } catch (error: any) {
        console.error('Research assistant error:', error);
        res.status(500).json({ error: error.message || 'Research request failed' });
      }
    }
  );

  app.post(
    '/api/admin/research/:id/convert',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const rows = await db
          .select()
          .from(researchLogs)
          .where(eq(researchLogs.id, id))
          .limit(1);
        if (rows.length === 0) {
          return res.status(404).json({ error: 'Research log not found.' });
        }

        const log = rows[0];
        const ext = (log.extractedProduct || {}) as Record<string, any>;
        const name = String(ext.name || 'Draft Export Product');
        const type = ext.type === 'vegetable' ? 'vegetable' : 'fruit';
        const slug = `${slugify(name)}-draft-${Date.now().toString().slice(-4)}`;

        const allCats = await db.select().from(categories);
        const matchedCat =
          allCats.find(
            (c) =>
              c.type === type &&
              c.name.toLowerCase() === String(ext.categoryHint || '').toLowerCase()
          ) || allCats.find((c) => c.type === type);

        // Always create as unpublished draft requiring admin approval
        const created = await db
          .insert(products)
          .values({
            name,
            slug,
            type,
            categoryId: matchedCat?.id ?? null,
            categoryName: matchedCat?.name || (type === 'fruit' ? 'Tropical Fruits' : 'Fresh Vegetables'),
            shortDescription: String(ext.shortDescription || log.summary.slice(0, 180)),
            description: String(ext.description || log.summary),
            originCountry: 'India',
            originRegion: String(ext.originRegion || 'India'),
            varieties: Array.isArray(ext.varieties) ? ext.varieties : [],
            packagingOptions: Array.isArray(ext.packagingOptions)
              ? ext.packagingOptions
              : ['Ventilated Export Carton'],
            exportDestinations: Array.isArray(ext.exportDestinations)
              ? ext.exportDestinations
              : ['Dubai, UAE'],
            specifications:
              ext.specifications && typeof ext.specifications === 'object'
                ? ext.specifications
                : { 'Verification Status': 'Draft — Review before publishing' },
            availabilityStatus: 'In Season',
            primaryImage:
              type === 'vegetable' ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE,
            galleryImages: [
              type === 'vegetable' ? DEFAULT_VEGETABLE_IMAGE : DEFAULT_FRUIT_IMAGE,
            ],
            imageAlt: `${name} export from India`,
            isPublished: false,
            isFeatured: false,
            seoTitle: log.seoTitle || `${name} | Addu Global`,
            seoDescription: log.seoDescription || '',
            seoKeywords: (log.keywords || []).join(', '),
            canonicalUrl: `/products/${slug}`,
          })
          .returning();

        await db
          .update(researchLogs)
          .set({ convertedProductId: created[0].id })
          .where(eq(researchLogs.id, id));

        res.status(201).json({ product: created[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to convert research to draft product' });
      }
    }
  );

  app.post(
    '/api/admin/research/:id/convert-blog',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const rows = await db
          .select()
          .from(researchLogs)
          .where(eq(researchLogs.id, id))
          .limit(1);
        if (rows.length === 0) {
          return res.status(404).json({ error: 'Research log not found.' });
        }

        const log = rows[0];
        const ext = (log.extractedProduct || {}) as Record<string, any>;
        const title = ext.name
          ? `${ext.name}: International Export Market Guide`
          : 'Indian Fresh Produce Export Brief';
        const slug = `${slugify(title)}-draft-${Date.now().toString().slice(-4)}`;

        const factsText = (log.verifiedFacts || [])
          .map((f) => `- ${f}`)
          .join('\n');
        const draftBody = `${log.summary}\n\nKey Grounded Trade Observations:\n${factsText}\n\n${
          ext.description || ''
        }\n\n(Editorial Note: Draft generated from research log — verify facts, sourcing season, and formatting before publishing.)`;

        const created = await db
          .insert(blogs)
          .values({
            title,
            slug,
            excerpt: log.summary.slice(0, 220),
            content: draftBody,
            category: 'Export Insights',
            coverImage: '/src/assets/images/blog_mango_dubai_1796298157092.jpg',
            imageAlt: `${title} | Addu Global`,
            authorName: 'Addu Global Export Desk',
            readTime: '4 min read',
            isPublished: false,
            seoTitle: log.seoTitle || title,
            seoDescription: log.seoDescription || log.summary.slice(0, 155),
            seoKeywords: (log.keywords || []).join(', '),
          })
          .returning();

        await db
          .update(researchLogs)
          .set({ convertedBlogId: created[0].id })
          .where(eq(researchLogs.id, id));

        res.status(201).json({ blog: created[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create draft blog article' });
      }
    }
  );

  // Blogs CMS
  app.post(
    '/api/admin/blogs',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const b = req.body || {};
        if (!b.title) return res.status(400).json({ error: 'Article title is required.' });
        const rawSlug = b.slug ? slugify(String(b.slug)) : slugify(String(b.title));
        const existingSlug = await db
          .select({ id: blogs.id })
          .from(blogs)
          .where(eq(blogs.slug, rawSlug))
          .limit(1);
        const slug =
          existingSlug.length > 0 ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;

        const inserted = await db
          .insert(blogs)
          .values({
            title: String(b.title).trim(),
            slug,
            excerpt: String(b.excerpt || b.content || b.title).slice(0, 260),
            content: String(b.content || b.excerpt || ''),
            category: String(b.category || 'Export Insights'),
            coverImage: String(
              b.coverImage || '/src/assets/images/blog_mango_dubai_1796298157092.jpg'
            ),
            imageAlt: String(b.imageAlt || b.title),
            authorName: String(b.authorName || 'Addu Global Export Desk'),
            readTime: String(b.readTime || '4 min read'),
            isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : false,
            seoTitle: String(b.seoTitle || `${b.title} | Addu Global`),
            seoDescription: String(b.seoDescription || b.excerpt || ''),
            seoKeywords: String(b.seoKeywords || ''),
          })
          .returning();
        res.status(201).json({ blog: inserted[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create blog article' });
      }
    }
  );

  app.put(
    '/api/admin/blogs/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const b = req.body || {};
        const updated = await db
          .update(blogs)
          .set({
            ...(b.title !== undefined ? { title: String(b.title).trim() } : {}),
            ...(b.slug !== undefined ? { slug: slugify(String(b.slug)) } : {}),
            ...(b.excerpt !== undefined ? { excerpt: String(b.excerpt) } : {}),
            ...(b.content !== undefined ? { content: String(b.content) } : {}),
            ...(b.category !== undefined ? { category: String(b.category) } : {}),
            ...(b.coverImage !== undefined ? { coverImage: String(b.coverImage) } : {}),
            ...(b.imageAlt !== undefined ? { imageAlt: String(b.imageAlt) } : {}),
            ...(b.authorName !== undefined ? { authorName: String(b.authorName) } : {}),
            ...(b.readTime !== undefined ? { readTime: String(b.readTime) } : {}),
            ...(b.isPublished !== undefined ? { isPublished: Boolean(b.isPublished) } : {}),
            ...(b.seoTitle !== undefined ? { seoTitle: String(b.seoTitle) } : {}),
            ...(b.seoDescription !== undefined ? { seoDescription: String(b.seoDescription) } : {}),
            ...(b.seoKeywords !== undefined ? { seoKeywords: String(b.seoKeywords) } : {}),
            updatedAt: new Date(),
          })
          .where(eq(blogs.id, id))
          .returning();
        if (updated.length === 0) return res.status(404).json({ error: 'Article not found.' });
        res.json({ blog: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update article' });
      }
    }
  );

  app.delete(
    '/api/admin/blogs/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await db.delete(blogs).where(eq(blogs.id, Number(req.params.id)));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete article' });
      }
    }
  );

  // Image Gallery Public & Admin Upload/Management APIs (Hostinger Storage + SQL)
  app.get('/api/gallery', publicLimiter, async (req, res) => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category.trim() : undefined;
      const items = await listPublicGalleryImages(category);
      const allPublished = category && category !== 'All' ? await listPublicGalleryImages() : items;
      const categoriesList = Array.from(new Set(allPublished.map((i) => i.category))).filter(Boolean);
      res.json({ items, categories: categoriesList, total: items.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load published gallery images' });
    }
  });

  app.get('/api/admin/gallery', adminLimiter, requireAuth, async (req, res) => {
    try {
      const items = await listAdminGalleryImages({
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        status: typeof req.query.status === 'string' ? req.query.status : undefined,
      });
      const allItems =
        req.query.search || req.query.category || req.query.status
          ? await listAdminGalleryImages({})
          : items;
      const publishedCount = allItems.filter((i) => i.status === 'Published').length;
      res.json({
        items,
        stats: {
          total: allItems.length,
          published: publishedCount,
          draft: allItems.length - publishedCount,
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load admin gallery images' });
    }
  });

  app.post(
    '/api/admin/gallery/upload',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    (req, res, next) => {
      galleryUpload.array('images', 20)(req, res, (err: any) => {
        if (err) {
          return res.status(400).json({ error: err.message || 'Invalid image upload request.' });
        }
        next();
      });
    },
    async (req: AuthRequest, res) => {
      const uploadedFiles = (Array.isArray(req.files) ? req.files : []) as Express.Multer.File[];
      if (uploadedFiles.length === 0) {
        return res.status(400).json({ error: 'Please select at least one JPG, PNG, or WEBP image.' });
      }

      const cleanupUploaded = (filesToRemove: Express.Multer.File[]) => {
        for (const f of filesToRemove) {
          try {
            safeUnlinkGalleryFile(f.filename);
          } catch {
            // Ignore cleanup failure
          }
        }
      };

      try {
        let metaList: Array<Record<string, any>> = [];
        if (typeof req.body?.metadata === 'string' && req.body.metadata.trim()) {
          try {
            const parsed = JSON.parse(req.body.metadata);
            if (Array.isArray(parsed)) metaList = parsed;
          } catch {
            cleanupUploaded(uploadedFiles);
            return res.status(400).json({ error: 'Invalid metadata JSON payload.' });
          }
        }

        const existing = await listAdminGalleryImages({});
        let nextOrder =
          existing.length > 0
            ? Math.max(...existing.map((i) => Number(i.displayOrder) || 0)) + 1
            : 1;

        const created: any[] = [];
        const rejected: Array<{ filename: string; reason: string }> = [];

        for (let idx = 0; idx < uploadedFiles.length; idx++) {
          const file = uploadedFiles[idx];
          const resolved = path.resolve(GALLERY_UPLOAD_DIR, file.filename);
          if (!resolved.startsWith(GALLERY_UPLOAD_DIR + path.sep)) {
            rejected.push({ filename: file.originalname, reason: 'Invalid storage path' });
            continue;
          }

          const detectedMime = verifyImageMagicBytes(resolved);
          if (!detectedMime) {
            try {
              safeUnlinkGalleryFile(file.filename);
            } catch {
              // Ignore
            }
            rejected.push({
              filename: file.originalname,
              reason: 'File header is not a valid JPG, PNG, or WEBP image',
            });
            continue;
          }

          const meta = metaList[idx] || {};
          const fallbackBaseTitle = path
            .basename(file.originalname || 'Export Photo', path.extname(file.originalname || ''))
            .replace(/[-_]+/g, ' ')
            .trim();
          const title = String(meta.title || req.body?.title || fallbackBaseTitle || 'Addu Global Photo')
            .trim()
            .slice(0, 190);
          const description = String(meta.description ?? req.body?.description ?? '')
            .trim()
            .slice(0, 2000);
          const category = String(meta.category || req.body?.category || 'Products')
            .trim()
            .slice(0, 120);
          const altText = String(meta.altText || req.body?.altText || title)
            .trim()
            .slice(0, 255);
          const rawStatus = String(meta.status || req.body?.status || 'Draft');
          const status = rawStatus === 'Published' ? 'Published' : 'Draft';
          const displayOrder =
            meta.displayOrder !== undefined && Number.isFinite(Number(meta.displayOrder))
              ? Number(meta.displayOrder)
              : nextOrder++;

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
            uploadedBy: req.userRecord?.id ?? null,
          });
          created.push(record);
        }

        if (created.length === 0) {
          return res.status(400).json({
            error: rejected[0]?.reason || 'No valid images could be uploaded.',
            rejected,
          });
        }

        res.status(201).json({
          items: created,
          uploadedCount: created.length,
          rejected,
        });
      } catch (error: any) {
        cleanupUploaded(uploadedFiles);
        res.status(500).json({ error: error.message || 'Gallery upload failed.' });
      }
    }
  );

  // Register static subpaths BEFORE /:id parameter routes
  app.put(
    '/api/admin/gallery/reorder',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const itemsRaw = req.body?.items;
        const orderedIdsRaw = req.body?.orderedIds;
        let updates: Array<{ id: number; displayOrder: number }> = [];

        if (Array.isArray(itemsRaw)) {
          updates = itemsRaw
            .map((it: any) => ({
              id: Number(it?.id),
              displayOrder: Number(it?.displayOrder),
            }))
            .filter((it) => Number.isInteger(it.id) && it.id > 0 && Number.isFinite(it.displayOrder));
        } else if (Array.isArray(orderedIdsRaw)) {
          updates = orderedIdsRaw
            .map((idVal: any, idx: number) => ({
              id: Number(idVal),
              displayOrder: idx + 1,
            }))
            .filter((it) => Number.isInteger(it.id) && it.id > 0);
        }
        if (updates.length === 0) {
          return res.status(400).json({ error: 'Provide items or orderedIds array to reorder.' });
        }
        await reorderGalleryImages(updates);
        res.json({ ok: true, updatedCount: updates.length });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to reorder gallery images' });
      }
    }
  );

  app.post(
    '/api/admin/gallery/bulk-delete',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const idsRaw = req.body?.ids;
        if (!Array.isArray(idsRaw) || idsRaw.length === 0) {
          return res.status(400).json({ error: 'Select one or more image IDs to delete.' });
        }
        const ids = Array.from(
          new Set(idsRaw.map((v: any) => Number(v)).filter((n: number) => Number.isInteger(n) && n > 0))
        );
        if (ids.length === 0) {
          return res.status(400).json({ error: 'No valid image IDs provided.' });
        }

        const deletedIds: number[] = [];
        const failed: Array<{ id: number; reason: string }> = [];

        for (const id of ids) {
          try {
            const existing = await getGalleryImageById(id);
            if (!existing) {
              failed.push({ id, reason: 'Record not found' });
              continue;
            }
            safeUnlinkGalleryFile(existing.fileName);
            await deleteGalleryImageRecord(id);
            deletedIds.push(id);
          } catch (err: any) {
            failed.push({ id, reason: err?.message || 'Delete failed' });
          }
        }

        res.json({
          deletedCount: deletedIds.length,
          deletedIds,
          failed,
        });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Bulk delete failed' });
      }
    }
  );

  app.put(
    '/api/admin/gallery/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid gallery image ID.' });
        }
        const g = req.body || {};
        const payload: Partial<{
          title: string;
          description: string;
          category: string;
          altText: string;
          displayOrder: number;
          status: string;
        }> = {};

        if (g.title !== undefined) {
          const cleanTitle = String(g.title).trim().slice(0, 190);
          if (!cleanTitle) return res.status(400).json({ error: 'Image title cannot be empty.' });
          payload.title = cleanTitle;
        }
        if (g.description !== undefined) {
          payload.description = String(g.description).trim().slice(0, 2000);
        }
        if (g.category !== undefined) {
          payload.category = String(g.category).trim().slice(0, 120) || 'Products';
        }
        if (g.altText !== undefined) {
          payload.altText = String(g.altText).trim().slice(0, 255);
        }
        if (g.displayOrder !== undefined && Number.isFinite(Number(g.displayOrder))) {
          payload.displayOrder = Number(g.displayOrder);
        }
        if (g.status !== undefined) {
          payload.status = g.status === 'Published' ? 'Published' : 'Draft';
        }

        const updated = await updateGalleryImageRecord(id, payload);
        if (!updated) return res.status(404).json({ error: 'Gallery image not found.' });
        res.json({ item: updated });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update gallery image' });
      }
    }
  );

  app.delete(
    '/api/admin/gallery/:id',
    adminLimiter,
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid gallery image ID.' });
        }
        const existing = await getGalleryImageById(id);
        if (!existing) {
          return res.status(404).json({ error: 'Gallery image not found.' });
        }
        const fileResult = safeUnlinkGalleryFile(existing.fileName);
        await deleteGalleryImageRecord(id);
        res.json({ deleted: true, id, fileRemoved: fileResult.removed, fileMissing: fileResult.missing });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete gallery image' });
      }
    }
  );

  // Verified Testimonials CMS
  app.post(
    '/api/admin/testimonials',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const t = req.body || {};
        if (!t.clientName || !t.company || !t.quote) {
          return res.status(400).json({ error: 'Client name, company, and quote are required.' });
        }
        const inserted = await db
          .insert(testimonials)
          .values({
            clientName: String(t.clientName).trim(),
            role: String(t.role || ''),
            company: String(t.company).trim(),
            country: String(t.country || ''),
            quote: String(t.quote).trim(),
            isVerified: Boolean(t.isVerified),
            isPublished: Boolean(t.isPublished),
          })
          .returning();
        res.status(201).json({ testimonial: inserted[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to add testimonial' });
      }
    }
  );

  app.patch(
    '/api/admin/testimonials/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const t = req.body || {};
        const updated = await db
          .update(testimonials)
          .set({
            ...(t.isVerified !== undefined ? { isVerified: Boolean(t.isVerified) } : {}),
            ...(t.isPublished !== undefined ? { isPublished: Boolean(t.isPublished) } : {}),
          })
          .where(eq(testimonials.id, Number(req.params.id)))
          .returning();
        res.json({ testimonial: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update testimonial' });
      }
    }
  );

  app.delete(
    '/api/admin/testimonials/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await db.delete(testimonials).where(eq(testimonials.id, Number(req.params.id)));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete testimonial' });
      }
    }
  );

  // Hero Banners Management CMS
  app.post(
    '/api/admin/banners',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const b = req.body || {};
        if (!b.headline || !b.desktopImage) {
          return res.status(400).json({ error: 'Headline and desktop banner image are required.' });
        }
        const opacityRaw = Number(b.overlayOpacity);
        const overlayOpacity = Number.isFinite(opacityRaw)
          ? Math.max(0, Math.min(95, Math.round(opacityRaw)))
          : 64;
        const status = b.status === 'draft' ? 'draft' : 'published';

        const inserted = await db
          .insert(heroBanners)
          .values({
            eyebrow: String(b.eyebrow ?? 'WELCOME TO ADDU GLOBAL').trim(),
            headline: String(b.headline).trim(),
            supportingHeadline: String(
              b.supportingHeadline ?? 'FRESH FRUITS & VEGETABLES EXPORT FROM INDIA'
            ).trim(),
            description: String(b.description ?? '').trim(),
            serviceLabel: String(b.serviceLabel ?? 'GLOBAL B2B PRODUCE EXPORT').trim(),
            corridorLabel: String(b.corridorLabel ?? 'India → Dubai, UAE & Worldwide').trim(),
            desktopImage: String(b.desktopImage).trim(),
            mobileImage: String(b.mobileImage ?? '').trim(),
            imagePosition: String(b.imagePosition || 'center center').trim(),
            overlayOpacity,
            overlayColor: String(b.overlayColor || '#0B4654').trim(),
            primaryCtaText: String(b.primaryCtaText ?? 'EXPLORE OUR PRODUCTS').trim(),
            primaryCtaUrl: String(b.primaryCtaUrl ?? '#catalogue').trim(),
            secondaryCtaText: String(b.secondaryCtaText ?? 'GET EXPORT QUOTE').trim(),
            secondaryCtaUrl: String(b.secondaryCtaUrl ?? '#contact-enquiry').trim(),
            whatsappNumber: String(b.whatsappNumber ?? '+91 97558 48187').trim(),
            status,
            isEnabled: b.isEnabled !== undefined ? Boolean(b.isEnabled) : true,
            sortOrder: Number(b.sortOrder) || 0,
          })
          .returning();

        res.status(201).json({ banner: inserted[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create hero banner' });
      }
    }
  );

  app.put(
    '/api/admin/banners/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid banner ID.' });
        }
        const b = req.body || {};
        const overlayOpacity =
          b.overlayOpacity !== undefined
            ? Math.max(0, Math.min(95, Math.round(Number(b.overlayOpacity) || 0)))
            : undefined;
        const status =
          b.status !== undefined ? (b.status === 'draft' ? 'draft' : 'published') : undefined;

        const updated = await db
          .update(heroBanners)
          .set({
            ...(b.eyebrow !== undefined ? { eyebrow: String(b.eyebrow).trim() } : {}),
            ...(b.headline !== undefined ? { headline: String(b.headline).trim() } : {}),
            ...(b.supportingHeadline !== undefined
              ? { supportingHeadline: String(b.supportingHeadline).trim() }
              : {}),
            ...(b.description !== undefined ? { description: String(b.description).trim() } : {}),
            ...(b.serviceLabel !== undefined ? { serviceLabel: String(b.serviceLabel).trim() } : {}),
            ...(b.corridorLabel !== undefined
              ? { corridorLabel: String(b.corridorLabel).trim() }
              : {}),
            ...(b.desktopImage !== undefined ? { desktopImage: String(b.desktopImage).trim() } : {}),
            ...(b.mobileImage !== undefined ? { mobileImage: String(b.mobileImage).trim() } : {}),
            ...(b.imagePosition !== undefined
              ? { imagePosition: String(b.imagePosition).trim() }
              : {}),
            ...(overlayOpacity !== undefined ? { overlayOpacity } : {}),
            ...(b.overlayColor !== undefined ? { overlayColor: String(b.overlayColor).trim() } : {}),
            ...(b.primaryCtaText !== undefined
              ? { primaryCtaText: String(b.primaryCtaText).trim() }
              : {}),
            ...(b.primaryCtaUrl !== undefined
              ? { primaryCtaUrl: String(b.primaryCtaUrl).trim() }
              : {}),
            ...(b.secondaryCtaText !== undefined
              ? { secondaryCtaText: String(b.secondaryCtaText).trim() }
              : {}),
            ...(b.secondaryCtaUrl !== undefined
              ? { secondaryCtaUrl: String(b.secondaryCtaUrl).trim() }
              : {}),
            ...(b.whatsappNumber !== undefined
              ? { whatsappNumber: String(b.whatsappNumber).trim() }
              : {}),
            ...(status !== undefined ? { status } : {}),
            ...(b.isEnabled !== undefined ? { isEnabled: Boolean(b.isEnabled) } : {}),
            ...(b.sortOrder !== undefined ? { sortOrder: Number(b.sortOrder) } : {}),
            updatedAt: new Date(),
          })
          .where(eq(heroBanners.id, id))
          .returning();

        if (updated.length === 0) {
          return res.status(404).json({ error: 'Hero banner not found.' });
        }
        res.json({ banner: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update hero banner' });
      }
    }
  );

  app.patch(
    '/api/admin/banners/reorder',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const items = req.body?.items;
        if (!Array.isArray(items)) {
          return res.status(400).json({ error: 'Expected items array.' });
        }
        for (const item of items) {
          if (typeof item.id === 'number' && typeof item.sortOrder === 'number') {
            await db
              .update(heroBanners)
              .set({ sortOrder: item.sortOrder, updatedAt: new Date() })
              .where(eq(heroBanners.id, item.id));
          }
        }
        res.json({ ok: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to reorder banners' });
      }
    }
  );

  app.delete(
    '/api/admin/banners/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        await db.delete(heroBanners).where(eq(heroBanners.id, Number(req.params.id)));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete hero banner' });
      }
    }
  );

  // Users & Permissions (DB-backed credentials + RBAC via unified store)
  app.post(
    '/api/admin/users',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const email = String(req.body?.email || '').trim().toLowerCase();
        const displayName = String(req.body?.displayName || '').trim();
        const password = String(req.body?.password || '');
        const role = ['super_admin', 'admin', 'editor', 'viewer'].includes(req.body?.role)
          ? String(req.body.role)
          : 'editor';

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return res.status(400).json({ error: 'Valid email is required.' });
        }
        if (password && password.length < 8) {
          return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
        }

        const existing = await findUserByEmail(email);
        if (existing) {
          return res.status(409).json({ error: 'A user with this email already exists.' });
        }

        const permissions = Array.isArray(req.body?.permissions)
          ? req.body.permissions.map((p: unknown) => String(p))
          : role === 'super_admin'
            ? ['*']
            : [];

        const created = await createUserRecord({
          email,
          displayName,
          role,
          permissions,
          passwordHash: password ? hashPassword(password) : '',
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
            createdAt: created.createdAt,
          },
        });
      } catch (error: any) {
        const details = extractDatabaseError(error);
        console.error('[Users] Failed to create user:', details);
        res.status(500).json({ error: 'Failed to add user.' });
      }
    }
  );

  app.patch(
    '/api/admin/users/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: 'Invalid user ID.' });
        }
        const body = req.body || {};
        const role = ['super_admin', 'admin', 'editor', 'viewer'].includes(body.role)
          ? String(body.role)
          : undefined;
        if (body.password && String(body.password).length < 8) {
          return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
        }

        const updated = await updateUserRecord(id, {
          ...(role ? { role } : {}),
          ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
          ...(body.displayName !== undefined ? { displayName: String(body.displayName) } : {}),
          ...(body.password && String(body.password).length >= 8
            ? { passwordHash: hashPassword(String(body.password)) }
            : {}),
          ...(Array.isArray(body.permissions)
            ? { permissions: body.permissions.map((p: unknown) => String(p)) }
            : {}),
        });

        if (!updated) {
          return res.status(404).json({ error: 'User not found.' });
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
            createdAt: updated.createdAt,
          },
        });
      } catch (error: any) {
        const details = extractDatabaseError(error);
        console.error('[Users] Failed to update user:', details);
        res.status(500).json({ error: 'Failed to update user permissions.' });
      }
    }
  );

  // Full Database Backup Export
  app.get(
    '/api/admin/backup',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (_req, res) => {
      try {
        const data = await fetchAllAdminData();
        const payload = {
          exportedAt: new Date().toISOString(),
          brand: 'ADDU GLOBAL',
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
          mediaAssets: data.mediaAssets,
        };
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="addu-global-backup-${new Date().toISOString().slice(0, 10)}.json"`
        );
        res.send(JSON.stringify(payload, null, 2));
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Backup export failed' });
      }
    }
  );

  // Guarantee unmatched /api and /api/* routes return JSON 404, never index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // ---------------------------------------------------------------------------
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC SERVING
  // ---------------------------------------------------------------------------
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (
        req.path === '/api' ||
        req.path.startsWith('/api/') ||
        req.path.startsWith('/uploads/')
      ) {
        return next();
      }
      if (!fs.existsSync(indexHtmlPath)) {
        return res.status(503).send('Production build not found. Run bun run build first.');
      }
      res.sendFile(indexHtmlPath);
    });
  }

  // Error handler (preserves 4xx status codes from static/Multer middleware)
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status =
      typeof err?.status === 'number'
        ? err.status
        : typeof err?.statusCode === 'number'
          ? err.statusCode
          : err?.name === 'MulterError'
            ? 400
            : 500;
    if (status >= 500) {
      console.error('Unhandled server error:', err);
    }
    res.status(status).json({
      error: status >= 500 ? 'An unexpected server error occurred.' : err?.message || 'Request failed.',
    });
  });

  // Initialize database safely before accepting incoming HTTP requests
  try {
    const dbHealth = await checkDatabaseHealth();
    await ensureSeeded();
    console.log(`[DB] Database initialized successfully (driver: ${dbHealth.driver}).`);
  } catch (err: any) {
    console.error(
      '[DB] Initial database initialization encountered an error; continuing startup with fallback/retry:',
      err?.message || err
    );
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Addu Global server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
