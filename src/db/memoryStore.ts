import {
  SEED_BLOGS,
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_HERO_BANNERS,
  SEED_PRODUCTS,
  SEED_SITE_SETTINGS,
} from './seedData.ts';

export interface MemoryUser {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
  permissions: string[];
  passwordHash: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryLoginActivity {
  id: number;
  userId: number | null;
  email: string;
  status: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

export interface MemoryCategory {
  id: number;
  name: string;
  slug: string;
  type: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: Date;
}

export interface MemoryProduct {
  id: number;
  name: string;
  slug: string;
  type: string;
  categoryId: number | null;
  categoryName: string;
  shortDescription: string;
  description: string;
  originCountry: string;
  originRegion: string;
  varieties: string[];
  packagingOptions: string[];
  exportDestinations: string[];
  specifications: Record<string, string>;
  availabilityStatus: string;
  showPrice: boolean;
  priceText: string | null;
  primaryImage: string;
  galleryImages: string[];
  imageAlt: string;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
  canonicalUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryEnquiry {
  id: number;
  fullName: string;
  companyName: string;
  email: string;
  whatsappNumber: string;
  country: string;
  productId: number | null;
  productName: string;
  requiredQuantity: string;
  packagingPreference: string;
  message: string | null;
  status: string;
  internalNotes: string | null;
  followUpDate: string | null;
  source: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryResearchLog {
  id: number;
  prompt: string;
  summary: string;
  verifiedFacts: string[];
  aiSuggestions: string[];
  extractedProduct: Record<string, unknown>;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  sources: Array<{ title: string; uri: string }>;
  createdByUid: string | null;
  convertedProductId: number | null;
  convertedBlogId: number | null;
  createdAt: Date;
}

export interface MemoryMediaAsset {
  id: number;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string | null;
  createdAt: Date;
}

export interface MemoryBlog {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  imageAlt: string;
  authorName: string;
  readTime: string;
  isPublished: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryGalleryItem {
  id: number;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
}

export interface MemoryTestimonial {
  id: number;
  clientName: string;
  role: string;
  company: string;
  country: string;
  quote: string;
  isVerified: boolean;
  isPublished: boolean;
  createdAt: Date;
}

export interface MemoryNewsletterSubscriber {
  id: number;
  email: string;
  createdAt: Date;
}

export interface MemoryHeroBanner {
  id: number;
  eyebrow: string;
  headline: string;
  supportingHeadline: string;
  description: string;
  serviceLabel: string;
  corridorLabel: string;
  desktopImage: string;
  mobileImage: string;
  imagePosition: string;
  overlayOpacity: number;
  overlayColor: string;
  primaryCtaText: string;
  primaryCtaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  whatsappNumber: string;
  status: string;
  isEnabled: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

class InMemoryStore {
  private initialized = false;
  private nextIds = {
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
    heroBanners: 1,
  };

  users: MemoryUser[] = [];
  loginActivity: MemoryLoginActivity[] = [];
  categories: MemoryCategory[] = [];
  products: MemoryProduct[] = [];
  enquiries: MemoryEnquiry[] = [];
  settings: Record<string, Record<string, unknown>> = {};
  researchLogs: MemoryResearchLog[] = [];
  mediaAssets: MemoryMediaAsset[] = [];
  blogs: MemoryBlog[] = [];
  galleryItems: MemoryGalleryItem[] = [];
  testimonials: MemoryTestimonial[] = [];
  newsletterSubscribers: MemoryNewsletterSubscriber[] = [];
  heroBanners: MemoryHeroBanner[] = [];

  ensureSeeded() {
    if (this.initialized) return;
    this.initialized = true;
    const now = new Date();

    const catMap = new Map<string, { id: number; name: string }>();
    for (const c of SEED_CATEGORIES) {
      const item: MemoryCategory = {
        id: this.nextIds.categories++,
        name: c.name,
        slug: c.slug,
        type: c.type,
        description: c.description || '',
        sortOrder: c.sortOrder ?? 0,
        isActive: true,
        seoTitle: c.seoTitle || '',
        seoDescription: c.seoDescription || '',
        createdAt: now,
      };
      this.categories.push(item);
      catMap.set(item.slug, { id: item.id, name: item.name });
    }

    for (const p of SEED_PRODUCTS) {
      const cat = catMap.get(p.categorySlug);
      const specs = Object.fromEntries(
        Object.entries(p.specifications).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string'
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
        priceText: '',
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
        updatedAt: now,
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
        updatedAt: now,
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
        createdAt: now,
      });
    }

    for (const hb of SEED_HERO_BANNERS) {
      this.heroBanners.push({
        id: this.nextIds.heroBanners++,
        ...hb,
        createdAt: now,
        updatedAt: now,
      });
    }

    this.settings = JSON.parse(JSON.stringify(SEED_SITE_SETTINGS));
  }

  nextId(key: keyof typeof this.nextIds): number {
    return this.nextIds[key]++;
  }
}

export const memoryStore = new InMemoryStore();
