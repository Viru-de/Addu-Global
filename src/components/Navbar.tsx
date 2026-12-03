import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  companyName?: string;
  tagline?: string;
  locationTitle?: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  onNavigate: (path: string) => void;
  onRequestQuote: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  companyName = 'ADDU GLOBAL',
  tagline = 'Freshness Beyond Borders.',
  locationTitle = 'Risali, Chhattisgarh, India',
  email = 'exports@adduglobal.com',
  phone = '+91 97558 48187',
  whatsappNumber = '919755848187',
  onNavigate,
  onRequestQuote,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  const isProductsActive =
    currentPath.startsWith('/products') ||
    currentPath === '/fruits' ||
    currentPath === '/vegetables';

  const cleanWa = (whatsappNumber || phone).replace(/[^0-9]/g, '') || '919755848187';
  const cleanPhoneHref = `tel:${(phone || '+919755848187').replace(/\s+/g, '')}`;
  const whatsappHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hello ADDU GLOBAL, I would like to enquire about fresh fruits & vegetables export from India.'
  )}`;

  const handleLink = (path: string) => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
    setMobileProductsOpen(false);
    onNavigate(path);
  };

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
  }, [currentPath]);

  // Escape key closes open mobile or dropdown menus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileOpen) {
          setMobileOpen(false);
          toggleBtnRef.current?.focus();
        }
        if (productsMenuOpen) {
          setProductsMenuOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, productsMenuOpen]);

  // Outside click / touch closes mobile menu
  useEffect(() => {
    if (!mobileOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [mobileOpen]);

  // Automatically close mobile drawer when resizing up to desktop (1024px+)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setMobileOpen(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <>
      {/* Backdrop Overlay behind sticky header & mobile drawer */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-50 bg-[#0C2318]/45 backdrop-blur-[1px] lg:hidden transition-opacity duration-300 ${
          mobileOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      <header
        ref={headerRef}
        className="sticky top-0 z-[60] bg-white shadow-sm w-full"
      >
        {/* Slim Coral-Orange Top Information Strip (.loginet-header-top: #FF6D45) */}
        <div className="hidden md:block bg-[#FF6D45] text-white text-xs">
          <div className="max-w-[1320px] mx-auto px-5 lg:px-6 xl:px-10 h-10 flex items-center justify-between gap-4 lg:gap-6">
            <div className="flex items-center gap-4 lg:gap-6 min-w-0 truncate">
              <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium min-w-0">
                <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="truncate">{locationTitle}</span>
              </span>
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 hover:text-[#0C2318] transition-colors whitespace-nowrap font-medium shrink-0"
              >
                <Mail className="w-3.5 h-3.5 text-white shrink-0" />
                <span>{email}</span>
              </a>
            </div>
            <div className="flex items-center gap-4 lg:gap-6 shrink-0">
              <span className="text-white/95 font-medium hidden xl:inline">{tagline}</span>
              <a
                href={cleanPhoneHref}
                className="inline-flex items-center gap-2 font-semibold text-white hover:text-[#0C2318] transition-colors tabular-nums whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5 text-white shrink-0" />
                <span>{phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Sticky White Navigation Bar */}
        <div className="max-w-[1320px] mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 xl:px-10 h-20 flex items-center justify-between gap-3 sm:gap-4 xl:gap-6">
          {/* Brand Logo & Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLink('/');
            }}
            className="flex items-center gap-2.5 sm:gap-3 text-[#0B4654] min-w-0 shrink lg:shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D45] rounded-lg"
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 38 38"
              fill="none"
              aria-hidden="true"
              className="w-9 h-9 sm:w-[38px] sm:h-[38px] shrink-0"
            >
              <rect width="38" height="38" rx="10" fill="#0B4654" />
              <path
                d="M10 26 C10 16.5 17 10.5 27.5 10.5 C27.5 20 20.5 26 10 26 Z"
                fill="#15505E"
              />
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
              <span className="text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#FF6D45] block mt-0.5 truncate">
                Fresh Produce Export
              </span>
            </div>
          </a>

          {/* Desktop Nav Links (1024px and above) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center lg:gap-3.5 xl:gap-7 lg:text-[13.5px] xl:text-[15px] font-medium text-[#0C2318] min-w-0"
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
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#FF6D45] cursor-pointer ${
                  isProductsActive ? 'text-[#FF6D45] font-semibold' : ''
                }`}
                aria-expanded={productsMenuOpen}
              >
                <span>Products</span>
                <ChevronDown className="w-4 h-4" />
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
              className="dtbtn hidden sm:inline-flex items-center gap-2.5 xl:gap-3 px-4 xl:px-6 py-2.5 xl:py-3 text-[13.5px] xl:text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Get A Quote</span>
              <span className="w-px h-4 bg-white/60" aria-hidden="true" />
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              ref={toggleBtnRef}
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2.5 rounded-full text-[#0B4654] bg-[#F0FDFE] hover:bg-[#FF6D45] hover:text-white active:scale-95 transition-all duration-200 min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0 touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D45]"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer (below 1024px) */}
        <div
          id="mobile-navigation-drawer"
          aria-hidden={!mobileOpen}
          className={`lg:hidden absolute inset-x-0 top-full z-[60] bg-white border-t border-[#0C2318]/10 shadow-2xl overflow-y-auto overscroll-contain max-h-[calc(100dvh-5rem)] md:max-h-[calc(100dvh-7.5rem)] transition-all duration-300 ease-out origin-top ${
            mobileOpen
              ? 'opacity-100 translate-y-0 visible pointer-events-auto'
              : 'opacity-0 -translate-y-2 invisible pointer-events-none'
          }`}
        >
          <nav
            aria-label="Mobile Navigation"
            className="pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-1.5"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/');
              }}
              tabIndex={mobileOpen ? 0 : -1}
              className={`flex items-center w-full px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] transition-colors touch-manipulation ${
                currentPath === '/'
                  ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                  : 'text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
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
              tabIndex={mobileOpen ? 0 : -1}
              className={`flex items-center w-full px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] transition-colors touch-manipulation ${
                currentPath === '/about'
                  ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                  : 'text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
              }`}
            >
              About Us
            </a>

            {/* Products with expandable sub-categories */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setMobileProductsOpen((v) => !v)}
                tabIndex={mobileOpen ? 0 : -1}
                aria-expanded={mobileProductsOpen}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] transition-colors touch-manipulation cursor-pointer ${
                  isProductsActive
                    ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                    : 'text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
                }`}
              >
                <span>Products</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    mobileProductsOpen ? 'rotate-180 text-[#FF6D45]' : ''
                  }`}
                />
              </button>

              {mobileProductsOpen && (
                <div className="pl-4 space-y-1 border-l-2 border-[#FF6D45]/30 ml-4">
                  <a
                    href="/products"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink('/products');
                    }}
                    tabIndex={mobileOpen ? 0 : -1}
                    className={`flex items-center w-full px-3.5 py-2.5 rounded-[12px] text-sm font-medium min-h-[42px] transition-colors touch-manipulation ${
                      currentPath === '/products'
                        ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                        : 'text-[#4D6459] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
                    }`}
                  >
                    All Export Produce
                  </a>
                  <a
                    href="/fruits"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink('/fruits');
                    }}
                    tabIndex={mobileOpen ? 0 : -1}
                    className={`flex items-center w-full px-3.5 py-2.5 rounded-[12px] text-sm font-medium min-h-[42px] transition-colors touch-manipulation ${
                      currentPath === '/fruits'
                        ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                        : 'text-[#4D6459] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
                    }`}
                  >
                    Fresh Fruits
                  </a>
                  <a
                    href="/vegetables"
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink('/vegetables');
                    }}
                    tabIndex={mobileOpen ? 0 : -1}
                    className={`flex items-center w-full px-3.5 py-2.5 rounded-[12px] text-sm font-medium min-h-[42px] transition-colors touch-manipulation ${
                      currentPath === '/vegetables'
                        ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                        : 'text-[#4D6459] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
                    }`}
                  >
                    Fresh Vegetables
                  </a>
                </div>
              )}
            </div>

            <a
              href="/markets"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/markets');
              }}
              tabIndex={mobileOpen ? 0 : -1}
              className={`flex items-center w-full px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] transition-colors touch-manipulation ${
                currentPath === '/markets'
                  ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                  : 'text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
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
              tabIndex={mobileOpen ? 0 : -1}
              className={`flex items-center w-full px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] transition-colors touch-manipulation ${
                currentPath === '/quality'
                  ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                  : 'text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
              }`}
            >
              Quality &amp; Packaging
            </a>

            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/blog');
              }}
              tabIndex={mobileOpen ? 0 : -1}
              className={`flex items-center w-full px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] transition-colors touch-manipulation ${
                currentPath.startsWith('/blog')
                  ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                  : 'text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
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
              tabIndex={mobileOpen ? 0 : -1}
              className={`flex items-center w-full px-4 py-3 rounded-[14px] text-[15px] font-medium min-h-[46px] transition-colors touch-manipulation ${
                currentPath === '/contact'
                  ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                  : 'text-[#0C2318] hover:bg-[#F0FDFE] hover:text-[#FF6D45]'
              }`}
            >
              Contact
            </a>

            {/* Prominent Quote CTA, Direct Phone & WhatsApp Action */}
            <div className="pt-4 mt-3 border-t border-[#0C2318]/10 space-y-3">
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => {
                  setMobileOpen(false);
                  onRequestQuote();
                }}
                className="dtbtn w-full py-3.5 px-6 text-sm font-medium gap-3 justify-center touch-manipulation cursor-pointer min-h-[48px]"
              >
                <span>Get A Quote</span>
                <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={cleanPhoneHref}
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-[45px] border border-[#0B4654]/15 bg-[#F0FDFE] text-[#0B4654] hover:border-[#FF6D45] hover:text-[#FF6D45] text-xs sm:text-sm font-semibold tabular-nums min-h-[44px] transition-colors touch-manipulation"
                >
                  <Phone className="w-4 h-4 text-[#FF6D45] shrink-0" />
                  <span>{phone}</span>
                </a>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-[45px] border border-[#0B4654]/15 bg-[#0B4654] text-white hover:bg-[#15505E] text-xs sm:text-sm font-semibold min-h-[44px] transition-colors touch-manipulation"
                >
                  <MessageCircle className="w-4 h-4 text-[#FF6D45] shrink-0" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>

              <div className="pt-1 text-center text-[11px] text-[#4D6459]">
                <p className="font-semibold text-[#0B4654]">{locationTitle}</p>
                <p className="mt-0.5 truncate">{email}</p>
              </div>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
};
