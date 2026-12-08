import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import {
  buildCompanyMailto,
  buildWhatsAppUrl,
  COMPANY_CONFIG,
  resolveCompanyEmail,
  resolveWhatsAppNumber,
} from '../config/company.ts';
import { WhatsAppIcon } from './WhatsAppButton.tsx';

interface NavbarProps {
  currentPath: string;
  companyName?: string;
  tagline?: string;
  locationTitle?: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  whatsappDefaultMessage?: string;
  onNavigate: (path: string) => void;
  onRequestQuote: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  companyName = COMPANY_CONFIG.companyName,
  tagline = COMPANY_CONFIG.tagline,
  locationTitle = COMPANY_CONFIG.locationTitle,
  email = COMPANY_CONFIG.officialEmail,
  phone = COMPANY_CONFIG.phone,
  whatsappNumber = COMPANY_CONFIG.whatsappNumber,
  whatsappDefaultMessage = COMPANY_CONFIG.whatsappDefaultMessage,
  onNavigate,
  onRequestQuote,
}) => {
  const resolvedEmail = resolveCompanyEmail(email);
  const mailtoHref = buildCompanyMailto(undefined, undefined, resolvedEmail);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);

  const cleanWa = resolveWhatsAppNumber(whatsappNumber || phone);
  const waHref = buildWhatsAppUrl(cleanWa, whatsappDefaultMessage);

  const handleLink = (path: string) => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
    setMobileProductsOpen(false);
    onNavigate(path);
  };

  // Close drawer on Escape key and lock background body scroll while drawer is open
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  // Close drawer automatically if resized up to desktop breakpoint (>= 1024px)
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024 && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [mobileOpen]);

  const isProductsActive =
    currentPath.startsWith('/products') ||
    currentPath === '/fruits' ||
    currentPath === '/vegetables';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-sm w-full max-w-full">
        {/* Slim Coral-Orange Top Information Strip (.loginet-header-top: #FF6D45) */}
        <div className="hidden md:block bg-[#FF6D45] text-white text-xs">
          <div className="max-w-[1320px] mx-auto px-5 lg:px-6 xl:px-10 h-10 flex items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-5 min-w-0 truncate">
              <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium">
                <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
                <span>{locationTitle}</span>
              </span>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 hover:text-[#0C2318] transition-colors whitespace-nowrap font-medium"
              >
                <Mail className="w-3.5 h-3.5 text-white shrink-0" />
                <span>{resolvedEmail}</span>
              </a>
            </div>
            <div className="flex items-center gap-5 shrink-0">
              <span className="text-white/95 font-medium hidden xl:inline">{tagline}</span>
              <a
                href={`tel:${phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#0C2318] transition-colors tabular-nums whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5 text-white shrink-0" />
                <span>{phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Sticky White Navigation Bar */}
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-6 xl:px-10 h-16 sm:h-20 flex items-center justify-between gap-3 lg:gap-4 xl:gap-6 min-w-0">
          {/* Brand Logo & Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/');
            }}
            className="flex items-center gap-2.5 sm:gap-3 text-[#0B4654] whitespace-nowrap min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D45] rounded-lg"
          >
            <svg
              width="36"
              height="36"
              viewBox="0 0 38 38"
              fill="none"
              aria-hidden="true"
              className="shrink-0 w-9 h-9"
            >
              <rect width="38" height="38" rx="10" fill="#0B4654" />
              <path d="M10 26 C10 16.5 17 10.5 27.5 10.5 C27.5 20 20.5 26 10 26 Z" fill="#15505E" />
              <path
                d="M11 26 C15.5 21.5 20.5 16.5 25.5 12.5"
                stroke="#FF6D45"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="25.5" cy="12.5" r="2.2" fill="#FF6D45" />
            </svg>
            <div className="min-w-0">
              <span className="font-bold text-lg sm:text-xl tracking-tight uppercase block leading-none truncate">
                {companyName}
              </span>
              <span className="text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FF6D45] block mt-0.5 truncate">
                Fresh Produce Export
              </span>
            </div>
          </a>

          {/* Desktop Nav Links (1024px and above) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center lg:gap-3 xl:gap-6 2xl:gap-7 lg:text-[13px] xl:text-[15px] font-medium text-[#0C2318] min-w-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/');
              }}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                currentPath === '/' ? 'text-[#FF6D45] font-semibold' : ''
              }`}
            >
              Home
            </a>

            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/about');
              }}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                currentPath === '/about' ? 'text-[#FF6D45] font-semibold' : ''
              }`}
            >
              About Us
            </a>

            <div
              className="relative"
              onMouseEnter={() => setProductsMenuOpen(true)}
              onMouseLeave={() => setProductsMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProductsMenuOpen((v) => !v)}
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                  isProductsActive ? 'text-[#FF6D45] font-semibold' : ''
                }`}
                aria-expanded={productsMenuOpen}
                aria-haspopup="true"
              >
                <span>Products</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {productsMenuOpen && (
                <div className="absolute left-0 top-full pt-2 w-56 z-50">
                  <div className="bg-white border border-[#0C2318]/10 rounded-[16px] shadow-xl py-2 overflow-hidden">
                    <a
                      href="/products"
                      onClick={(e) => {
                        e.preventDefault();
                        handleLink('/products');
                      }}
                      className="block px-5 py-2.5 text-sm font-medium text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45] whitespace-nowrap"
                    >
                      All Export Produce
                    </a>
                    <a
                      href="/fruits"
                      onClick={(e) => {
                        e.preventDefault();
                        handleLink('/fruits');
                      }}
                      className="block px-5 py-2.5 text-sm font-medium text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45] whitespace-nowrap"
                    >
                      Fresh Fruits
                    </a>
                    <a
                      href="/vegetables"
                      onClick={(e) => {
                        e.preventDefault();
                        handleLink('/vegetables');
                      }}
                      className="block px-5 py-2.5 text-sm font-medium text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45] whitespace-nowrap"
                    >
                      Fresh Vegetables
                    </a>
                  </div>
                </div>
              )}
            </div>

            <a
              href="/markets"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/markets');
              }}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                currentPath === '/markets' ? 'text-[#FF6D45] font-semibold' : ''
              }`}
            >
              Export Markets
            </a>

            <a
              href="/quality"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/quality');
              }}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                currentPath === '/quality' ? 'text-[#FF6D45] font-semibold' : ''
              }`}
            >
              Quality &amp; Packaging
            </a>

            <a
              href="/gallery"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/gallery');
              }}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                currentPath === '/gallery' || currentPath === '/images'
                  ? 'text-[#FF6D45] font-semibold'
                  : ''
              }`}
            >
              Gallery
            </a>

            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/blog');
              }}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                currentPath.startsWith('/blog') ? 'text-[#FF6D45] font-semibold' : ''
              }`}
            >
              Blog
            </a>

            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/contact');
              }}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] ${
                currentPath === '/contact' ? 'text-[#FF6D45] font-semibold' : ''
              }`}
            >
              Contact
            </a>
          </nav>

          {/* Coral Pill Primary CTA (.dtbtn) + Tablet/Mobile Hamburger Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onRequestQuote}
              className="dtbtn hidden sm:inline-flex items-center gap-2.5 lg:gap-2 xl:gap-3 px-4 lg:px-4 xl:px-6 py-2.5 lg:py-2.5 xl:py-3 text-sm xl:text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Get A Quote</span>
              <span className="w-px h-4 bg-white/60" aria-hidden="true" />
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2.5 rounded-full text-[#0B4654] bg-[#F0FDFE] border border-[#0B4654]/15 hover:bg-[#FF6D45] hover:text-white hover:border-[#FF6D45] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Backdrop + Slide-Out Drawer (<1024px) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        {/* Backdrop overlay - outside click closes */}
        <div
          className="fixed inset-0 bg-[#0C2318]/55 backdrop-blur-[2px]"
          onClick={() => setMobileOpen(false)}
        />

        {/* Slide-in Drawer Panel */}
        <aside
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className={`fixed top-0 right-0 bottom-0 w-[88vw] max-w-[360px] bg-white shadow-2xl flex flex-col justify-between overflow-y-auto transition-transform duration-300 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            {/* Drawer Header */}
            <div className="px-5 h-16 sm:h-20 flex items-center justify-between border-b border-[#0C2318]/10 bg-[#0B4654] text-white shrink-0">
              <div className="min-w-0">
                <p className="font-bold text-base uppercase tracking-tight truncate">
                  {companyName}
                </p>
                <p className="text-[11px] text-[#FF6D45] font-semibold tracking-wide truncate">
                  {tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="min-w-[44px] min-h-[44px] rounded-full bg-white/10 hover:bg-[#FF6D45] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Vertical Navigation Links */}
            <nav className="p-4 space-y-1.5" aria-label="Mobile Menu Links">
              <button
                type="button"
                onClick={() => handleLink('/')}
                className={`w-full text-left px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] flex items-center justify-between transition-colors ${
                  currentPath === '/'
                    ? 'bg-[#FAF0ED] text-[#FF6D45] font-semibold'
                    : 'text-[#0C2318] hover:bg-[#F0FDFE]'
                }`}
              >
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={() => handleLink('/about')}
                className={`w-full text-left px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] flex items-center justify-between transition-colors ${
                  currentPath === '/about'
                    ? 'bg-[#FAF0ED] text-[#FF6D45] font-semibold'
                    : 'text-[#0C2318] hover:bg-[#F0FDFE]'
                }`}
              >
                <span>About Us</span>
              </button>

              {/* Products Expandable Submenu */}
              <div className="rounded-[14px] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobileProductsOpen((v) => !v)}
                  aria-expanded={mobileProductsOpen}
                  className={`w-full text-left px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] flex items-center justify-between transition-colors ${
                    isProductsActive
                      ? 'bg-[#FAF0ED] text-[#FF6D45] font-semibold'
                      : 'text-[#0C2318] hover:bg-[#F0FDFE]'
                  }`}
                >
                  <span>Products</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      mobileProductsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileProductsOpen && (
                  <div className="pl-4 pr-2 py-1 space-y-1 bg-[#F0FDFE]/60 rounded-b-[14px]">
                    {[
                      { label: 'All Export Products', path: '/products' },
                      { label: 'Fresh Fruits', path: '/fruits' },
                      { label: 'Fresh Vegetables', path: '/vegetables' },
                    ].map((sub) => (
                      <button
                        key={sub.path}
                        type="button"
                        onClick={() => handleLink(sub.path)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-[10px] text-sm font-medium min-h-[44px] flex items-center transition-colors ${
                          currentPath === sub.path
                            ? 'text-[#FF6D45] font-semibold bg-white'
                            : 'text-[#0B4654] hover:bg-white'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {[
                { label: 'Export Markets', path: '/markets' },
                { label: 'Quality & Packaging', path: '/quality' },
                { label: 'Gallery', path: '/gallery' },
                { label: 'Blog', path: '/blog' },
                { label: 'Contact', path: '/contact' },
              ].map((item) => {
                const isActive =
                  item.path === '/blog'
                    ? currentPath.startsWith('/blog')
                    : currentPath === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleLink(item.path)}
                    className={`w-full text-left px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[#FAF0ED] text-[#FF6D45] font-semibold'
                        : 'text-[#0C2318] hover:bg-[#F0FDFE]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Drawer Actions & Direct Contact Footer */}
          <div className="p-5 border-t border-[#0C2318]/10 bg-[#F0FDFE]/70 space-y-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestQuote();
              }}
              className="dtbtn w-full min-h-[48px] py-3.5 px-6 text-sm font-semibold gap-3 justify-center cursor-pointer"
            >
              <span>Get A Quote</span>
              <span className="w-px h-4 bg-white/60" aria-hidden="true" />
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="w-full min-h-[46px] py-3 px-5 rounded-[45px] bg-[#25D366] hover:bg-[#1EBE57] text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>WhatsApp Export Enquiry</span>
            </a>

            <div className="pt-2 space-y-1.5 text-xs text-[#4D6459]">
              <a
                href={`tel:${phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 font-semibold text-[#0B4654] hover:text-[#FF6D45] py-1 tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#FF6D45] shrink-0" />
                <span>{phone}</span>
              </a>
              <a
                href={mailtoHref}
                className="flex items-center gap-2 hover:text-[#0B4654] py-0.5 truncate"
              >
                <Mail className="w-3.5 h-3.5 text-[#FF6D45] shrink-0" />
                <span className="truncate">{resolvedEmail}</span>
              </a>
              <p className="flex items-center gap-2 pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#FF6D45] shrink-0" />
                <span>{locationTitle}</span>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
};
