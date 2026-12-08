import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe2,
  Mail,
  PackageCheck,
} from 'lucide-react';
import { Product } from '../types/index.ts';
import { ProduceVisual } from './ProduceVisual.tsx';
import { EnquiryForm } from './EnquiryForm.tsx';
import { WhatsAppIcon } from './WhatsAppButton.tsx';
import { applySeoMeta } from '../lib/seo.ts';
import {
  buildCompanyMailto,
  buildWhatsAppUrl,
  COMPANY_CONFIG,
  resolveCompanyEmail,
  resolveWhatsAppNumber,
} from '../config/company.ts';

interface ProductDetailPageProps {
  slug: string;
  allProducts: Product[];
  whatsappNumber: string;
  whatsappDefaultMessage?: string;
  companyEmail?: string;
  onNavigate: (path: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  slug,
  allProducts,
  whatsappNumber,
  whatsappDefaultMessage = COMPANY_CONFIG.whatsappDefaultMessage,
  companyEmail = COMPANY_CONFIG.officialEmail,
  onNavigate,
}) => {
  const resolvedEmail = resolveCompanyEmail(companyEmail);
  const [product, setProduct] = useState<Product | null>(
    () => allProducts.find((p) => p.slug === slug) || null
  );
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [loading, setLoading] = useState(!product);

  useEffect(() => {
    const matched = allProducts.find((p) => p.slug === slug) || null;
    setProduct(matched);
    setSelectedImage(matched?.primaryImage || '');
  }, [slug, allProducts]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading((prev) => prev && !allProducts.some((p) => p.slug === slug));
      try {
        const res = await fetch(`/api/public/products/${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.product) {
            setProduct(data.product);
            setSelectedImage(data.product.primaryImage);
            setRelated(data.related || []);
          }
        } else {
          const local = allProducts.find((p) => p.slug === slug) || null;
          if (active) {
            setProduct(local);
            if (local) setSelectedImage(local.primaryImage);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug, allProducts]);

  useEffect(() => {
    if (!product) return;
    applySeoMeta({
      title: product.seoTitle || `${product.name} | ADDU GLOBAL Export`,
      description: product.seoDescription || product.shortDescription,
      keywords: product.seoKeywords || undefined,
      ogImage: product.primaryImage.startsWith('/') ? product.primaryImage : undefined,
      canonicalPath: product.canonicalUrl || `/products/${product.slug}`,
      schemaJsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.description,
          category: product.categoryName,
          brand: {
            '@type': 'Brand',
            name: 'ADDU GLOBAL',
          },
          countryOfOrigin: {
            '@type': 'Country',
            name: product.originCountry,
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: window.location.origin },
            {
              '@type': 'ListItem',
              position: 2,
              name: product.type === 'fruit' ? 'Fresh Fruits' : 'Fresh Vegetables',
              item: `${window.location.origin}/${product.type === 'fruit' ? 'fruits' : 'vegetables'}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: product.name,
              item: `${window.location.origin}/products/${product.slug}`,
            },
          ],
        },
      ],
    });
  }, [product]);

  if (loading) {
    return (
      <div className="max-w-[1320px] mx-auto px-5 lg:px-10 py-20">
        <div className="h-96 bg-[#15505E] rounded-[24px] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24 text-center text-white">
        <h1 className="text-3xl font-semibold">Product Not Found</h1>
        <p className="text-sm text-[#A8BFC4] mt-2">
          This produce item may have been archived or updated.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/products')}
          className="dtbtn mt-6 px-6 py-3 text-sm font-medium gap-2"
        >
          <span>Browse Export Catalogue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const gallery = [
    product.primaryImage,
    ...(product.galleryImages || []).filter((img) => img && img !== product.primaryImage),
  ];
  const activeImg = selectedImage || product.primaryImage;
  const specEntries = Object.entries(product.specifications || {});
  const cleanWa = resolveWhatsAppNumber(whatsappNumber);
  const waHref = buildWhatsAppUrl(
    cleanWa,
    `Hello Addu Global, I am interested in your export product (${product.name}). Please share more details.`
  );

  return (
    <div className="py-10 lg:py-16 bg-[#0B4654]">
      <div className="max-w-[1320px] mx-auto px-5 lg:px-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#A8BFC4] mb-8">
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="inline-flex items-center gap-1.5 text-[#FF6D45] font-semibold hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Products</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>{product.categoryName}</span>
          <span aria-hidden="true">/</span>
          <span className="text-white font-medium">{product.name}</span>
        </div>

        {/* Main Split Product Showcase (#F0FDFE rounded-30px card) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start bg-[#F0FDFE] text-[#0C2318] rounded-[30px] p-6 sm:p-8 lg:p-12">
          {/* Left Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-[4/3] w-full rounded-[20px] overflow-hidden bg-white">
              <ProduceVisual
                src={activeImg}
                alt={product.imageAlt || product.name}
                name={product.name}
                type={product.type}
              />
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`aspect-[4/3] rounded-[12px] overflow-hidden border transition-all ${
                      activeImg === img
                        ? 'border-[#FF6D45] ring-2 ring-[#FF6D45]/30'
                        : 'border-[#0C2318]/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProduceVisual
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      name={product.name}
                      type={product.type}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Specifications & WhatsApp Enquiry */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#FF6D45] font-semibold uppercase tracking-wider mb-3">
                <span className="px-3 py-1 rounded-[20px] border border-[#FF6D45]">
                  {product.categoryName}
                </span>
                <span className="text-[#4D6459]">{product.originRegion}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#0B4654]">{product.availabilityStatus}</span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-semibold text-[#0B4654] tracking-tight text-balance">
                {product.name}
              </h1>
              {product.showPrice && product.priceText && (
                <p className="mt-3 text-lg font-semibold text-[#0B4654] tabular-nums">
                  {product.priceText}
                </p>
              )}
              <p className="mt-4 text-sm sm:text-base text-[#4D6459] leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href="#product-enquiry-form"
                className="dtbtn px-6 py-3.5 text-sm font-medium gap-3"
              >
                <span>Request Export Quotation</span>
                <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-[45px] bg-[#25D366] hover:bg-[#1EBE57] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2.5 shadow-sm"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>WhatsApp Enquiry</span>
              </a>
              <a
                href={buildCompanyMailto(`Export Quotation – ${product.name}`, undefined, resolvedEmail)}
                className="px-5 py-3.5 rounded-[45px] border border-[#0B4654]/20 bg-white text-[#0B4654] text-sm font-medium hover:border-[#FF6D45] hover:text-[#FF6D45] transition-colors inline-flex items-center gap-2"
              >
                <Mail className="w-4 h-4 text-[#FF6D45]" />
                <span>{resolvedEmail}</span>
              </a>
            </div>

            {/* Varieties & Packaging */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-y border-[#0C2318]/12">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0B4654] mb-2">
                  Available Varieties
                </h2>
                <ul className="space-y-1.5 text-sm text-[#4D6459]">
                  {product.varieties.length > 0 ? (
                    product.varieties.map((v) => (
                      <li key={v} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#FF6D45] shrink-0" />
                        <span>{v}</span>
                      </li>
                    ))
                  ) : (
                    <li>Standard export grade</li>
                  )}
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0B4654] mb-2">
                  Packaging Options
                </h2>
                <ul className="space-y-1.5 text-sm text-[#4D6459]">
                  {product.packagingOptions.map((pkg) => (
                    <li key={pkg} className="flex items-center gap-2">
                      <PackageCheck className="w-4 h-4 text-[#FF6D45] shrink-0" />
                      <span>{pkg}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Export Specifications Table */}
            {specEntries.length > 0 && (
              <div>
                <h2 className="text-sm font-semibold text-[#0B4654] mb-3">
                  Export Specifications
                </h2>
                <div className="bg-white border border-[#0C2318]/10 rounded-[16px] overflow-hidden">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-[#0C2318]/10">
                      {specEntries.map(([key, val]) => (
                        <tr key={key}>
                          <td className="px-4 py-2.5 font-medium text-[#4D6459] w-2/5">
                            {key}
                          </td>
                          <td className="px-4 py-2.5 text-[#0B4654] font-semibold tabular-nums">
                            {val}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2.5 text-sm text-[#0C2318]">
              <Globe2 className="w-4 h-4 text-[#FF6D45] mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-[#0B4654]">Target Markets: </span>
                <span className="text-[#4D6459]">{product.exportDestinations.join(' · ')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Enquiry Form (#F0FDFE Rounded-30px) */}
        <div
          id="product-enquiry-form"
          className="mt-10 bg-[#F0FDFE] text-[#0C2318] rounded-[30px] p-6 sm:p-10"
        >
          <div className="max-w-3xl mb-6">
            <span className="inline-block px-5 py-1 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-xs font-medium uppercase tracking-wider mb-3">
              B2B EXPORT QUOTATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#0B4654]">
              Enquire About {product.name}
            </h2>
            <p className="text-sm text-[#4D6459] mt-1">
              Share your destination country, carton configuration, and approximate volume, or email{' '}
              <a
                href={buildCompanyMailto(`Export Enquiry – ${product.name}`, undefined, resolvedEmail)}
                className="font-semibold text-[#0B4654] hover:text-[#FF6D45] underline"
              >
                {resolvedEmail}
              </a>
              .
            </p>
          </div>
          <EnquiryForm
            products={allProducts}
            defaultProduct={product}
            source="product_page"
            whatsappNumber={cleanWa}
            whatsappMessage={whatsappDefaultMessage}
          />
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-6">
              Related Export Produce
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate(`/products/${item.slug}`)}
                  className="bg-[#15505E] rounded-[20px] overflow-hidden cursor-pointer hover:bg-[#1F5A68] transition-colors group"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <ProduceVisual
                      src={item.primaryImage}
                      alt={item.imageAlt || item.name}
                      name={item.name}
                      type={item.type}
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] text-[#FF6D45] font-medium uppercase tracking-wider">
                      {item.categoryName} · {item.originCountry}
                    </p>
                    <h3 className="text-base font-semibold text-white group-hover:text-[#FF853F] mt-1">
                      {item.name}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
