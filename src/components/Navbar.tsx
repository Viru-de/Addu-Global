import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Mail, MapPin, Menu, Phone, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  companyName?: string;
  tagline?: string;
  locationTitle?: string;
  email?: string;
  phone?: string;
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
  onNavigate,
  onRequestQuote,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);

  const handleLink = (path: string) => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Slim Coral-Orange Top Information Strip (.loginet-header-top: #FF6D45) */}
      <div className="hidden md:block bg-[#FF6D45] text-white text-xs">
        <div className="max-w-[1320px] mx-auto px-5 lg:px-10 h-10 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 truncate">
            <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium">
              <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
              <span>{locationTitle}</span>
            </span>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-2 hover:text-[#0C2318] transition-colors whitespace-nowrap font-medium"
            >
              <Mail className="w-3.5 h-3.5 text-white shrink-0" />
              <span>{email}</span>
            </a>
          </div>
          <div className="flex items-center gap-6 shrink-0">
            <span className="text-white/95 font-medium hidden lg:inline">{tagline}</span>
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
      <div className="max-w-[1320px] mx-auto px-5 lg:px-10 h-20 flex items-center justify-between gap-6">
        {/* Brand Logo & Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="flex items-center gap-3 text-[#0B4654] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6D45] rounded-lg"
        >
          <svg
            width="38"
            height="38"
            viewBox="0 0 38 38"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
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
          <div>
            <span className="font-bold text-xl tracking-tight uppercase block leading-none">
              {companyName}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FF6D45] block mt-0.5">
              Fresh Produce Export
            </span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-[15px] font-medium text-[#0C2318]"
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
                currentPath.startsWith('/products') ||
                currentPath === '/fruits' ||
                currentPath === '/vegetables'
                  ? 'text-[#FF6D45] font-semibold'
                  : ''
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

        {/* Coral Pill Primary CTA (.dtbtn) + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestQuote}
            className="dtbtn hidden sm:inline-flex items-center gap-3 px-6 py-3 text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Get A Quote</span>
            <span className="w-px h-4 bg-white/60" aria-hidden="true" />
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2.5 rounded-full text-[#0B4654] bg-[#F0FDFE] hover:bg-[#FF6D45] hover:text-white transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#0C2318]/10 px-5 py-5 space-y-1.5 shadow-xl">
          <div className="pb-3 mb-3 border-b border-[#0C2318]/10 text-xs text-[#4D6459] space-y-1">
            <p className="font-semibold text-[#0B4654]">{locationTitle}</p>
            <p className="tabular-nums">
              {phone} · {email}
            </p>
          </div>
          {[
            { label: 'Home', path: '/' },
            { label: 'About Us', path: '/about' },
            { label: 'All Products', path: '/products' },
            { label: 'Fresh Fruits', path: '/fruits' },
            { label: 'Fresh Vegetables', path: '/vegetables' },
            { label: 'Export Markets', path: '/markets' },
            { label: 'Quality & Packaging', path: '/quality' },
            { label: 'Blog & Insights', path: '/blog' },
            { label: 'Contact', path: '/contact' },
          ].map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleLink(item.path)}
              className={`w-full text-left px-4 py-2.5 rounded-full text-sm font-medium min-h-[44px] transition-colors ${
                currentPath === item.path
                  ? 'bg-[#F0FDFE] text-[#FF6D45] font-semibold'
                  : 'text-[#0C2318] hover:bg-[#F0FDFE]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onRequestQuote();
              }}
              className="dtbtn w-full py-3.5 px-6 text-sm font-medium gap-3 justify-center"
            >
              <span>Get A Quote</span>
              <span className="w-px h-4 bg-white/60" aria-hidden="true" />
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
