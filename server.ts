import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import { memoryStore } from './src/db/memoryStore.ts';
import {
  blogs,
  categories,
  enquiries,
  galleryItems,
  heroBanners,
  mediaAssets,
  newsletterSubscribers,
  products,
  researchLogs,
  siteSettings,
  testimonials,
  users,
} from './src/db/schema.ts';
import {
  createEnquiry,
  ensureDatabaseSeeded,
  getAdminOverview,
  getAllAdminData,
  getBlogBySlug,
  getProductBySlug,
  getPublicSiteData,
  shouldUseMemoryStore,
} from './src/db/queries.ts';
import { buildCsvDocument, parseCsvText } from './src/lib/csv.ts';
import { runExportMarketResearch, runWhatsAppAssistantChat } from './src/lib/gemini.ts';
import { requireAuth, requireRole } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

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

  // Serve persistent uploaded produce images
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '7d',
      fallthrough: false,
    })
  );

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'addu-global' });
  });

  // ---------------------------------------------------------------------------
  // PUBLIC API ROUTES
  // ---------------------------------------------------------------------------

  app.get('/api/public/site', async (_req, res) => {
    try {
      const data = await getPublicSiteData();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load website data' });
    }
  });

  app.get('/api/public/products/:slug', async (req, res) => {
    try {
      const product = await getProductBySlug(req.params.slug, false);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      const siteData = await getPublicSiteData();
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
      const blog = await getBlogBySlug(req.params.slug, false);
      if (!blog) {
        return res.status(404).json({ error: 'Article not found' });
      }
      const siteData = await getPublicSiteData();
      const related = (siteData.blogs || [])
        .filter((b) => b.id !== blog.id)
        .slice(0, 3);
      res.json({ blog, related });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load article' });
    }
  });

  app.post('/api/public/newsletter', async (req, res) => {
    try {
      const rawEmail = String(req.body?.email || '').trim().toLowerCase();
      if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }
      if (shouldUseMemoryStore()) {
        memoryStore.ensureSeeded();
        const exists = memoryStore.newsletterSubscribers.some(
          (s) => s.email === rawEmail.slice(0, 150)
        );
        if (!exists) {
          memoryStore.newsletterSubscribers.push({
            id: memoryStore.nextId('newsletterSubscribers'),
            email: rawEmail.slice(0, 150),
            createdAt: new Date(),
          });
        }
        return res.status(201).json({ ok: true });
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

  app.post('/api/public/enquiries', async (req, res) => {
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

      const saved = await createEnquiry({
        fullName: fullName.trim().slice(0, 120),
        companyName: (companyName || 'Direct Wholesale Buyer').toString().trim().slice(0, 150),
        email: email.trim().slice(0, 150),
        whatsappNumber: whatsappNumber.trim().slice(0, 50),
        country: country.trim().slice(0, 80),
        productId: typeof productId === 'number' ? productId : null,
        productName: productName.trim().slice(0, 150),
        requiredQuantity: (requiredQuantity || 'To be discussed').toString().trim().slice(0, 120),
        packagingPreference: (packagingPreference || 'Standard Export Carton').toString().trim().slice(0, 120),
        message: (message || '').toString().trim().slice(0, 2000),
        source: typeof source === 'string' ? source.slice(0, 40) : 'website',
      });

      res.status(201).json({ enquiry: saved });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Unable to submit enquiry' });
    }
  });

  app.post('/api/ai/whatsapp-chat', async (req, res) => {
    try {
      const { messages } = req.body || {};
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Conversation messages are required.' });
      }

      const sanitizedMessages = messages.slice(-10).map((m: any) => ({
        role: (m.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
        text: String(m.text || '').slice(0, 800),
      }));

      const site = await getPublicSiteData();
      const contact = (site.settings.contact || {}) as Record<string, unknown>;
      const catalogSummary = site.products
        .map(
          (p) =>
            `- ${p.name} (${p.type}, ${p.categoryName}): Varieties [${p.varieties.join(', ')}]; Packaging [${p.packagingOptions.join(', ')}]; Availability: ${p.availabilityStatus}; Markets: ${p.exportDestinations.join(', ')}`
        )
        .join('\n');

      const result = await runWhatsAppAssistantChat({
        messages: sanitizedMessages,
        catalogSummary,
        contactInfo: {
          companyName: String(contact.companyName || 'ADDU GLOBAL'),
          location: String(contact.locationTitle || 'Risali, Chhattisgarh, India'),
          whatsappNumber: String(contact.whatsappNumber || '919755848187'),
          email: String(contact.email || 'exports@adduglobal.com'),
        },
      });

      res.json(result);
    } catch (error: any) {
      console.error('WhatsApp AI chat error:', error);
      res.status(500).json({
        error:
          error.message ||
          'Assistant is temporarily unavailable. You can still submit your enquiry or chat directly on WhatsApp.',
      });
    }
  });

  // Dynamic SEO Sitemap & Robots.txt
  app.get('/sitemap.xml', async (req, res) => {
    try {
      const site = await getPublicSiteData();
      const base = getBaseUrl(req);
      const staticRoutes = [
        '/',
        '/products',
        '/fruits',
        '/vegetables',
        '/about',
        '/markets',
        '/quality',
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
      const site = await getPublicSiteData();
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
  // ADMIN API ROUTES (PROTECTED BY FIREBASE AUTH + RBAC)
  // ---------------------------------------------------------------------------

  app.get('/api/admin/me', requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.userRecord });
  });

  app.get('/api/admin/overview', requireAuth, async (_req, res) => {
    try {
      const overview = await getAdminOverview();
      res.json(overview);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load overview' });
    }
  });

  app.get('/api/admin/bootstrap', requireAuth, async (_req, res) => {
    try {
      const data = await getAllAdminData();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to load admin records' });
    }
  });

  // Product Management
  app.post(
    '/api/admin/products',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        await ensureDatabaseSeeded();
        const body = req.body || {};
        if (!body.name || typeof body.name !== 'string') {
          return res.status(400).json({ error: 'Product name is required.' });
        }
        const rawSlug = body.slug ? slugify(String(body.slug)) : slugify(body.name);
        if (shouldUseMemoryStore()) {
          const exists = memoryStore.products.some((p) => p.slug === rawSlug);
          const uniqueSlug = exists ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
          let categoryName = String(body.categoryName || 'Fresh Produce');
          const categoryId = typeof body.categoryId === 'number' ? body.categoryId : null;
          if (categoryId) {
            const cat = memoryStore.categories.find((c) => c.id === categoryId);
            if (cat) categoryName = cat.name;
          }
          const now = new Date();
          const created = {
            id: memoryStore.nextId('products'),
            name: body.name.trim(),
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
            specifications: body.specifications && typeof body.specifications === 'object' ? body.specifications : {},
            availabilityStatus: String(body.availabilityStatus || 'In Season'),
            showPrice: Boolean(body.showPrice),
            priceText: String(body.priceText || ''),
            primaryImage: String(body.primaryImage || `botanical:${uniqueSlug}`),
            galleryImages: Array.isArray(body.galleryImages) ? body.galleryImages : [],
            imageAlt: String(body.imageAlt || `${body.name} export from India`),
            isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : true,
            isFeatured: Boolean(body.isFeatured),
            sortOrder: Number(body.sortOrder) || 0,
            seoTitle: String(body.seoTitle || `${body.name} Exporter from India | Addu Global`),
            seoDescription: String(body.seoDescription || body.shortDescription || ''),
            seoKeywords: String(body.seoKeywords || ''),
            canonicalUrl: String(body.canonicalUrl || `/products/${uniqueSlug}`),
            createdAt: now,
            updatedAt: now,
          };
          memoryStore.products.push(created);
          return res.status(201).json({ product: created });
        }
        const existingSlug = await db
          .select({ id: products.id })
          .from(products)
          .where(eq(products.slug, rawSlug))
          .limit(1);
        const uniqueSlug = existingSlug.length > 0 ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;

        let categoryName = String(body.categoryName || 'Fresh Produce');
        let categoryId: number | null =
          typeof body.categoryId === 'number' ? body.categoryId : null;
        if (categoryId) {
          const catRows = await db
            .select()
            .from(categories)
            .where(eq(categories.id, categoryId))
            .limit(1);
          if (catRows.length > 0) categoryName = catRows[0].name;
        }

        const inserted = await db
          .insert(products)
          .values({
            name: body.name.trim(),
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
              body.specifications && typeof body.specifications === 'object'
                ? body.specifications
                : {},
            availabilityStatus: String(body.availabilityStatus || 'In Season'),
            showPrice: Boolean(body.showPrice),
            priceText: String(body.priceText || ''),
            primaryImage: String(body.primaryImage || `botanical:${uniqueSlug}`),
            galleryImages: Array.isArray(body.galleryImages) ? body.galleryImages : [],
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

        res.status(201).json({ product: inserted[0] });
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
        if (shouldUseMemoryStore()) {
          memoryStore.ensureSeeded();
          const idx = memoryStore.products.findIndex((p) => p.id === id);
          if (idx === -1) return res.status(404).json({ error: 'Product not found.' });
          const cur = memoryStore.products[idx];
          let categoryName = body.categoryName ?? cur.categoryName;
          const categoryId =
            body.categoryId !== undefined && body.categoryId !== null
              ? Number(body.categoryId)
              : cur.categoryId;
          if (categoryId) {
            const cat = memoryStore.categories.find((c) => c.id === categoryId);
            if (cat) categoryName = cat.name;
          }
          const updatedItem = {
            ...cur,
            ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
            ...(body.slug !== undefined ? { slug: slugify(String(body.slug)) } : {}),
            ...(body.type !== undefined ? { type: body.type === 'vegetable' ? 'vegetable' : 'fruit' } : {}),
            categoryId,
            categoryName: String(categoryName),
            ...(body.shortDescription !== undefined ? { shortDescription: String(body.shortDescription) } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(body.originCountry !== undefined ? { originCountry: String(body.originCountry) } : {}),
            ...(body.originRegion !== undefined ? { originRegion: String(body.originRegion) } : {}),
            ...(Array.isArray(body.varieties) ? { varieties: body.varieties } : {}),
            ...(Array.isArray(body.packagingOptions) ? { packagingOptions: body.packagingOptions } : {}),
            ...(Array.isArray(body.exportDestinations) ? { exportDestinations: body.exportDestinations } : {}),
            ...(body.specifications && typeof body.specifications === 'object' ? { specifications: body.specifications } : {}),
            ...(body.availabilityStatus !== undefined ? { availabilityStatus: String(body.availabilityStatus) } : {}),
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
          };
          memoryStore.products[idx] = updatedItem;
          return res.json({ product: updatedItem });
        }

        let categoryName = body.categoryName;
        const categoryId =
          body.categoryId !== undefined && body.categoryId !== null
            ? Number(body.categoryId)
            : undefined;
        if (categoryId) {
          const catRows = await db
            .select()
            .from(categories)
            .where(eq(categories.id, categoryId))
            .limit(1);
          if (catRows.length > 0) categoryName = catRows[0].name;
        }

        const updated = await db
          .update(products)
          .set({
            ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
            ...(body.slug !== undefined ? { slug: slugify(String(body.slug)) } : {}),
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

        if (updated.length === 0) {
          return res.status(404).json({ error: 'Product not found.' });
        }
        res.json({ product: updated[0] });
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
        const id = Number(req.params.id);
        if (shouldUseMemoryStore()) {
          memoryStore.products = memoryStore.products.filter((p) => p.id !== id);
          return res.json({ deleted: true });
        }
        await db.delete(products).where(eq(products.id, id));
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
        if (shouldUseMemoryStore()) {
          for (const item of items) {
            if (typeof item.id === 'number' && typeof item.sortOrder === 'number') {
              const p = memoryStore.products.find((x) => x.id === item.id);
              if (p) {
                p.sortOrder = item.sortOrder;
                p.updatedAt = new Date();
              }
            }
          }
          return res.json({ ok: true });
        }
        for (const item of items) {
          if (typeof item.id === 'number' && typeof item.sortOrder === 'number') {
            await db
              .update(products)
              .set({ sortOrder: item.sortOrder, updatedAt: new Date() })
              .where(eq(products.id, item.id));
          }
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

        if (shouldUseMemoryStore()) {
          memoryStore.ensureSeeded();
          const catByName = new Map(memoryStore.categories.map((c) => [c.name.toLowerCase(), c]));
          let importedCount = 0;
          for (const row of rows) {
            const name = row['name'] || row['product name'];
            if (!name) continue;
            const slug = slugify(row['slug'] || name);
            const type = (row['type'] || '').toLowerCase() === 'vegetable' ? 'vegetable' : 'fruit';
            const catName = row['category'] || row['categoryname'] || (type === 'fruit' ? 'Tropical Fruits' : 'Fresh Vegetables');
            const cat = catByName.get(catName.toLowerCase());
            const varieties = (row['varieties'] || '').split('|').map((v) => v.trim()).filter(Boolean);
            const packagingOptions = (row['packaging'] || row['packagingoptions'] || '').split('|').map((v) => v.trim()).filter(Boolean);
            const exportDestinations = (row['destinations'] || row['exportdestinations'] || 'Dubai, UAE').split('|').map((v) => v.trim()).filter(Boolean);
            const existing = memoryStore.products.find((p) => p.slug === slug);
            if (existing) {
              existing.name = name;
              existing.shortDescription = row['shortdescription'] || row['description'] || `${name} sourced from India.`;
              existing.updatedAt = new Date();
            } else {
              const now = new Date();
              memoryStore.products.push({
                id: memoryStore.nextId('products'),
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
                specifications: { 'Transit Mode': row['transit'] || 'Air & Sea Freight' },
                availabilityStatus: row['availability'] || 'In Season',
                showPrice: false,
                priceText: '',
                primaryImage: `botanical:${slug}`,
                galleryImages: [],
                imageAlt: `${name} export produce from India`,
                isPublished: (row['published'] || 'true').toLowerCase() !== 'false',
                isFeatured: false,
                sortOrder: 0,
                seoTitle: `${name} | Addu Global`,
                seoDescription: '',
                seoKeywords: '',
                canonicalUrl: `/products/${slug}`,
                createdAt: now,
                updatedAt: now,
              });
            }
            importedCount++;
          }
          return res.json({ importedCount });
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
              primaryImage: `botanical:${slug}`,
              galleryImages: [],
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
      const allProducts = shouldUseMemoryStore()
        ? [...memoryStore.products].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
        : await db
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
        if (shouldUseMemoryStore()) {
          const created = {
            id: memoryStore.nextId('categories'),
            name: String(body.name).trim(),
            slug,
            type: body.type === 'vegetable' ? 'vegetable' : 'fruit',
            description: String(body.description || ''),
            sortOrder: Number(body.sortOrder) || 0,
            isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
            seoTitle: String(body.seoTitle || ''),
            seoDescription: String(body.seoDescription || ''),
            createdAt: new Date(),
          };
          memoryStore.categories.push(created);
          return res.status(201).json({ category: created });
        }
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
        if (shouldUseMemoryStore()) {
          const cat = memoryStore.categories.find((c) => c.id === id);
          if (!cat) return res.status(404).json({ error: 'Category not found' });
          if (body.name !== undefined) cat.name = String(body.name).trim();
          if (body.description !== undefined) cat.description = String(body.description);
          if (body.sortOrder !== undefined) cat.sortOrder = Number(body.sortOrder);
          if (body.isActive !== undefined) cat.isActive = Boolean(body.isActive);
          if (body.seoTitle !== undefined) cat.seoTitle = String(body.seoTitle);
          if (body.seoDescription !== undefined) cat.seoDescription = String(body.seoDescription);
          if (body.name) {
            for (const p of memoryStore.products) {
              if (p.categoryId === id) p.categoryName = cat.name;
            }
          }
          return res.json({ category: cat });
        }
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
        if (shouldUseMemoryStore()) {
          memoryStore.categories = memoryStore.categories.filter((c) => c.id !== id);
          return res.json({ deleted: true });
        }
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

        if (shouldUseMemoryStore()) {
          const enq = memoryStore.enquiries.find((e) => e.id === id);
          if (!enq) return res.status(404).json({ error: 'Enquiry not found.' });
          if (nextStatus) enq.status = nextStatus;
          if (body.internalNotes !== undefined) enq.internalNotes = String(body.internalNotes);
          if (body.followUpDate !== undefined) enq.followUpDate = String(body.followUpDate);
          if (body.isRead !== undefined) enq.isRead = Boolean(body.isRead);
          enq.updatedAt = new Date();
          return res.json({ enquiry: enq });
        }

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
        if (shouldUseMemoryStore()) {
          memoryStore.enquiries = memoryStore.enquiries.filter((e) => e.id !== id);
          return res.json({ deleted: true });
        }
        await db.delete(enquiries).where(eq(enquiries.id, id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete enquiry' });
      }
    }
  );

  app.get('/api/admin/enquiries/export-csv', requireAuth, async (_req, res) => {
    try {
      const all = shouldUseMemoryStore()
        ? [...memoryStore.enquiries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        : await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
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

        if (shouldUseMemoryStore()) {
          memoryStore.ensureSeeded();
          memoryStore.settings[sectionKey] = payload;
          return res.json({
            setting: { sectionKey, data: payload, updatedAt: new Date() },
          });
        }

        const updated = await db
          .insert(siteSettings)
          .values({
            sectionKey,
            data: payload,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: siteSettings.sectionKey,
            set: {
              data: payload,
              updatedAt: new Date(),
            },
          })
          .returning();

        res.json({ setting: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to save settings' });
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

        const url = `/uploads/${req.file.filename}`;
        const altText = String(req.body?.altText || req.file.originalname || 'Addu Global produce image');
        if (shouldUseMemoryStore()) {
          const asset = {
            id: memoryStore.nextId('mediaAssets'),
            filename: req.file.filename,
            url,
            mimeType: req.file.mimetype,
            sizeBytes: req.file.size,
            altText,
            createdAt: new Date(),
          };
          memoryStore.mediaAssets.unshift(asset);
          return res.status(201).json({ asset });
        }
        const inserted = await db
          .insert(mediaAssets)
          .values({
            filename: req.file.filename,
            url,
            mimeType: req.file.mimetype,
            sizeBytes: req.file.size,
            altText,
          })
          .returning();

        res.status(201).json({ asset: inserted[0] });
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
        if (shouldUseMemoryStore()) {
          const idx = memoryStore.mediaAssets.findIndex((m) => m.id === id);
          if (idx !== -1) {
            const filename = path.basename(memoryStore.mediaAssets[idx].filename);
            const resolved = path.resolve(UPLOADS_DIR, filename);
            if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
              fs.unlinkSync(resolved);
            }
            memoryStore.mediaAssets.splice(idx, 1);
          }
          return res.json({ deleted: true });
        }
        const existing = await db.select().from(mediaAssets).where(eq(mediaAssets.id, id)).limit(1);
        if (existing.length > 0) {
          const filename = path.basename(existing[0].filename);
          const resolved = path.resolve(UPLOADS_DIR, filename);
          if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
            fs.unlinkSync(resolved);
          }
          await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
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

        if (shouldUseMemoryStore()) {
          const saved = {
            id: memoryStore.nextId('researchLogs'),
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
            convertedProductId: null,
            convertedBlogId: null,
            createdAt: new Date(),
          };
          memoryStore.researchLogs.unshift(saved);
          return res.status(201).json({ research: saved });
        }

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
        if (shouldUseMemoryStore()) {
          const log = memoryStore.researchLogs.find((r) => r.id === id);
          if (!log) return res.status(404).json({ error: 'Research log not found.' });
          const ext = (log.extractedProduct || {}) as Record<string, any>;
          const name = String(ext.name || 'Draft Export Product');
          const type = ext.type === 'vegetable' ? 'vegetable' : 'fruit';
          const slug = `${slugify(name)}-draft-${Date.now().toString().slice(-4)}`;
          const matchedCat =
            memoryStore.categories.find(
              (c) => c.type === type && c.name.toLowerCase() === String(ext.categoryHint || '').toLowerCase()
            ) || memoryStore.categories.find((c) => c.type === type);
          const now = new Date();
          const created = {
            id: memoryStore.nextId('products'),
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
            packagingOptions: Array.isArray(ext.packagingOptions) ? ext.packagingOptions : ['Ventilated Export Carton'],
            exportDestinations: Array.isArray(ext.exportDestinations) ? ext.exportDestinations : ['Dubai, UAE'],
            specifications: ext.specifications && typeof ext.specifications === 'object' ? ext.specifications : { 'Verification Status': 'Draft — Review before publishing' },
            availabilityStatus: 'In Season',
            showPrice: false,
            priceText: '',
            primaryImage: `botanical:${slugify(name)}`,
            galleryImages: [],
            imageAlt: `${name} export from India`,
            isPublished: false,
            isFeatured: false,
            sortOrder: 0,
            seoTitle: log.seoTitle || `${name} | Addu Global`,
            seoDescription: log.seoDescription || '',
            seoKeywords: (log.keywords || []).join(', '),
            canonicalUrl: `/products/${slug}`,
            createdAt: now,
            updatedAt: now,
          };
          memoryStore.products.push(created);
          log.convertedProductId = created.id;
          return res.status(201).json({ product: created });
        }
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
            primaryImage: `botanical:${slugify(name)}`,
            galleryImages: [],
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
        if (shouldUseMemoryStore()) {
          const log = memoryStore.researchLogs.find((r) => r.id === id);
          if (!log) return res.status(404).json({ error: 'Research log not found.' });
          const ext = (log.extractedProduct || {}) as Record<string, any>;
          const title = ext.name ? `${ext.name}: International Export Market Guide` : 'Indian Fresh Produce Export Brief';
          const slug = `${slugify(title)}-draft-${Date.now().toString().slice(-4)}`;
          const factsText = (log.verifiedFacts || []).map((f) => `- ${f}`).join('\n');
          const draftBody = `${log.summary}\n\nKey Grounded Trade Observations:\n${factsText}\n\n${ext.description || ''}\n\n(Editorial Note: Draft generated from research log — verify facts, sourcing season, and formatting before publishing.)`;
          const now = new Date();
          const created = {
            id: memoryStore.nextId('blogs'),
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
            createdAt: now,
            updatedAt: now,
          };
          memoryStore.blogs.unshift(created);
          log.convertedBlogId = created.id;
          return res.status(201).json({ blog: created });
        }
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
        if (shouldUseMemoryStore()) {
          const exists = memoryStore.blogs.some((x) => x.slug === rawSlug);
          const slug = exists ? `${rawSlug}-${Date.now().toString().slice(-4)}` : rawSlug;
          const now = new Date();
          const created = {
            id: memoryStore.nextId('blogs'),
            title: String(b.title).trim(),
            slug,
            excerpt: String(b.excerpt || b.content || b.title).slice(0, 260),
            content: String(b.content || b.excerpt || ''),
            category: String(b.category || 'Export Insights'),
            coverImage: String(b.coverImage || '/src/assets/images/blog_mango_dubai_1796298157092.jpg'),
            imageAlt: String(b.imageAlt || b.title),
            authorName: String(b.authorName || 'Addu Global Export Desk'),
            readTime: String(b.readTime || '4 min read'),
            isPublished: b.isPublished !== undefined ? Boolean(b.isPublished) : false,
            seoTitle: String(b.seoTitle || `${b.title} | Addu Global`),
            seoDescription: String(b.seoDescription || b.excerpt || ''),
            seoKeywords: String(b.seoKeywords || ''),
            createdAt: now,
            updatedAt: now,
          };
          memoryStore.blogs.unshift(created);
          return res.status(201).json({ blog: created });
        }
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
        if (shouldUseMemoryStore()) {
          const item = memoryStore.blogs.find((x) => x.id === id);
          if (!item) return res.status(404).json({ error: 'Article not found.' });
          if (b.title !== undefined) item.title = String(b.title).trim();
          if (b.slug !== undefined) item.slug = slugify(String(b.slug));
          if (b.excerpt !== undefined) item.excerpt = String(b.excerpt);
          if (b.content !== undefined) item.content = String(b.content);
          if (b.category !== undefined) item.category = String(b.category);
          if (b.coverImage !== undefined) item.coverImage = String(b.coverImage);
          if (b.imageAlt !== undefined) item.imageAlt = String(b.imageAlt);
          if (b.authorName !== undefined) item.authorName = String(b.authorName);
          if (b.readTime !== undefined) item.readTime = String(b.readTime);
          if (b.isPublished !== undefined) item.isPublished = Boolean(b.isPublished);
          if (b.seoTitle !== undefined) item.seoTitle = String(b.seoTitle);
          if (b.seoDescription !== undefined) item.seoDescription = String(b.seoDescription);
          if (b.seoKeywords !== undefined) item.seoKeywords = String(b.seoKeywords);
          item.updatedAt = new Date();
          return res.json({ blog: item });
        }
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
        const id = Number(req.params.id);
        if (shouldUseMemoryStore()) {
          memoryStore.blogs = memoryStore.blogs.filter((b) => b.id !== id);
          return res.json({ deleted: true });
        }
        await db.delete(blogs).where(eq(blogs.id, id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete article' });
      }
    }
  );

  // Export Gallery CMS
  app.post(
    '/api/admin/gallery',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const g = req.body || {};
        if (!g.title || !g.imageUrl) {
          return res.status(400).json({ error: 'Title and image URL are required.' });
        }
        if (shouldUseMemoryStore()) {
          const created = {
            id: memoryStore.nextId('galleryItems'),
            title: String(g.title).trim(),
            category: String(g.category || 'Export Showcase'),
            caption: String(g.caption || ''),
            imageUrl: String(g.imageUrl).trim(),
            imageAlt: String(g.imageAlt || g.title),
            sortOrder: Number(g.sortOrder) || 0,
            isPublished: g.isPublished !== undefined ? Boolean(g.isPublished) : true,
            createdAt: new Date(),
          };
          memoryStore.galleryItems.push(created);
          return res.status(201).json({ item: created });
        }
        const inserted = await db
          .insert(galleryItems)
          .values({
            title: String(g.title).trim(),
            category: String(g.category || 'Export Showcase'),
            caption: String(g.caption || ''),
            imageUrl: String(g.imageUrl).trim(),
            imageAlt: String(g.imageAlt || g.title),
            sortOrder: Number(g.sortOrder) || 0,
            isPublished: g.isPublished !== undefined ? Boolean(g.isPublished) : true,
          })
          .returning();
        res.status(201).json({ item: inserted[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to create gallery item' });
      }
    }
  );

  app.put(
    '/api/admin/gallery/:id',
    requireAuth,
    requireRole(['super_admin', 'admin', 'editor']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        const g = req.body || {};
        if (shouldUseMemoryStore()) {
          const item = memoryStore.galleryItems.find((x) => x.id === id);
          if (!item) return res.status(404).json({ error: 'Gallery item not found.' });
          if (g.title !== undefined) item.title = String(g.title).trim();
          if (g.category !== undefined) item.category = String(g.category);
          if (g.caption !== undefined) item.caption = String(g.caption);
          if (g.imageUrl !== undefined) item.imageUrl = String(g.imageUrl);
          if (g.imageAlt !== undefined) item.imageAlt = String(g.imageAlt);
          if (g.sortOrder !== undefined) item.sortOrder = Number(g.sortOrder);
          if (g.isPublished !== undefined) item.isPublished = Boolean(g.isPublished);
          return res.json({ item });
        }
        const updated = await db
          .update(galleryItems)
          .set({
            ...(g.title !== undefined ? { title: String(g.title).trim() } : {}),
            ...(g.category !== undefined ? { category: String(g.category) } : {}),
            ...(g.caption !== undefined ? { caption: String(g.caption) } : {}),
            ...(g.imageUrl !== undefined ? { imageUrl: String(g.imageUrl) } : {}),
            ...(g.imageAlt !== undefined ? { imageAlt: String(g.imageAlt) } : {}),
            ...(g.sortOrder !== undefined ? { sortOrder: Number(g.sortOrder) } : {}),
            ...(g.isPublished !== undefined ? { isPublished: Boolean(g.isPublished) } : {}),
          })
          .where(eq(galleryItems.id, id))
          .returning();
        res.json({ item: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update gallery item' });
      }
    }
  );

  app.delete(
    '/api/admin/gallery/:id',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const id = Number(req.params.id);
        if (shouldUseMemoryStore()) {
          memoryStore.galleryItems = memoryStore.galleryItems.filter((x) => x.id !== id);
          return res.json({ deleted: true });
        }
        await db.delete(galleryItems).where(eq(galleryItems.id, id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete gallery item' });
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
        if (shouldUseMemoryStore()) {
          const created = {
            id: memoryStore.nextId('testimonials'),
            clientName: String(t.clientName).trim(),
            role: String(t.role || ''),
            company: String(t.company).trim(),
            country: String(t.country || ''),
            quote: String(t.quote).trim(),
            isVerified: Boolean(t.isVerified),
            isPublished: Boolean(t.isPublished),
            createdAt: new Date(),
          };
          memoryStore.testimonials.unshift(created);
          return res.status(201).json({ testimonial: created });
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
        const id = Number(req.params.id);
        const t = req.body || {};
        if (shouldUseMemoryStore()) {
          const item = memoryStore.testimonials.find((x) => x.id === id);
          if (!item) return res.status(404).json({ error: 'Testimonial not found.' });
          if (t.isVerified !== undefined) item.isVerified = Boolean(t.isVerified);
          if (t.isPublished !== undefined) item.isPublished = Boolean(t.isPublished);
          return res.json({ testimonial: item });
        }
        const updated = await db
          .update(testimonials)
          .set({
            ...(t.isVerified !== undefined ? { isVerified: Boolean(t.isVerified) } : {}),
            ...(t.isPublished !== undefined ? { isPublished: Boolean(t.isPublished) } : {}),
          })
          .where(eq(testimonials.id, id))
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
        const id = Number(req.params.id);
        if (shouldUseMemoryStore()) {
          memoryStore.testimonials = memoryStore.testimonials.filter((x) => x.id !== id);
          return res.json({ deleted: true });
        }
        await db.delete(testimonials).where(eq(testimonials.id, id));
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

        if (shouldUseMemoryStore()) {
          const now = new Date();
          const created = {
            id: memoryStore.nextId('heroBanners'),
            eyebrow: String(b.eyebrow ?? 'WELCOME TO ADDU GLOBAL').trim(),
            headline: String(b.headline).trim(),
            supportingHeadline: String(b.supportingHeadline ?? 'FRESH FRUITS & VEGETABLES EXPORT FROM INDIA').trim(),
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
            createdAt: now,
            updatedAt: now,
          };
          memoryStore.heroBanners.push(created);
          return res.status(201).json({ banner: created });
        }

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

        if (shouldUseMemoryStore()) {
          const banner = memoryStore.heroBanners.find((x) => x.id === id);
          if (!banner) return res.status(404).json({ error: 'Hero banner not found.' });
          if (b.eyebrow !== undefined) banner.eyebrow = String(b.eyebrow).trim();
          if (b.headline !== undefined) banner.headline = String(b.headline).trim();
          if (b.supportingHeadline !== undefined) banner.supportingHeadline = String(b.supportingHeadline).trim();
          if (b.description !== undefined) banner.description = String(b.description).trim();
          if (b.serviceLabel !== undefined) banner.serviceLabel = String(b.serviceLabel).trim();
          if (b.corridorLabel !== undefined) banner.corridorLabel = String(b.corridorLabel).trim();
          if (b.desktopImage !== undefined) banner.desktopImage = String(b.desktopImage).trim();
          if (b.mobileImage !== undefined) banner.mobileImage = String(b.mobileImage).trim();
          if (b.imagePosition !== undefined) banner.imagePosition = String(b.imagePosition).trim();
          if (overlayOpacity !== undefined) banner.overlayOpacity = overlayOpacity;
          if (b.overlayColor !== undefined) banner.overlayColor = String(b.overlayColor).trim();
          if (b.primaryCtaText !== undefined) banner.primaryCtaText = String(b.primaryCtaText).trim();
          if (b.primaryCtaUrl !== undefined) banner.primaryCtaUrl = String(b.primaryCtaUrl).trim();
          if (b.secondaryCtaText !== undefined) banner.secondaryCtaText = String(b.secondaryCtaText).trim();
          if (b.secondaryCtaUrl !== undefined) banner.secondaryCtaUrl = String(b.secondaryCtaUrl).trim();
          if (b.whatsappNumber !== undefined) banner.whatsappNumber = String(b.whatsappNumber).trim();
          if (status !== undefined) banner.status = status;
          if (b.isEnabled !== undefined) banner.isEnabled = Boolean(b.isEnabled);
          if (b.sortOrder !== undefined) banner.sortOrder = Number(b.sortOrder);
          banner.updatedAt = new Date();
          return res.json({ banner });
        }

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
        if (shouldUseMemoryStore()) {
          for (const item of items) {
            if (typeof item.id === 'number' && typeof item.sortOrder === 'number') {
              const b = memoryStore.heroBanners.find((x) => x.id === item.id);
              if (b) {
                b.sortOrder = item.sortOrder;
                b.updatedAt = new Date();
              }
            }
          }
          return res.json({ ok: true });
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
        const id = Number(req.params.id);
        if (shouldUseMemoryStore()) {
          memoryStore.heroBanners = memoryStore.heroBanners.filter((x) => x.id !== id);
          return res.json({ deleted: true });
        }
        await db.delete(heroBanners).where(eq(heroBanners.id, id));
        res.json({ deleted: true });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to delete hero banner' });
      }
    }
  );

  // Users & Permissions
  app.post(
    '/api/admin/users',
    requireAuth,
    requireRole(['super_admin', 'admin']),
    async (req, res) => {
      try {
        const email = String(req.body?.email || '').trim().toLowerCase();
        const displayName = String(req.body?.displayName || '').trim();
        const role = ['super_admin', 'admin', 'editor', 'viewer'].includes(req.body?.role)
          ? String(req.body.role)
          : 'editor';

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return res.status(400).json({ error: 'Valid email is required.' });
        }

        if (shouldUseMemoryStore()) {
          const now = new Date();
          const created = {
            id: memoryStore.nextId('users'),
            uid: `pending-${crypto.randomUUID()}`,
            email,
            displayName,
            role,
            isActive: true,
            createdAt: now,
            updatedAt: now,
          };
          memoryStore.users.push(created);
          return res.status(201).json({ user: created });
        }

        const inserted = await db
          .insert(users)
          .values({
            uid: `pending-${crypto.randomUUID()}`,
            email,
            displayName,
            role,
            isActive: true,
          })
          .returning();

        res.status(201).json({ user: inserted[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to add user' });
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
        const body = req.body || {};
        const role = ['super_admin', 'admin', 'editor', 'viewer'].includes(body.role)
          ? String(body.role)
          : undefined;

        if (shouldUseMemoryStore()) {
          const user = memoryStore.users.find((u) => u.id === id);
          if (!user) return res.status(404).json({ error: 'User not found.' });
          if (role) user.role = role;
          if (body.isActive !== undefined) user.isActive = Boolean(body.isActive);
          if (body.displayName !== undefined) user.displayName = String(body.displayName);
          user.updatedAt = new Date();
          return res.json({ user });
        }

        const updated = await db
          .update(users)
          .set({
            ...(role ? { role } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.displayName !== undefined ? { displayName: String(body.displayName) } : {}),
            updatedAt: new Date(),
          })
          .where(eq(users.id, id))
          .returning();

        res.json({ user: updated[0] });
      } catch (error: any) {
        res.status(500).json({ error: error.message || 'Failed to update user permissions' });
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
        const data = await getAllAdminData();
        const payload = {
          exportedAt: new Date().toISOString(),
          brand: 'ADDU GLOBAL',
          banners: data.banners,
          categories: data.categories,
          products: data.products,
          blogs: data.blogs,
          gallery: data.gallery,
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

  // ---------------------------------------------------------------------------
  // VITE DEV MIDDLEWARE OR PRODUCTION STATIC SERVING
  // ---------------------------------------------------------------------------
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        return next();
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Error handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Addu Global server listening on port ${PORT}`);
  });
}

startServer();
