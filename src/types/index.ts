export interface Category {
  id: number;
  name: string;
  slug: string;
  type: 'fruit' | 'vegetable';
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  type: 'fruit' | 'vegetable';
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
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogPost {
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
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export interface Testimonial {
  id: number;
  clientName: string;
  role: string;
  company: string;
  country: string;
  quote: string;
  isVerified: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface Enquiry {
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
  status: 'New' | 'Contacted' | 'Quoted' | 'Negotiation' | 'Converted' | 'Closed';
  internalNotes: string | null;
  followUpDate: string | null;
  source: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResearchLog {
  id: number;
  prompt: string;
  summary: string;
  verifiedFacts: string[];
  aiSuggestions: string[];
  extractedProduct: Record<string, any>;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  sources: Array<{ title: string; uri: string }>;
  createdByUid: string | null;
  convertedProductId: number | null;
  convertedBlogId?: number | null;
  createdAt: string;
}

export interface MediaAsset {
  id: number;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string | null;
  createdAt: string;
}

export interface AdminUser {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: 'super_admin' | 'admin' | 'editor' | 'viewer';
  isActive: boolean;
  createdAt: string;
}

export interface MarketDestination {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  mapX: number;
  mapY: number;
  transitSummary: string;
  statusNote: string;
  keyProducts: string[];
}

export interface HomepageSectionConfig {
  key: string;
  label: string;
  visible: boolean;
  type: 'builtin' | 'custom';
  eyebrow?: string;
  heading?: string;
  body?: string;
  image?: string;
  ctaText?: string;
  ctaLink?: string;
}

export interface HeroBanner {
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
  status: 'published' | 'draft';
  isEnabled: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface HeroConfigSettings {
  bannersEnabled?: boolean;
  autoSlide?: boolean;
  slideIntervalSeconds?: number;
  showArrows?: boolean;
  showDots?: boolean;
}

export interface SiteSettingsMap {
  heroConfig?: HeroConfigSettings;
  hero?: {
    badge?: string;
    headline?: string;
    subheadline?: string;
    highlights?: string[];
    primaryCtaText?: string;
    primaryCtaLink?: string;
    secondaryCtaText?: string;
    secondaryCtaLink?: string;
    whatsappCtaText?: string;
    corridorOrigin?: string;
    corridorDestination?: string;
    slides?: Array<{ image: string; caption: string }>;
  };
  about?: {
    eyebrow?: string;
    title?: string;
    lead?: string;
    body?: string;
    image?: string;
    missionTitle?: string;
    missionText?: string;
    visionTitle?: string;
    visionText?: string;
    missionHeading?: string;
    missionImage1?: string;
    missionImage2?: string;
    pillars?: Array<{ title: string; text: string }>;
  };
  advantages?: {
    eyebrow?: string;
    heading?: string;
    subheading?: string;
    cards?: Array<{
      number: string;
      title: string;
      description: string;
      image: string;
      icon: string;
    }>;
  };
  features?: {
    eyebrow?: string;
    heading?: string;
    subheading?: string;
    items?: Array<{ number: string; title: string; description: string }>;
  };
  markets?: {
    eyebrow?: string;
    heading?: string;
    subheading?: string;
    primaryMarketNote?: string;
    destinations?: MarketDestination[];
  };
  process?: {
    eyebrow?: string;
    heading?: string;
    subheading?: string;
    steps?: Array<{
      step: string;
      title: string;
      description: string;
      image: string;
    }>;
  };
  quality?: {
    heading?: string;
    subheading?: string;
    image?: string;
    stages?: Array<{ step: string; title: string; description: string }>;
  };
  contact?: {
    companyName?: string;
    tagline?: string;
    supportingTagline?: string;
    locationTitle?: string;
    addressLine?: string;
    phone?: string;
    email?: string;
    whatsappNumber?: string;
    businessHours?: string;
    latitude?: number;
    longitude?: number;
    mapZoom?: number;
    directionsUrl?: string;
    embedUrl?: string;
    useCustomEmbed?: boolean;
  };
  whatsapp?: {
    enabled?: boolean;
    businessName?: string;
    whatsappNumber?: string;
    greeting?: string;
    cloudApiEnabled?: boolean;
  };
  seo?: {
    siteTitle?: string;
    metaDescription?: string;
    keywords?: string;
    ogImage?: string;
    canonicalBase?: string;
    organizationName?: string;
    organizationLocation?: string;
    robotsTxt?: string;
  };
  footer?: {
    tagline?: string;
    copyrightText?: string;
    tickerText?: string;
    linkedinUrl?: string;
    instagramUrl?: string;
    facebookUrl?: string;
  };
  layout?: {
    sectionOrder?: HomepageSectionConfig[];
  };
  [key: string]: any;
}
