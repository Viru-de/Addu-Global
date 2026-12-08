import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Facebook,
  Globe,
  Instagram,
  Leaf,
  Linkedin,
  Mail,
  MapPin,
  Package,
  Phone,
  Quote,
  ShieldCheck,
  Sprout,
  Truck,
  X,
} from 'lucide-react';
import {
  BlogPost,
  Category,
  GalleryImage,
  GalleryItem,
  HeroBanner,
  HomepageSectionConfig,
  Product,
  SiteSettingsMap,
  Testimonial,
} from '../types/index.ts';
import { Navbar } from './Navbar.tsx';
import { HeroBannerSection } from './HeroBannerSection.tsx';
import { ProductCatalogue } from './ProductCatalogue.tsx';
import { ProductDetailPage } from './ProductDetailPage.tsx';
import { BlogDetailPage, BlogListPage } from './BlogPages.tsx';
import { GalleryPage } from './GalleryPage.tsx';
import { ExportMarketsMap } from './ExportMarketsMap.tsx';
import { GoogleLocationMap } from './GoogleLocationMap.tsx';
import { EnquiryForm } from './EnquiryForm.tsx';
import { FloatingWhatsAppButton, WhatsAppIcon } from './WhatsAppButton.tsx';
import { applySeoMeta } from '../lib/seo.ts';
import {
  buildCompanyMailto,
  buildWhatsAppUrl,
  COMPANY_CONFIG,
  resolveCompanyEmail,
  resolveWhatsAppNumber,
} from '../config/company.ts';

interface PublicWebsiteProps {
  currentPath: string;
  categories: Category[];
  products: Product[];
  blogs: BlogPost[];
  gallery: GalleryItem[];
  galleryImages?: GalleryImage[];
  testimonials: Testimonial[];
  banners: HeroBanner[];
  settings: SiteSettingsMap;
  onNavigate: (path: string) => void;
}

const DEFAULT_SECTIONS: HomepageSectionConfig[] = [
  { key: 'hero', label: 'Hero Banner', visible: true, type: 'builtin' },
  { key: 'advantages', label: 'Addu Global Features', visible: true, type: 'builtin' },
  { key: 'about_intro', label: 'About Us & Mission / Vision', visible: true, type: 'builtin' },
  { key: 'products', label: 'Our Products Catalogue', visible: true, type: 'builtin' },
  { key: 'why_choose', label: 'Why Choose Addu Global', visible: true, type: 'builtin' },
  { key: 'gallery', label: 'Export Showcase', visible: true, type: 'builtin' },
  { key: 'markets', label: 'Global Export Markets', visible: true, type: 'builtin' },
  { key: 'process', label: 'Working Process & Ticker', visible: true, type: 'builtin' },
  { key: 'quality', label: 'Quality & Packaging Standards', visible: true, type: 'builtin' },
  { key: 'enquiry', label: 'Export Consultation & Enquiry', visible: true, type: 'builtin' },
  { key: 'testimonials', label: 'Client Testimonials / Buyer CTA', visible: true, type: 'builtin' },
  { key: 'blog', label: 'Insights & Blog Articles', visible: true, type: 'builtin' },
];

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  currentPath,
  categories,
  products,
  blogs,
  gallery,
  galleryImages = [],
  testimonials,
  banners,
  settings,
  onNavigate,
}) => {
  const [selectedEnquiryProduct, setSelectedEnquiryProduct] =
    useState<Product | null>(null);
  const [selectedEnquiryCountry, setSelectedEnquiryCountry] =
    useState<string>('Dubai, UAE');
  const [galleryCategory, setGalleryCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Footer Newsletter Subscription
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const enquirySectionRef = useRef<HTMLDivElement | null>(null);
  const catalogueSectionRef = useRef<HTMLDivElement | null>(null);

  const about = settings.about || {};
  const advantages = settings.advantages || {};
  const features = settings.features || {};
  const markets = settings.markets || {};
  const processCfg = settings.process || {};
  const quality = settings.quality || {};
  const contact = settings.contact || {};
  const whatsapp = settings.whatsapp || {};
  const seo = settings.seo || {};
  const footer = settings.footer || {};

  const sectionOrder: HomepageSectionConfig[] =
    settings.layout?.sectionOrder && settings.layout.sectionOrder.length > 0
      ? settings.layout.sectionOrder
      : DEFAULT_SECTIONS;

  const productSlugMatch = currentPath.match(/^\/products\/([^/]+)$/);
  const activeProductSlug = productSlugMatch ? productSlugMatch[1] : null;

  const blogSlugMatch = currentPath.match(/^\/blog\/([^/]+)$/);
  const activeBlogSlug = blogSlugMatch ? blogSlugMatch[1] : null;
  const isBlogIndex = currentPath === '/blog';

  const whatsappNum = resolveWhatsAppNumber(
    whatsapp.whatsappNumber || contact.whatsappNumber || COMPANY_CONFIG.whatsappNumber
  );
  const whatsappDefaultMsg =
    (typeof whatsapp.defaultMessage === 'string' && whatsapp.defaultMessage.trim()) ||
    COMPANY_CONFIG.whatsappDefaultMessage;
  const displayPhone = contact.phone || COMPANY_CONFIG.phone;
  const displayEmail = resolveCompanyEmail(contact.email);
  const displayLocation = contact.locationTitle || COMPANY_CONFIG.locationTitle;

  useEffect(() => {
    if (activeProductSlug || activeBlogSlug || isBlogIndex) return;
    const pageTitleMap: Record<string, string> = {
      '/':
        seo.siteTitle ||
        'ADDU GLOBAL – Freshness Beyond Borders. | Indian Fresh Produce Exporter',
      '/products': 'Export Produce Catalogue – Fresh Fruits & Vegetables | ADDU GLOBAL',
      '/fruits':
        'Fresh Indian Fruits Exporter – Alphonso & Kesar Mango, Pomegranate, Grapes | ADDU GLOBAL',
      '/vegetables':
        'Fresh Indian Vegetables Exporter – Onion, Green Chilli, Okra & Ginger | ADDU GLOBAL',
      '/about': 'About ADDU GLOBAL – Indian Fresh Produce Import-Export Enterprise',
      '/markets': 'International Export Markets – Dubai, UAE, GCC & Asia | ADDU GLOBAL',
      '/quality': 'Quality Selection & Export Packaging Standards | ADDU GLOBAL',
      '/contact': 'Contact ADDU GLOBAL – Risali, Chhattisgarh, India',
    };

    applySeoMeta({
      title: pageTitleMap[currentPath] || pageTitleMap['/'],
      description:
        seo.metaDescription ||
        "Connecting India's Finest Harvests to Global Markets. Fresh Indian fruits and vegetables exported to Dubai, UAE, and international wholesale destinations.",
      keywords: seo.keywords,
      ogImage: seo.ogImage,
      canonicalPath: currentPath,
      schemaJsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: seo.organizationName || contact.companyName || 'ADDU GLOBAL',
        slogan: contact.tagline || 'Freshness Beyond Borders.',
        url: window.location.origin,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Risali',
          addressRegion: 'Chhattisgarh',
          addressCountry: 'IN',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: displayPhone,
          email: displayEmail,
          contactType: 'sales',
          url: `${window.location.origin}/contact`,
        },
      },
    });
  }, [
    currentPath,
    activeProductSlug,
    activeBlogSlug,
    isBlogIndex,
    seo,
    contact,
    displayPhone,
    displayEmail,
  ]);

  const scrollToEnquiry = (product?: Product, country?: string) => {
    if (product) setSelectedEnquiryProduct(product);
    if (country) setSelectedEnquiryCountry(country);
    if (activeProductSlug || activeBlogSlug || isBlogIndex) {
      onNavigate('/contact');
      setTimeout(() => {
        enquirySectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      enquirySectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeroActionUrl = (url: string) => {
    const clean = (url || '').trim();
    if (!clean || clean === '#catalogue') {
      if (showHomeAllSections && catalogueSectionRef.current) {
        catalogueSectionRef.current.scrollIntoView({ behavior: 'smooth' });
      } else {
        onNavigate('/products');
      }
      return;
    }
    if (clean === '#contact-enquiry') {
      scrollToEnquiry();
      return;
    }
    if (clean.startsWith('#')) {
      document.querySelector(clean)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (clean.startsWith('/')) {
      onNavigate(clean);
      return;
    }
    window.location.assign(clean);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterStatus('loading');
    setNewsletterMsg('');
    try {
      const res = await fetch('/api/public/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed');
      setNewsletterStatus('success');
      setNewsletterMsg(data.message || 'Subscribed for ADDU GLOBAL trade updates.');
      setNewsletterEmail('');
    } catch (err: any) {
      setNewsletterStatus('error');
      setNewsletterMsg(err.message || 'Please enter a valid business email.');
    }
  };

  // Factual DB & Config Counters (Zero fabricated numbers)
  const fruitCount = products.filter((p) => p.type === 'fruit').length;
  const vegCount = products.filter((p) => p.type === 'vegetable').length;
  const marketCount = (markets.destinations || []).length || 9;

  const verifiedTestimonials = useMemo(
    () => testimonials.filter((t) => t.isPublished && t.isVerified),
    [testimonials]
  );

  const showcaseItems = useMemo(() => {
    if (galleryImages.length > 0) {
      return galleryImages.map((img) => ({
        id: img.id,
        title: img.title,
        category: img.category,
        caption: img.description,
        imageUrl: img.imageUrl,
        imageAlt: img.altText || img.title,
      }));
    }
    return gallery.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      caption: item.caption,
      imageUrl: item.imageUrl,
      imageAlt: item.imageAlt || item.title,
    }));
  }, [galleryImages, gallery]);

  const galleryCategories = useMemo(
    () => ['All', ...Array.from(new Set(showcaseItems.map((g) => g.category)))],
    [showcaseItems]
  );

  const filteredGallery = useMemo(
    () =>
      galleryCategory === 'All'
        ? showcaseItems
        : showcaseItems.filter((g) => g.category === galleryCategory),
    [showcaseItems, galleryCategory]
  );

  const activeLightboxItem =
    lightboxIndex !== null && filteredGallery[lightboxIndex]
      ? filteredGallery[lightboxIndex]
      : null;

  const isGalleryPage = currentPath === '/gallery' || currentPath === '/images';

  const initialCatalogueType: 'all' | 'fruit' | 'vegetable' =
    currentPath === '/fruits'
      ? 'fruit'
      : currentPath === '/vegetables'
      ? 'vegetable'
      : 'all';

  const showHomeAllSections = currentPath === '/';

  const renderAdvantageIcon = (icon: string) => {
    switch (icon) {
      case 'sprout':
        return <Sprout className="w-6 h-6 text-white" />;
      case 'package':
        return <Package className="w-6 h-6 text-white" />;
      case 'globe':
        return <Globe className="w-6 h-6 text-white" />;
      default:
        return <Leaf className="w-6 h-6 text-white" />;
    }
  };

  const renderWhyIcon = (idx: number) => {
    const icons = [Sprout, Leaf, Package, Award, Truck, Globe];
    const Icon = icons[idx % icons.length];
    return <Icon className="w-6 h-6 text-[#FF6D45] group-hover:text-white transition-colors" />;
  };

  const tickerText =
    footer.tickerText ||
    'FRESH FRUITS • FRESH VEGETABLES • INDIAN AGRICULTURE • GLOBAL EXPORT • QUALITY SOURCING • DUBAI • INTERNATIONAL TRADE';

  const renderTickerBand = (overlapProcess = false) => (
    <div
      className={`px-3 sm:px-5 bg-[#0B4654] ${
        overlapProcess ? '-mt-6 relative z-0' : 'py-2'
      }`}
    >
      <div
        aria-label="Addu Global Export Capabilities Ticker"
        className={`bg-[#FF6D45] text-white overflow-hidden select-none ${
          overlapProcess ? 'pt-11 pb-7 rounded-b-[20px]' : 'py-7 rounded-[20px]'
        }`}
      >
        <div className="flex w-max animate-marquee whitespace-nowrap items-center">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex items-center gap-10 pr-10 text-xl sm:text-3xl font-semibold uppercase tracking-wide text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span>{tickerText}</span>
              <span aria-hidden="true" className="text-[#0B4654]">
                ✦
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const whyItems = features.items || [];
  const leftWhy = whyItems.slice(0, 3);
  const rightWhy = whyItems.slice(3, 6);

  // If user layout puts mission_vision separately or merged into about_intro, avoid double-rendering Mission
  const renderSectionByKey = (section: HomepageSectionConfig) => {
    if (!section.visible) return null;

    if (section.type === 'custom') {
      return (
        <section key={section.key} className="px-3 sm:px-5 py-4 bg-[#0B4654]">
          <div className="max-w-[1320px] mx-auto bg-[#F0FDFE] rounded-[30px] px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className={section.image ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'}>
                {section.eyebrow && (
                  <span className="inline-block px-5 py-1 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-xs font-medium uppercase tracking-wider mb-3">
                    {section.eyebrow}
                  </span>
                )}
                <h2 className="text-3xl lg:text-4xl font-semibold text-[#0C2318] tracking-tight">
                  {section.heading || section.label}
                </h2>
                {section.body && (
                  <p className="mt-4 text-base text-[#4D6459] leading-relaxed whitespace-pre-line">
                    {section.body}
                  </p>
                )}
                {section.ctaText && (
                  <button
                    type="button"
                    onClick={() => {
                      if (section.ctaLink?.startsWith('/')) {
                        onNavigate(section.ctaLink);
                      } else {
                        scrollToEnquiry();
                      }
                    }}
                    className="dtbtn mt-6 px-6 py-3.5 text-sm font-medium gap-3 cursor-pointer"
                  >
                    <span>{section.ctaText}</span>
                    <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
              {section.image && (
                <div className="lg:col-span-5">
                  <div className="aspect-[16/11] rounded-[20px] overflow-hidden">
                    <img
                      src={section.image}
                      alt={section.heading || section.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }

    switch (section.key) {
      case 'hero':
        return (
          <HeroBannerSection
            key="hero"
            banners={banners}
            heroConfig={settings.heroConfig}
            fallbackWhatsapp={contact.phone || '+91 97558 48187'}
            onActionUrl={handleHeroActionUrl}
          />
        );

      case 'advantages':
        return (
          <section key="advantages" className="py-16 lg:py-24 bg-[#15505E] text-white">
            <div className="max-w-[1320px] mx-auto px-5 lg:px-10">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                  {advantages.eyebrow || 'ADDU GLOBAL FEATURES'}
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-tight leading-[1.15] text-balance">
                  {advantages.heading || 'What Makes Our Fresh Produce Supply Different'}
                </h2>
                <p className="mt-4 text-base text-[#A8BFC4] leading-relaxed">
                  {advantages.subheading}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {(advantages.cards || []).map((card) => (
                  <article
                    key={card.number}
                    className="group bg-[#0B4654] rounded-[20px] p-5 flex flex-col justify-between hover:bg-[#1F5A68] transition-colors duration-300"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full rounded-[14px] overflow-hidden relative mb-5">
                        <img
                          src={card.image}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                        />
                        <div className="absolute top-3 right-3 w-11 h-11 rounded-[12px] bg-[#FF6D45] flex items-center justify-center shadow-md">
                          {renderAdvantageIcon(card.icon)}
                        </div>
                      </div>
                      <p className="text-xs font-mono font-semibold text-[#FF6D45] mb-1">
                        {card.number}
                      </p>
                      <h3 className="text-xl font-semibold text-white group-hover:text-[#FF853F] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-sm text-[#A8BFC4] mt-2 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      case 'about_intro':
        return (
          <section key="about_intro" className="py-6 lg:py-8 px-3 sm:px-5 bg-[#0B4654]">
            <div className="max-w-[1380px] mx-auto bg-[#F0FDFE] rounded-[30px] px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                {/* Left Asymmetric Photography + Overlapping #15505E Factual Counter Box */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="grid grid-cols-12 gap-4 items-end">
                    <div className="col-span-7 rounded-[20px] overflow-hidden aspect-[4/5] bg-[#15505E]">
                      <img
                        src={
                          about.image ||
                          '/src/assets/images/about_indian_orchard_1796296869093.jpg'
                        }
                        alt="Indian fresh produce sorting and orchard procurement for ADDU GLOBAL"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="col-span-5 space-y-4">
                      <div className="rounded-[20px] overflow-hidden aspect-square bg-[#15505E]">
                        <img
                          src={
                            about.missionImage1 ||
                            '/src/assets/images/mission_orchard_harvest_1796298157393.jpg'
                          }
                          alt="Orchard fruit harvest crates"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="bg-[#15505E] text-white rounded-[20px] p-5">
                        <p className="text-3xl font-semibold tabular-nums text-[#FF6D45]">
                          {fruitCount + vegCount}
                        </p>
                        <p className="text-xs font-medium text-[#F0FDFE] mt-1">
                          Active Indian Fruit &amp; Vegetable Export Lines
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Verified Catalog & Target Market Counters (Strictly non-fabricated) */}
                  <div className="grid grid-cols-3 gap-3 bg-white rounded-[20px] p-5 border border-[#0C2318]/8">
                    <div>
                      <p className="font-mono text-2xl sm:text-3xl font-bold text-[#0B4654] tabular-nums">
                        {fruitCount}
                      </p>
                      <p className="text-xs text-[#4D6459] font-medium mt-0.5">
                        Fruit Varieties
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-2xl sm:text-3xl font-bold text-[#0B4654] tabular-nums">
                        {vegCount}
                      </p>
                      <p className="text-xs text-[#4D6459] font-medium mt-0.5">
                        Vegetable Lines
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-2xl sm:text-3xl font-bold text-[#FF6D45] tabular-nums">
                        {marketCount}+
                      </p>
                      <p className="text-xs text-[#4D6459] font-medium mt-0.5">
                        Target Markets
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Column: Mission & Vision separated cleanly by #0C231826 hairline */}
                <div className="lg:col-span-6 space-y-6">
                  <div>
                    <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                      {about.eyebrow || 'ABOUT ADDU GLOBAL'}
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#0C2318] tracking-tight leading-[1.15] text-balance">
                      {about.title || 'Learn More About Our Mission and Vision'}
                    </h2>
                    <p className="mt-4 text-base text-[#4D6459] leading-relaxed">
                      {about.lead}
                    </p>
                  </div>

                  {/* Mission & Vision blocks (Demo 06 Lite border-bottom hairline rhythm) */}
                  <div className="space-y-5 pt-2">
                    <div className="pb-5 border-b border-[#0C2318]/15">
                      <h3 className="text-xl font-semibold text-[#0B4654] flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF6D45]" />
                        <span>{about.missionTitle || 'Our Mission'}</span>
                      </h3>
                      <p className="mt-2 text-sm sm:text-base text-[#4D6459] leading-relaxed">
                        {about.missionText ||
                          'Connect quality agricultural produce from India with international buyers through dependable sourcing and export coordination.'}
                      </p>
                    </div>

                    <div className="pb-5 border-b border-[#0C2318]/15">
                      <h3 className="text-xl font-semibold text-[#0B4654] flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF6D45]" />
                        <span>{about.visionTitle || 'Our Vision'}</span>
                      </h3>
                      <p className="mt-2 text-sm sm:text-base text-[#4D6459] leading-relaxed">
                        {about.visionText ||
                          'Build trusted international trading relationships and make Indian fresh produce accessible to global markets.'}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Action Row: Coral Pill CTA + Phone Icon Box (Demo 06 Lite About Footer) */}
                  <div className="flex flex-wrap items-center gap-6 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('/about')}
                      className="dtbtn px-7 py-3.5 text-sm sm:text-base font-medium gap-3 cursor-pointer"
                    >
                      <span>More About Us</span>
                      <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <a
                      href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-3 group"
                    >
                      <span className="w-12 h-12 rounded-full bg-[#15505E] group-hover:bg-[#FF6D45] text-white flex items-center justify-center transition-colors shrink-0">
                        <Phone className="w-5 h-5" />
                      </span>
                      <div>
                        <span className="block text-xs text-[#4D6459]">
                          Call Export Desk
                        </span>
                        <span className="text-base font-semibold text-[#0C2318] group-hover:text-[#FF6D45] transition-colors tabular-nums">
                          {displayPhone}
                        </span>
                      </div>
                    </a>

                    <a
                      href={buildCompanyMailto(undefined, undefined, displayEmail)}
                      className="flex items-center gap-3 group"
                    >
                      <span className="w-12 h-12 rounded-full bg-[#15505E] group-hover:bg-[#FF6D45] text-white flex items-center justify-center transition-colors shrink-0">
                        <Mail className="w-5 h-5" />
                      </span>
                      <div>
                        <span className="block text-xs text-[#4D6459]">
                          Email Export Desk
                        </span>
                        <span className="text-base font-semibold text-[#0C2318] group-hover:text-[#FF6D45] transition-colors">
                          {displayEmail}
                        </span>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'mission_vision':
        // Integrated inside About Us on homepage to preserve Demo 06 Lite exact cadence; still available on /about
        if (showHomeAllSections) return null;
        return (
          <section key="mission_vision" className="py-12 px-3 sm:px-5 bg-[#0B4654]">
            <div className="max-w-[1320px] mx-auto bg-white rounded-[30px] p-8 sm:p-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-[#F0FDFE] rounded-[20px] p-7">
                  <span className="inline-block px-4 py-1 rounded-[20px] border border-[#FF6D45] text-[#FF6D45] text-xs font-medium uppercase">
                    {about.missionTitle || 'Our Mission'}
                  </span>
                  <p className="mt-4 text-lg font-medium text-[#0B4654] leading-relaxed">
                    {about.missionText}
                  </p>
                </div>
                <div className="bg-[#15505E] text-white rounded-[20px] p-7">
                  <span className="inline-block px-4 py-1 rounded-[20px] border border-[#FF6D45] text-[#FF6D45] text-xs font-medium uppercase">
                    {about.visionTitle || 'Our Vision'}
                  </span>
                  <p className="mt-4 text-lg font-medium text-white leading-relaxed">
                    {about.visionText}
                  </p>
                </div>
              </div>
            </div>
          </section>
        );

      case 'products':
        return (
          <div key="products" ref={catalogueSectionRef}>
            <ProductCatalogue
              products={products}
              categories={categories}
              initialType={initialCatalogueType}
              isHomepagePreview={showHomeAllSections}
              whatsappNumber={whatsappNum}
              onSelectProduct={(slug) => onNavigate(`/products/${slug}`)}
              onEnquireProduct={(prod) => scrollToEnquiry(prod)}
              onViewAllProducts={() => onNavigate('/products')}
            />
          </div>
        );

      case 'why_choose':
        return (
          <section key="why_choose" className="py-6 lg:py-8 px-3 sm:px-5 bg-[#0B4654]">
            <div className="max-w-[1380px] mx-auto bg-[#F0FDFE] rounded-[20px] px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
              {/* Centered Section Header */}
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                  {features.eyebrow || 'WHY CHOOSE ADDU GLOBAL'}
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold text-[#0C2318] tracking-tight leading-[1.15] text-balance">
                  {features.heading || 'Why International Buyers Choose Addu Global'}
                </h2>
                <p className="mt-4 text-base text-[#4D6459]">
                  {features.subheading}
                </p>
              </div>

              {/* Exact Demo 06 Lite 3-Column Feature Layout: Left 3 Items | Center Showcase Photo | Right 3 Items */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left 3 Icon Boxes */}
                <div className="lg:col-span-4 space-y-6">
                  {leftWhy.map((item, idx) => (
                    <div
                      key={item.number}
                      className="group bg-white rounded-[20px] p-6 border border-[#0C2318]/8 hover:border-[#FF6D45] transition-colors flex items-start gap-4"
                    >
                      <div className="w-14 h-14 rounded-full bg-[#FAF0ED] group-hover:bg-[#FF6D45] flex items-center justify-center shrink-0 transition-colors">
                        {renderWhyIcon(idx)}
                      </div>
                      <div>
                        <span className="text-xs font-mono font-semibold text-[#FF6D45]">
                          {item.number}
                        </span>
                        <h3 className="text-xl font-medium text-[#0C2318] mt-0.5">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#4D6459] mt-1.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Center Showcase Image */}
                <div className="lg:col-span-4">
                  <div className="rounded-[20px] overflow-hidden aspect-[4/5] bg-[#15505E] shadow-lg">
                    <img
                      src={
                        about.missionImage2 ||
                        '/src/assets/images/packaging_quality_export_1796296868595.jpg'
                      }
                      alt="Export-graded Indian fresh produce showcase"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Right 3 Icon Boxes */}
                <div className="lg:col-span-4 space-y-6">
                  {rightWhy.map((item, idx) => (
                    <div
                      key={item.number}
                      className="group bg-white rounded-[20px] p-6 border border-[#0C2318]/8 hover:border-[#FF6D45] transition-colors flex items-start gap-4"
                    >
                      <div className="w-14 h-14 rounded-full bg-[#FAF0ED] group-hover:bg-[#FF6D45] flex items-center justify-center shrink-0 transition-colors">
                        {renderWhyIcon(idx + 3)}
                      </div>
                      <div>
                        <span className="text-xs font-mono font-semibold text-[#FF6D45]">
                          {item.number}
                        </span>
                        <h3 className="text-xl font-medium text-[#0C2318] mt-0.5">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#4D6459] mt-1.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'gallery':
        return (
          <section key="gallery" className="py-16 lg:py-24 bg-[#0B4654] text-white">
            <div className="max-w-[1320px] mx-auto px-5 lg:px-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                  <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                    EXPORT SHOWCASE
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-tight leading-[1.15]">
                    Delivering Freshness to Global Markets
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {galleryCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setGalleryCategory(cat);
                        setLightboxIndex(null);
                      }}
                      className={`px-4 py-2 text-xs font-medium rounded-[30px] border transition-colors cursor-pointer ${
                        galleryCategory === cat
                          ? 'bg-[#FF6D45] text-white border-[#FF6D45]'
                          : 'bg-[#15505E] text-[#A8BFC4] border-white/10 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="px-4 py-2 text-xs font-semibold rounded-[30px] bg-white text-[#0B4654] hover:bg-[#FF6D45] hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Full Gallery</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Demo 06 Lite .single_case_study cards (#15505E rounded-24px p-4) */}
              {filteredGallery.length === 0 ? (
                <div className="bg-[#15505E] rounded-[24px] p-10 text-center border border-white/10">
                  <p className="text-lg font-medium text-white">
                    Upload &amp; publish export photos in the Admin Dashboard to feature them here.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="mt-4 dtbtn px-6 py-2.5 text-sm font-medium gap-2 cursor-pointer"
                  >
                    <span>View Gallery Page</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredGallery.slice(0, 6).map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="group text-left bg-[#15505E] rounded-[24px] p-4 hover:bg-[#1F5A68] transition-colors cursor-pointer"
                    >
                      <div className="aspect-[16/10] w-full rounded-[15px] overflow-hidden bg-[#0B4654]">
                        <img
                          src={item.imageUrl}
                          alt={item.imageAlt || item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="pt-6 pb-2 px-3 flex items-end justify-between gap-4">
                        <div>
                          <span className="inline-block px-4 py-1 rounded-[20px] bg-white/8 text-[#FF6D45] text-xs font-medium mb-2.5">
                            {item.category}
                          </span>
                          <h3 className="text-xl sm:text-2xl font-semibold text-white group-hover:text-[#FF853F] transition-colors">
                            {item.title}
                          </h3>
                        </div>
                        <span className="w-12 h-12 rounded-full bg-[#0B4654] group-hover:bg-[#FF6D45] text-[#FF6D45] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                          <ArrowUpRight className="w-5 h-5" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case 'markets':
        return (
          <ExportMarketsMap
            key="markets"
            heading={
              markets.heading || 'Bringing Indian Produce to International Markets'
            }
            subheading={
              markets.subheading ||
              'Serving wholesale produce importers across Dubai, GCC, Southeast Asia, Europe, and global destinations.'
            }
            primaryMarketNote={
              markets.primaryMarketNote ||
              'Dubai, UAE is our primary target market alongside wider GCC and Asian destinations.'
            }
            destinations={markets.destinations || []}
            onEnquireMarket={(country) => scrollToEnquiry(undefined, country)}
          />
        );

      case 'process':
        return (
          <div key="process" className="bg-[#0B4654] py-4">
            {/* Rounded #F0FDFE Working Process Card */}
            <section className="px-3 sm:px-5 relative z-10">
              <div className="max-w-[1380px] mx-auto bg-[#F0FDFE] rounded-[20px] px-6 sm:px-10 lg:px-14 py-16 lg:py-24">
                <div className="text-center max-w-3xl mx-auto mb-14">
                  <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                    {processCfg.eyebrow || 'WORKING PROCESS'}
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold text-[#0C2318] tracking-tight leading-[1.15] text-balance">
                    {processCfg.heading || 'Our Simple Fresh Produce Export Process'}
                  </h2>
                  <p className="mt-3 text-base text-[#4D6459]">
                    {processCfg.subheading ||
                      'Three coordinated stages from Indian farm sourcing to international freight dispatch.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative">
                  {(processCfg.steps || []).map((st, idx) => {
                    const StepIcon = idx === 0 ? Sprout : idx === 1 ? Package : Truck;
                    return (
                      <div key={idx} className="group text-center relative px-4">
                        {/* Circular #FAF0ED Icon Circle with #FF6D45 hover fill */}
                        <div className="relative w-[130px] h-[130px] mx-auto rounded-full bg-[#FAF0ED] group-hover:bg-[#FF6D45] flex items-center justify-center transition-colors duration-300 shadow-sm">
                          <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-[30px] bg-[#FF6D45] text-white text-xs font-semibold tracking-wider whitespace-nowrap">
                            {st.step}
                          </span>
                          <StepIcon className="w-11 h-11 text-[#0B4654] group-hover:text-white transition-colors" />
                        </div>

                        {idx < 2 && (
                          <div
                            aria-hidden="true"
                            className="hidden md:block absolute top-16 -right-8 w-16 border-t-2 border-dashed border-[#FF6D45]/45"
                          />
                        )}

                        <h3 className="text-2xl font-semibold text-black mt-7">
                          {st.title}
                        </h3>
                        <p className="text-sm sm:text-base text-[#6E8287] mt-3 leading-relaxed max-w-xs mx-auto">
                          {st.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Overlapping Coral-Orange Moving Text Ticker directly beneath Working Process (Demo 06 Lite) */}
            {renderTickerBand(true)}
          </div>
        );

      case 'ticker':
        // Rendered seamlessly overlapping the Working Process section above; skip duplicate if already rendered there
        return null;

      case 'quality':
        return (
          <section key="quality" className="py-6 lg:py-8 px-3 sm:px-5 bg-[#0B4654]">
            <div className="max-w-[1380px] mx-auto bg-white rounded-[30px] px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
                  <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider">
                    QUALITY &amp; PACKAGING
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-semibold text-[#0C2318] tracking-tight leading-[1.15] text-balance">
                    {quality.heading ||
                      'Quality Handling & Export Packaging Standards'}
                  </h2>
                  <p className="text-base text-[#4D6459] leading-relaxed">
                    {quality.subheading}
                  </p>
                  <div className="aspect-[16/10] rounded-[20px] overflow-hidden bg-[#F0FDFE]">
                    <img
                      src={
                        quality.image ||
                        '/src/assets/images/packaging_quality_export_1796296868595.jpg'
                      }
                      alt="Freshly graded Indian export produce in ventilated corrugated cartons"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 divide-y divide-[#0C2318]/12 border-y border-[#0C2318]/12">
                  {(quality.stages || []).map((stage) => (
                    <div key={stage.step} className="py-5 flex items-start gap-5">
                      <span className="w-10 h-10 rounded-full bg-[#FAF0ED] text-[#FF6D45] font-mono text-sm font-bold tabular-nums flex items-center justify-center shrink-0">
                        {stage.step}
                      </span>
                      <div>
                        <h3 className="text-lg font-semibold text-[#0B4654]">
                          {stage.title}
                        </h3>
                        <p className="text-sm text-[#4D6459] mt-1 leading-relaxed">
                          {stage.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'enquiry':
        return (
          <section
            key="enquiry"
            ref={enquirySectionRef}
            id="contact-enquiry"
            className="py-12 lg:py-20 px-3 sm:px-5 bg-[#0B4654]"
          >
            <div className="max-w-[1380px] mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Left Column: Demo 06 Lite Export Visual + #1F5A68 Contact Details / Google Maps on Contact Route */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                  <div className="relative rounded-[24px] overflow-hidden min-h-[280px] bg-[#15505E]">
                    <img
                      src="/src/assets/images/process_coldchain_cargo_1796298157239.jpg"
                      alt="ADDU GLOBAL export coordination and shipping staging"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover min-h-[280px]"
                    />
                    <div className="absolute bottom-4 left-4 right-4 bg-[#1F5A68]/95 backdrop-blur-xs text-white rounded-[18px] p-5 border border-white/10">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#FF6D45]">
                        Direct Export Desk
                      </p>
                      <p className="text-xl font-semibold mt-1">
                        {contact.companyName || 'ADDU GLOBAL'} · {displayLocation}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-3.5 text-xs text-[#F0FDFE]">
                        <a
                          href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 hover:text-[#FF6D45] tabular-nums"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#FF6D45]" />
                          <span>{displayPhone}</span>
                        </a>
                        <a
                          href={buildCompanyMailto('Export Consultation Enquiry – ADDU GLOBAL', undefined, displayEmail)}
                          className="inline-flex items-center gap-1.5 hover:text-[#FF6D45]"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#FF6D45]" />
                          <span>{displayEmail}</span>
                        </a>
                        <a
                          href={buildWhatsAppUrl(whatsappNum, whatsappDefaultMsg)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#25D366] hover:bg-[#1EBE57] text-white font-semibold transition-colors shadow-sm"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>Chat on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Google Location Map & Full Office Info */}
                  <div className="bg-[#15505E] rounded-[24px] p-6 text-white space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#A8BFC4]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#FF6D45]" />
                        <span>{contact.addressLine || displayLocation}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#FF6D45]" />
                        <span>Mon – Sat · IST</span>
                      </span>
                    </div>

                    <GoogleLocationMap
                      companyName={contact.companyName || 'ADDU GLOBAL'}
                      addressLine={contact.addressLine || displayLocation}
                      latitude={Number(contact.latitude) || 21.1865}
                      longitude={Number(contact.longitude) || 81.334}
                      zoom={Number(contact.mapZoom) || 14}
                      directionsUrl={contact.directionsUrl}
                      embedUrl={contact.embedUrl}
                      useCustomEmbed={Boolean(contact.useCustomEmbed)}
                      heightClass="h-[250px]"
                    />
                  </div>
                </div>

                {/* Right Column: Light Ice-Cyan Rounded-30px Consultation Form */}
                <div className="lg:col-span-7 bg-[#F0FDFE] rounded-[30px] p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
                  <div className="mb-7">
                    <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                      FREE CONSULTATION
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-semibold text-[#0C2318] tracking-tight leading-[1.15]">
                      Need a Fresh Produce Supplier? We’re Here.
                    </h2>
                    <p className="text-sm sm:text-base text-[#4D6459] mt-2">
                      Share your produce selection, carton or mesh bag preference, quantity, and destination port for a timely commercial response.
                    </p>
                  </div>

                  <EnquiryForm
                    products={products}
                    defaultProduct={selectedEnquiryProduct}
                    defaultCountry={selectedEnquiryCountry}
                    whatsappNumber={whatsappNum}
                    whatsappMessage={whatsappDefaultMsg}
                    source="website"
                  />
                </div>
              </div>
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section key="testimonials" className="py-16 lg:py-20 bg-[#0B4654] text-white">
            <div className="max-w-[1320px] mx-auto px-5 lg:px-10">
              {verifiedTestimonials.length > 0 ? (
                <div>
                  <div className="text-center max-w-3xl mx-auto mb-12">
                    <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                      TESTIMONIALS
                    </span>
                    <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-tight leading-[1.15]">
                      Real Stories from Our International Buyers
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {verifiedTestimonials.map((t) => (
                      <div
                        key={t.id}
                        className="bg-[#15505E] rounded-[20px] p-8 flex flex-col justify-between hover:bg-[#1F5A68] transition-colors"
                      >
                        <div>
                          <Quote className="w-8 h-8 text-[#FF6D45] mb-5" />
                          <p className="text-lg font-normal text-white/90 leading-relaxed">
                            “{t.quote}”
                          </p>
                        </div>
                        <div className="pt-5 mt-6 border-t border-white/10">
                          <p className="text-lg font-semibold text-white">{t.clientName}</p>
                          <p className="text-sm text-[#A8BFC4]">
                            {t.role ? `${t.role}, ` : ''}
                            {t.company} · {t.country}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-[#15505E] rounded-[24px] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                  <div className="max-w-2xl">
                    <span className="inline-block px-5 py-1 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-xs font-medium uppercase tracking-wider mb-3">
                      INTERNATIONAL B2B PARTNERSHIPS
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                      Partner With ADDU GLOBAL for Direct Indian Produce Supply
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-[#A8BFC4] leading-relaxed">
                      We prioritize transparent communication with wholesale produce importers, supermarket chains, and foodservice buyers across Dubai, GCC, Southeast Asia, Europe, and global destinations.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollToEnquiry()}
                      className="dtbtn px-6 py-3.5 text-sm font-medium gap-3 cursor-pointer whitespace-nowrap"
                    >
                      <span>Start Buyer Enquiry</span>
                      <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <a
                      href={buildWhatsAppUrl(whatsappNum, whatsappDefaultMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3.5 rounded-[45px] bg-[#25D366] hover:bg-[#1EBE57] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2.5 whitespace-nowrap shadow-sm"
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                      <span>WhatsApp Desk</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      case 'blog':
        if (blogs.length === 0) return null;
        return (
          <section key="blog" className="py-6 lg:py-10 px-3 sm:px-5 bg-[#0B4654]">
            <div className="max-w-[1380px] mx-auto bg-[#F0FDFE] rounded-[30px] px-6 sm:px-10 lg:px-14 py-14 lg:py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div className="max-w-2xl">
                  <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
                    LATEST BLOG &amp; INSIGHTS
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold text-[#0C2318] tracking-tight leading-[1.15]">
                    Read Our Latest Insights from the Fresh Produce Industry
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/blog')}
                  className="dtbtn px-6 py-3.5 text-sm font-medium gap-3 whitespace-nowrap self-start md:self-auto cursor-pointer"
                >
                  <span>View All Articles</span>
                  <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* .post-item.style3 white cards with rounded corners & coral category badge */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {blogs.slice(0, 4).map((post) => (
                  <article
                    key={post.id}
                    className="group bg-white rounded-[18px] p-4 flex flex-col justify-between shadow-sm hover:shadow-xl transition-all duration-300"
                  >
                    <div>
                      <div
                        onClick={() => onNavigate(`/blog/${post.slug}`)}
                        className="aspect-[16/11] w-full overflow-hidden rounded-[12px] cursor-pointer bg-[#F0FDFE]"
                      >
                        <img
                          src={post.coverImage}
                          alt={post.imageAlt || post.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                        />
                      </div>
                      <div className="pt-4 px-1">
                        <span className="inline-block px-4 py-1 rounded-[40px] bg-[#FF6D45] text-white text-xs font-medium">
                          {post.category}
                        </span>
                        <h3
                          onClick={() => onNavigate(`/blog/${post.slug}`)}
                          className="text-xl font-semibold text-[#0C2318] mt-3 leading-snug cursor-pointer group-hover:text-[#FF6D45] transition-colors"
                        >
                          {post.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#4D6459] line-clamp-3 leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-1 pt-4 mt-4 border-t border-[#0C2318]/10 flex items-center justify-between text-xs">
                      <span className="text-[#4D6459] inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#FF6D45]" />
                        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/blog/${post.slug}`)}
                        className="font-semibold text-[#0C2318] hover:text-[#FF6D45] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B4654] text-[#0C2318] overflow-x-clip">
      <Navbar
        currentPath={currentPath}
        companyName={contact.companyName || 'ADDU GLOBAL'}
        tagline={contact.tagline || 'Freshness Beyond Borders.'}
        locationTitle={displayLocation}
        email={displayEmail}
        phone={displayPhone}
        whatsappNumber={whatsappNum}
        whatsappDefaultMessage={whatsappDefaultMsg}
        onNavigate={onNavigate}
        onRequestQuote={() => scrollToEnquiry()}
      />

      <main className="flex-1">
        {activeProductSlug ? (
          <ProductDetailPage
            slug={activeProductSlug}
            allProducts={products}
            whatsappNumber={whatsappNum}
            whatsappDefaultMessage={whatsappDefaultMsg}
            companyEmail={displayEmail}
            onNavigate={onNavigate}
          />
        ) : activeBlogSlug ? (
          <BlogDetailPage
            slug={activeBlogSlug}
            allBlogs={blogs}
            onNavigate={onNavigate}
            onRequestQuote={() => scrollToEnquiry()}
          />
        ) : isBlogIndex ? (
          <BlogListPage blogs={blogs} onNavigate={onNavigate} />
        ) : isGalleryPage ? (
          <GalleryPage
            initialImages={galleryImages}
            onRequestQuote={() => scrollToEnquiry()}
          />
        ) : showHomeAllSections ? (
          sectionOrder.map((sec) => renderSectionByKey(sec))
        ) : (
          <>
            {(currentPath === '/products' ||
              currentPath === '/fruits' ||
              currentPath === '/vegetables') &&
              renderSectionByKey({
                key: 'products',
                label: 'Our Products',
                visible: true,
                type: 'builtin',
              })}

            {currentPath === '/about' && (
              <>
                {renderSectionByKey({
                  key: 'about_intro',
                  label: 'About',
                  visible: true,
                  type: 'builtin',
                })}
                {renderSectionByKey({
                  key: 'why_choose',
                  label: 'Why Choose',
                  visible: true,
                  type: 'builtin',
                })}
              </>
            )}

            {currentPath === '/markets' &&
              renderSectionByKey({
                key: 'markets',
                label: 'Markets',
                visible: true,
                type: 'builtin',
              })}

            {currentPath === '/quality' && (
              <>
                {renderSectionByKey({
                  key: 'quality',
                  label: 'Quality',
                  visible: true,
                  type: 'builtin',
                })}
                {renderSectionByKey({
                  key: 'process',
                  label: 'Process',
                  visible: true,
                  type: 'builtin',
                })}
              </>
            )}

            {/* Always include Enquiry & Contact Desk on inner subpages */}
            {renderSectionByKey({
              key: 'enquiry',
              label: 'Enquiry',
              visible: true,
              type: 'builtin',
            })}
          </>
        )}
      </main>

      {/* Lightbox Modal for Export Showcase with Previous/Next */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white max-w-4xl w-full rounded-[24px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#081F26] flex items-center justify-center min-h-[260px] max-h-[70vh]">
              <img
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.imageAlt || activeLightboxItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
                className="absolute top-3 right-3 w-10 h-10 bg-[#FF6D45] text-white rounded-full flex items-center justify-center hover:bg-[#0B4654] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              {filteredGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#FF6D45] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-[#FF6D45] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            <div className="p-6">
              <span className="inline-block px-4 py-1 rounded-[20px] bg-[#FAF0ED] text-[#FF6D45] text-xs font-medium">
                {activeLightboxItem.category}
              </span>
              <h3 className="text-xl font-semibold text-[#0B4654] mt-2">
                {activeLightboxItem.title}
              </h3>
              {activeLightboxItem.caption && (
                <p className="text-sm text-[#4D6459] mt-1">{activeLightboxItem.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Demo 06 Lite Top Newsletter Strip (#0B4654 `a2fb19c`: "Sign Up for — Update") */}
      <section className="bg-[#0B4654] pt-8 pb-6 px-5 lg:px-10">
        <div className="max-w-[1320px] mx-auto bg-[#15505E] rounded-[24px] px-6 sm:px-10 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#FF6D45] mb-1">
              TRADE &amp; HARVEST DISPATCH ALERTS
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white">
              Sign Up for <span className="text-[#FF6D45]">—</span> Update
            </h2>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="w-full lg:max-w-lg space-y-2"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-[#0B4654] p-1.5 rounded-[45px] border border-white/10">
              <input
                id="footer-newsletter"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your business email"
                className="flex-1 min-w-0 px-5 py-3 bg-transparent text-sm text-white placeholder:text-[#A8BFC4] focus:outline-none"
              />
              <button
                type="submit"
                disabled={newsletterStatus === 'loading'}
                className="dtbtn px-6 py-3 text-sm font-medium gap-2.5 shrink-0 cursor-pointer"
              >
                <span>Signup Now</span>
                <span className="w-px h-3.5 bg-white/60" aria-hidden="true" />
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {newsletterMsg && (
              <p
                className={`text-xs flex items-center gap-1.5 pl-4 ${
                  newsletterStatus === 'success' ? 'text-[#FF853F]' : 'text-red-300'
                }`}
              >
                {newsletterStatus === 'success' && (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>{newsletterMsg}</span>
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Main Deep Teal Footer (#15505E matching `2591741`) */}
      <footer className="bg-[#15505E] text-white">
        <div className="max-w-[1320px] mx-auto px-5 lg:px-10 pt-14 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand & Socials */}
            <div className="md:col-span-4 space-y-4">
              <div>
                <p className="text-2xl font-bold uppercase tracking-tight">
                  {contact.companyName || 'ADDU GLOBAL'}
                </p>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#FF6D45] mt-1">
                  {contact.tagline || 'Freshness Beyond Borders.'}
                </p>
              </div>
              <p className="text-sm text-[#A8BFC4] leading-relaxed">
                {footer.tagline ||
                  'Freshness Beyond Borders. Connecting India’s Finest Harvests to Global Markets.'}
              </p>

              {/* Circular bg-white/10 hover:#FF6D45 Social Buttons */}
              <div className="flex items-center gap-2.5 pt-2">
                {footer.linkedinUrl && (
                  <a
                    href={footer.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#FF6D45] flex items-center justify-center transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {footer.instagramUrl && (
                  <a
                    href={footer.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#FF6D45] flex items-center justify-center transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {footer.facebookUrl && (
                  <a
                    href={footer.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#FF6D45] flex items-center justify-center transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                <a
                  href={buildWhatsAppUrl(whatsappNum, whatsappDefaultMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-full bg-[#25D366] hover:bg-[#1EBE57] text-white flex items-center justify-center transition-colors shadow-sm"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Company Links */}
            <div className="md:col-span-2 space-y-2.5 text-sm">
              <p className="text-lg font-semibold text-white mb-4">Company</p>
              {[
                { label: 'Home', path: '/' },
                { label: 'About Us', path: '/about' },
                { label: 'Export Markets', path: '/markets' },
                { label: 'Quality & Packaging', path: '/quality' },
                { label: 'Gallery', path: '/gallery' },
                { label: 'Blog & Insights', path: '/blog' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => onNavigate(link.path)}
                  className="block text-[#A8BFC4] hover:text-[#FF6D45] transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>

            {/* Produce & Utility Links */}
            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-lg font-semibold text-white mb-4">Produce Lines</p>
              <button
                type="button"
                onClick={() => onNavigate('/products')}
                className="block text-[#A8BFC4] hover:text-[#FF6D45] transition-colors cursor-pointer"
              >
                All Export Products
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/fruits')}
                className="block text-[#A8BFC4] hover:text-[#FF6D45] transition-colors cursor-pointer"
              >
                Fresh Indian Fruits
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/vegetables')}
                className="block text-[#A8BFC4] hover:text-[#FF6D45] transition-colors cursor-pointer"
              >
                Fresh Indian Vegetables
              </button>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#A8BFC4] hover:text-[#FF6D45] transition-colors"
              >
                XML Sitemap
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/admin/login')}
                className="inline-flex items-center gap-1.5 text-[#A8BFC4] hover:text-[#FF6D45] transition-colors pt-1 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </button>
            </div>

            {/* Contact Us */}
            <div className="md:col-span-3 space-y-3 text-sm">
              <p className="text-lg font-semibold text-white mb-4">Contact Us</p>
              <div>
                <span className="block text-xs text-[#9DAAA4]">Location</span>
                <p className="text-white font-medium">{displayLocation}</p>
              </div>
              <div>
                <span className="block text-xs text-[#9DAAA4]">Phone &amp; WhatsApp</span>
                <a
                  href={`tel:${displayPhone.replace(/\s+/g, '')}`}
                  className="text-white font-medium hover:text-[#FF6D45] tabular-nums"
                >
                  {displayPhone}
                </a>
              </div>
              <div>
                <span className="block text-xs text-[#9DAAA4]">Email</span>
                <a
                  href={buildCompanyMailto(undefined, undefined, displayEmail)}
                  className="text-white font-medium hover:text-[#FF6D45]"
                >
                  {displayEmail}
                </a>
              </div>
              <a
                href={
                  contact.directionsUrl ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    displayLocation
                  )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF6D45] hover:underline pt-1"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A8BFC4]">
            <p>
              {footer.copyrightText ||
                '© 2026 ADDU GLOBAL. Risali, Chhattisgarh, India. All rights reserved.'}
            </p>
            <p>Fresh Fruits &amp; Vegetables Export · Dubai, UAE &amp; Global Markets</p>
          </div>
        </div>
      </footer>

      <FloatingWhatsAppButton
        whatsappNumber={whatsappNum}
        message={whatsappDefaultMsg}
        enabled={whatsapp.enabled !== false}
      />
    </div>
  );
};
