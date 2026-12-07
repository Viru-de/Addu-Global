import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import { GalleryImage } from '../types/index.ts';
import { applySeoMeta } from '../lib/seo.ts';

interface GalleryPageProps {
  initialImages?: GalleryImage[];
  onRequestQuote: () => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({
  initialImages = [],
  onRequestQuote,
}) => {
  const [images, setImages] = useState<GalleryImage[]>(initialImages);
  const [loading, setLoading] = useState(initialImages.length === 0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadGallery = useCallback(async () => {
    try {
      const res = await fetch('/api/gallery');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.items)) {
        setImages(data.items);
      }
    } catch {
      // Keep already-loaded images cleanly on transient network issues
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(images.map((img) => img.category).filter(Boolean)));
    return ['All', ...unique];
  }, [images]);

  const filteredImages = useMemo(() => {
    if (selectedCategory === 'All') return images;
    return images.filter((img) => img.category === selectedCategory);
  }, [images, selectedCategory]);

  // Keep lightbox index bounded cleanly
  const activeItem =
    lightboxIndex !== null && filteredImages[lightboxIndex]
      ? filteredImages[lightboxIndex]
      : null;

  const goPrev = useCallback(() => {
    if (filteredImages.length === 0) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev - 1 + filteredImages.length) % filteredImages.length
    );
  }, [filteredImages.length]);

  const goNext = useCallback(() => {
    if (filteredImages.length === 0) return;
    setLightboxIndex((prev) =>
      prev === null ? 0 : (prev + 1) % filteredImages.length
    );
  }, [filteredImages.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, goPrev, goNext]);

  useEffect(() => {
    applySeoMeta({
      title: 'Export Gallery & Operations Showcase | ADDU GLOBAL',
      description:
        'Explore ADDU GLOBAL export operations: fresh Indian fruits and vegetables, sorting facilities, export cartons, cold-chain logistics, and global shipments.',
      keywords:
        'Addu Global gallery, Indian fruit export photos, export packaging India, cold chain produce logistics, Dubai produce exporter gallery',
      canonicalPath: '/gallery',
      schemaJsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ImageGallery',
        name: 'ADDU GLOBAL Export & Operations Gallery',
        description:
          'Fresh Indian produce, farm sourcing, export packaging, warehouses, and international logistics.',
        url: `${window.location.origin}/gallery`,
        associatedMedia: filteredImages.slice(0, 20).map((img) => ({
          '@type': 'ImageObject',
          name: img.title,
          description: img.description || img.altText || img.title,
          contentUrl: `${window.location.origin}${img.imageUrl}`,
        })),
      },
    });
  }, [filteredImages]);

  return (
    <div className="bg-[#0B4654] text-white">
      {/* Page Hero Header matching Addu Global layout rhythm */}
      <section className="pt-12 pb-10 lg:pt-16 lg:pb-12 border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-5 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl">
              <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-xs sm:text-sm font-medium uppercase tracking-wider mb-4">
                OPERATIONS &amp; PRODUCE GALLERY
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-[52px] font-semibold tracking-tight leading-[1.12] text-balance">
                Fresh Produce, Export Packaging &amp; Logistics in Action
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#A8BFC4] leading-relaxed max-w-2xl">
                A visual look inside ADDU GLOBAL’s farm harvests, grading tables, export-grade cartons, warehousing facilities, and shipments bound for Dubai, GCC, and international markets.
              </p>
            </div>

            <button
              type="button"
              onClick={onRequestQuote}
              className="dtbtn px-6 py-3.5 text-sm font-medium gap-3 self-start lg:self-auto whitespace-nowrap cursor-pointer"
            >
              <span>Request Export Quote</span>
              <span className="w-px h-4 bg-white/60" aria-hidden="true" />
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Filter Bar & Gallery Grid */}
      <section className="py-12 lg:py-16">
        <div className="max-w-[1320px] mx-auto px-5 lg:px-10 space-y-10">
          {/* Category Filter Chips */}
          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Gallery Categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-[30px] border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#FF6D45] text-white border-[#FF6D45]'
                      : 'bg-[#15505E] text-[#A8BFC4] border-white/10 hover:text-white hover:border-white/30'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-[#15505E] rounded-[24px] p-4 h-80 animate-pulse"
                />
              ))}
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="bg-[#15505E] rounded-[24px] p-12 text-center space-y-4 border border-white/10">
              <div className="w-14 h-14 rounded-full bg-[#0B4654] text-[#FF6D45] flex items-center justify-center mx-auto">
                <Camera className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-semibold text-white">
                Gallery Photos Coming Soon
              </h2>
              <p className="text-sm text-[#A8BFC4] max-w-lg mx-auto leading-relaxed">
                Our team updates this gallery directly from our sourcing, packing, and export operations. Reach out directly for product specification sheets and live shipment photos.
              </p>
              <button
                type="button"
                onClick={onRequestQuote}
                className="dtbtn px-6 py-3 text-sm font-medium gap-2.5 cursor-pointer"
              >
                <span>Contact Export Desk</span>
                <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredImages.map((img, index) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group text-left bg-[#15505E] rounded-[24px] p-4 hover:bg-[#1F5A68] transition-colors flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D45]"
                >
                  <div>
                    <div className="relative aspect-[4/3] w-full rounded-[16px] overflow-hidden bg-[#0B4654]">
                      <img
                        src={img.imageUrl}
                        alt={img.altText || img.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#0B4654]/85 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="pt-5 pb-2 px-2">
                      <span className="inline-block px-3.5 py-1 rounded-[20px] bg-white/10 text-[#FF6D45] text-xs font-medium mb-2.5">
                        {img.category}
                      </span>
                      <h2 className="text-lg sm:text-xl font-semibold text-white group-hover:text-[#FF853F] transition-colors">
                        {img.title}
                      </h2>
                      {img.description && (
                        <p className="mt-1.5 text-sm text-[#A8BFC4] line-clamp-2 leading-relaxed">
                          {img.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal with Previous/Next Navigation */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="bg-white text-[#0C2318] max-w-4xl w-full rounded-[24px] overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image Stage preserving natural aspect ratio */}
            <div className="relative bg-[#081F26] flex items-center justify-center min-h-[260px] max-h-[70vh]">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.altText || activeItem.title}
                className="max-h-[70vh] w-auto max-w-full object-contain"
              />

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close image preview"
                className="absolute top-3 right-3 w-10 h-10 bg-[#FF6D45] text-white rounded-full flex items-center justify-center hover:bg-[#0B4654] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {filteredImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-[#FF6D45] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/55 hover:bg-[#FF6D45] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/60 text-white text-xs font-mono tabular-nums">
                {lightboxIndex + 1} / {filteredImages.length}
              </span>
            </div>

            {/* Metadata Details */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-block px-3.5 py-1 rounded-[20px] bg-[#FAF0ED] text-[#FF6D45] text-xs font-medium">
                  {activeItem.category}
                </span>
                <h3 className="text-xl font-semibold text-[#0B4654] mt-2">
                  {activeItem.title}
                </h3>
                {activeItem.description && (
                  <p className="text-sm text-[#4D6459] mt-1 leading-relaxed">
                    {activeItem.description}
                  </p>
                )}
              </div>

              {filteredImages.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="px-3.5 py-2 text-xs font-semibold border border-[#0B4654]/20 text-[#0B4654] rounded-full hover:bg-[#F0FDFE] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="px-3.5 py-2 text-xs font-semibold border border-[#0B4654]/20 text-[#0B4654] rounded-full hover:bg-[#F0FDFE] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
