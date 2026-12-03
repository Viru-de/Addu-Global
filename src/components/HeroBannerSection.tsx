import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Globe,
  MessageCircle,
} from 'lucide-react';
import { HeroBanner, HeroConfigSettings } from '../types/index.ts';

interface HeroBannerSectionProps {
  banners: HeroBanner[];
  heroConfig?: HeroConfigSettings;
  fallbackWhatsapp?: string;
  onActionUrl: (url: string) => void;
  previewViewport?: 'desktop' | 'tablet' | 'mobile' | null;
}

function hexToRgb(hex: string): string {
  const clean = (hex || '#0B4654').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return '11, 70, 84';
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

export const HeroBannerSection: React.FC<HeroBannerSectionProps> = ({
  banners,
  heroConfig,
  fallbackWhatsapp = '+91 97558 48187',
  onActionUrl,
  previewViewport = null,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = banners.length > 0 ? activeIndex % banners.length : 0;

  useEffect(() => {
    setActiveIndex(0);
  }, [banners.length]);

  useEffect(() => {
    if (banners.length <= 1) return;
    if (heroConfig?.autoSlide === false) return;
    const seconds = Math.max(2, Math.min(20, Number(heroConfig?.slideIntervalSeconds) || 6));
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [banners.length, heroConfig?.autoSlide, heroConfig?.slideIntervalSeconds]);

  if (!banners || banners.length === 0) {
    return null;
  }

  const activeBanner = banners[safeIndex];
  const baseOpacity = Math.max(0, Math.min(0.95, (activeBanner.overlayOpacity ?? 64) / 100));
  const rgb = hexToRgb(activeBanner.overlayColor || '#0B4654');

  // Directional Loginet Demo 06 Lite petrol-teal photographic gradient overlay
  const leftAlpha = Math.min(0.96, baseOpacity + 0.22).toFixed(2);
  const midAlpha = Math.min(0.92, baseOpacity + 0.08).toFixed(2);
  const rightAlpha = Math.max(0.08, baseOpacity - 0.28).toFixed(2);

  const whatsappRaw = activeBanner.whatsappNumber || fallbackWhatsapp || '+91 97558 48187';
  const whatsappDigits = whatsappRaw.replace(/[^0-9]/g, '') || '919755848187';
  const headlineLines = String(activeBanner.headline || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const isPreview = previewViewport !== null;
  const isMobilePreview = previewViewport === 'mobile';
  const isTabletPreview = previewViewport === 'tablet';

  const containerHeightClass = isMobilePreview
    ? 'min-h-[560px]'
    : isTabletPreview
    ? 'min-h-[600px]'
    : 'min-h-[580px] sm:min-h-[640px] lg:min-h-[750px]';

  const headingSizeClass = isMobilePreview
    ? 'text-[28px] leading-[1.12]'
    : isTabletPreview
    ? 'text-[44px] leading-[1.08]'
    : 'text-[30px] sm:text-[50px] lg:text-[66px] xl:text-[76px] leading-[1.07]';

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % banners.length);

  return (
    <section
      aria-label="Addu Global Fresh Produce Export Hero Banner"
      className={`relative w-full overflow-hidden bg-[#0B4654] ${containerHeightClass} flex items-center border-b border-white/10`}
    >
      {/* Full-Width Responsive Photography Layers */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        {banners.map((banner, idx) => {
          const isCurrent = idx === safeIndex;
          const desktopSrc = banner.desktopImage || banner.mobileImage;
          const mobileSrc = banner.mobileImage || banner.desktopImage;
          const imgPos = banner.imagePosition || 'center center';

          return (
            <div
              key={banner.id ?? idx}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {isPreview ? (
                <img
                  src={isMobilePreview ? mobileSrc : desktopSrc}
                  alt=""
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: imgPos }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <img
                    src={desktopSrc}
                    alt=""
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: imgPos }}
                    className="hidden md:block w-full h-full object-cover"
                  />
                  <img
                    src={mobileSrc}
                    alt=""
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: imgPos }}
                    className="block md:hidden w-full h-full object-cover"
                  />
                </>
              )}
            </div>
          );
        })}

        {/* Configurable Directional Gradient Overlay */}
        <div
          className="absolute inset-0 transition-all duration-300"
          style={{
            background: isMobilePreview
              ? `linear-gradient(180deg, rgba(${rgb}, ${leftAlpha}) 0%, rgba(${rgb}, ${midAlpha}) 58%, rgba(${rgb}, ${rightAlpha}) 100%)`
              : `linear-gradient(96deg, rgba(${rgb}, ${leftAlpha}) 0%, rgba(${rgb}, ${midAlpha}) 48%, rgba(${rgb}, ${rightAlpha}) 100%)`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(${rgb}, 0.28) 0%, transparent 25%, transparent 72%, rgba(${rgb}, 0.62) 100%)`,
          }}
        />
      </div>

      {/* Subtle Demo 06 Lite Architectural Framing Shapes */}
      <div
        className="pointer-events-none hidden lg:block absolute top-8 left-8 w-12 h-12 border-t-2 border-l-2 border-white/20"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none hidden lg:block absolute bottom-8 right-8 w-12 h-12 border-b-2 border-r-2 border-[#FF6D45]/45"
        aria-hidden="true"
      />

      {/* Foreground Content Container */}
      <div
        className={`relative z-10 w-full max-w-[1320px] mx-auto ${
          isMobilePreview
            ? 'px-5 py-12'
            : isTabletPreview
            ? 'px-8 py-14'
            : 'px-5 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24'
        }`}
      >
        <div className="max-w-4xl space-y-5 sm:space-y-6">
          {/* Top Eyebrow & Tasteful Export Indicators */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {activeBanner.eyebrow && (
              <div className="inline-flex items-center gap-3.5">
                <span className="w-9 h-[2px] bg-[#FF6D45] shrink-0" aria-hidden="true" />
                <span
                  className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#FF853F]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeBanner.eyebrow}
                </span>
              </div>
            )}

            {(activeBanner.serviceLabel || activeBanner.corridorLabel) && (
              <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-[30px] border border-white/20 bg-[#0B4654]/65 backdrop-blur-xs text-[11px] sm:text-xs font-medium text-[#F0FDFE]">
                {activeBanner.serviceLabel && (
                  <span className="inline-flex items-center gap-1.5 text-[#FF853F] font-semibold uppercase tracking-wider">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{activeBanner.serviceLabel}</span>
                  </span>
                )}
                {activeBanner.serviceLabel && activeBanner.corridorLabel && (
                  <span className="text-white/35" aria-hidden="true">
                    |
                  </span>
                )}
                {activeBanner.corridorLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF6D45]" />
                    <span>{activeBanner.corridorLabel}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Main Hero Headline (Demo 06 Lite Outfit Bold Uppercase) */}
          <h1
            className={`${headingSizeClass} font-semibold uppercase tracking-tight text-white text-balance drop-shadow-xs`}
          >
            {headlineLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>

          {/* Supporting Headline */}
          {activeBanner.supportingHeadline && (
            <p
              className="text-xs sm:text-base lg:text-lg font-semibold uppercase tracking-[0.14em] text-[#FF853F]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {activeBanner.supportingHeadline}
            </p>
          )}

          {/* Description */}
          {activeBanner.description && (
            <p
              className={`${
                isMobilePreview ? 'text-sm' : 'text-sm sm:text-base lg:text-[18px]'
              } text-[#F0FDFE]/90 max-w-2xl leading-relaxed font-normal`}
            >
              {activeBanner.description}
            </p>
          )}

          {/* CTA Buttons & Direct WhatsApp Action */}
          <div className="pt-2 flex flex-wrap items-center gap-3.5 sm:gap-4">
            {activeBanner.primaryCtaText && (
              <button
                type="button"
                onClick={() => onActionUrl(activeBanner.primaryCtaUrl || '#catalogue')}
                className="dtbtn px-6 sm:px-8 py-3.5 sm:py-4 text-xs sm:text-sm font-semibold uppercase tracking-wider gap-3 cursor-pointer shadow-lg shadow-black/20"
              >
                <span>{activeBanner.primaryCtaText}</span>
                <span className="w-px h-4 bg-white/55" aria-hidden="true" />
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {activeBanner.secondaryCtaText && (
              <button
                type="button"
                onClick={() => onActionUrl(activeBanner.secondaryCtaUrl || '#contact-enquiry')}
                className="px-6 sm:px-7 py-3.5 sm:py-4 rounded-[45px] border border-white/40 bg-[#0B4654]/65 backdrop-blur-xs text-white text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-white hover:text-[#0B4654] transition-all duration-300 cursor-pointer"
              >
                {activeBanner.secondaryCtaText}
              </button>
            )}

            {whatsappRaw && (
              <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                  'Hello ADDU GLOBAL, I would like to discuss wholesale fresh fruit & vegetable exports from India.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3.5 sm:py-4 rounded-[45px] border border-[#FF6D45]/55 bg-[#0C2318]/65 backdrop-blur-xs text-white text-xs sm:text-sm font-medium hover:border-[#FF6D45] hover:bg-[#FF6D45] transition-all duration-300 inline-flex items-center gap-2.5"
              >
                <MessageCircle className="w-4 h-4 text-[#FF853F]" />
                <span className="font-mono">{whatsappRaw}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Multi-Banner Slider Controls */}
      {banners.length > 1 && (
        <>
          {heroConfig?.showArrows !== false && (
            <div className="hidden sm:flex items-center gap-2.5 absolute bottom-7 right-6 lg:right-12 z-20">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous hero banner"
                className="w-10 h-10 rounded-full border border-white/30 bg-[#0B4654]/75 text-white hover:bg-[#FF6D45] hover:border-[#FF6D45] transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next hero banner"
                className="w-10 h-10 rounded-full border border-white/30 bg-[#0B4654]/75 text-white hover:bg-[#FF6D45] hover:border-[#FF6D45] transition-colors flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {heroConfig?.showDots !== false && (
            <div className="absolute bottom-7 left-5 sm:left-8 lg:left-12 z-20 flex items-center gap-2">
              {banners.map((b, idx) => (
                <button
                  key={b.id ?? idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'w-8 bg-[#FF6D45]'
                      : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
              <span className="ml-2 text-xs font-mono text-white/80 tabular-nums">
                {String(safeIndex + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
};
