import React, { useMemo, useState } from 'react';
import { ArrowRight, Leaf, Search, Sprout } from 'lucide-react';
import { Category, Product } from '../types/index.ts';
import { ProduceVisual } from './ProduceVisual.tsx';
import { WhatsAppIcon } from './WhatsAppButton.tsx';
import { buildWhatsAppUrl, COMPANY_CONFIG } from '../config/company.ts';

interface ProductCatalogueProps {
  products: Product[];
  categories: Category[];
  initialType?: 'all' | 'fruit' | 'vegetable';
  isHomepagePreview?: boolean;
  whatsappNumber?: string;
  onSelectProduct: (slug: string) => void;
  onEnquireProduct: (product: Product) => void;
  onViewAllProducts?: () => void;
}

export const ProductCatalogue: React.FC<ProductCatalogueProps> = ({
  products,
  categories,
  initialType = 'all',
  isHomepagePreview = false,
  whatsappNumber = COMPANY_CONFIG.whatsappNumber,
  onSelectProduct,
  onEnquireProduct,
  onViewAllProducts,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | 'fruit' | 'vegetable'>(
    initialType
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [destinationFilter, setDestinationFilter] = useState<string>('all');
  const [showAllInline, setShowAllInline] = useState(false);

  React.useEffect(() => {
    setTypeFilter(initialType);
    setCategoryFilter('all');
  }, [initialType]);

  const visibleCategories = useMemo(() => {
    if (typeFilter === 'all') return categories;
    return categories.filter((c) => c.type === typeFilter);
  }, [categories, typeFilter]);

  const allDestinations = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      (p.exportDestinations || []).forEach((d) => set.add(d));
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && String(p.categoryId) !== categoryFilter) {
        return false;
      }
      if (
        destinationFilter !== 'all' &&
        !(p.exportDestinations || []).includes(destinationFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        (p.varieties || []).some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [products, typeFilter, categoryFilter, destinationFilter, searchQuery]);

  const displayedProducts = useMemo(() => {
    if (
      !isHomepagePreview ||
      showAllInline ||
      searchQuery.trim() ||
      categoryFilter !== 'all' ||
      destinationFilter !== 'all'
    ) {
      return filteredProducts;
    }
    return filteredProducts.slice(0, 6);
  }, [
    filteredProducts,
    isHomepagePreview,
    showAllInline,
    searchQuery,
    categoryFilter,
    destinationFilter,
  ]);

  return (
    <section id="catalogue" className="py-16 lg:py-24 bg-[#0B4654] text-white">
      <div className="max-w-[1320px] mx-auto px-5 lg:px-10">
        {/* Centered Demo 06 Lite Services Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
            OUR PRODUCTS
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-tight leading-[1.14] text-white text-balance">
            {typeFilter === 'fruit'
              ? 'Fresh Indian Fruits for Global Markets'
              : typeFilter === 'vegetable'
              ? 'Fresh Indian Vegetables for Global Markets'
              : 'Fresh Fruits & Vegetables for Global Markets'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A8BFC4] tabular-nums">
            Showing {displayedProducts.length} of {filteredProducts.length} Indian export produce lines
          </p>
        </div>

        {/* Filter Toolbar (Dark Teal Surface #15505E) */}
        <div className="bg-[#15505E] rounded-[20px] p-4 sm:p-5 mb-10 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="inline-flex items-center p-1 bg-[#0B4654] rounded-[35px] self-start">
              {[
                { key: 'all', label: 'All Produce' },
                { key: 'fruit', label: 'Fresh Fruits' },
                { key: 'vegetable', label: 'Fresh Vegetables' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setTypeFilter(tab.key as 'all' | 'fruit' | 'vegetable');
                    setCategoryFilter('all');
                  }}
                  className={`px-5 py-2 text-xs sm:text-sm font-medium rounded-[30px] transition-colors whitespace-nowrap ${
                    typeFilter === tab.key
                      ? 'bg-[#FF6D45] text-white'
                      : 'text-[#A8BFC4] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#A8BFC4] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Alphonso mango, pomegranate, onion..."
                  className="w-full h-[44px] pl-10 pr-4 text-sm bg-[#0B4654] text-white placeholder:text-[#A8BFC4] border border-white/15 rounded-[45px] focus:outline-none focus:border-[#FF6D45]"
                />
              </div>

              <select
                value={destinationFilter}
                onChange={(e) => setDestinationFilter(e.target.value)}
                aria-label="Filter by export destination"
                className="h-[44px] px-4 text-sm bg-[#0B4654] text-white border border-white/15 rounded-[45px] focus:outline-none focus:border-[#FF6D45]"
              >
                <option value="all">All Target Markets</option>
                {allDestinations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-4 py-1.5 text-xs font-medium rounded-[30px] border transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === 'all'
                  ? 'border-[#FF6D45] bg-[#FF6D45] text-white'
                  : 'border-white/15 text-[#A8BFC4] hover:text-white hover:border-white/40'
              }`}
            >
              All Categories
            </button>
            {visibleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(String(cat.id))}
                className={`px-4 py-1.5 text-xs font-medium rounded-[30px] border transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === String(cat.id)
                    ? 'border-[#FF6D45] bg-[#FF6D45] text-white'
                    : 'border-white/15 text-[#A8BFC4] hover:text-white hover:border-white/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards (Demo 06 Lite .services-carousel-box.style1 pattern) */}
        {displayedProducts.length === 0 ? (
          <div className="bg-[#15505E] rounded-[20px] p-12 text-center">
            <p className="text-xl font-semibold text-white">
              No matching produce lines found
            </p>
            <p className="text-sm text-[#A8BFC4] mt-1">
              Clear your search or choose another fruit or vegetable category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setDestinationFilter('all');
                setTypeFilter('all');
              }}
              className="dtbtn mt-5 px-6 py-3 text-sm font-medium"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-24 pb-14">
            {displayedProducts.map((product) => (
              <article
                key={product.id}
                className="group relative mb-6"
              >
                {/* Rounded-20px Produce Thumbnail */}
                <div
                  onClick={() => onSelectProduct(product.slug)}
                  className="aspect-[4/3] w-full rounded-[20px] overflow-hidden cursor-pointer bg-[#15505E]"
                >
                  <ProduceVisual
                    src={product.primaryImage}
                    alt={product.imageAlt || product.name}
                    name={product.name}
                    type={product.type}
                    className="transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>

                {/* Overlapping Floating Content Card (.services-content #15505E -> #1F5A68) */}
                <div className="relative z-10 w-[92%] ml-auto -mt-16 bg-[#15505E] group-hover:bg-[#1F5A68] rounded-[20px] pt-5 pb-6 pl-7 pr-5 shadow-xl transition-colors duration-300">
                  {/* Floating Coral Square-Left Icon Badge (.services-carousel-icon) */}
                  <div className="float-right w-[62px] h-[62px] -mt-11 -mr-5 rounded-[10px_0_0_10px] bg-[#FF6D45] group-hover:bg-[#FF853F] flex items-center justify-center text-white shadow-md transition-colors">
                    {product.type === 'fruit' ? (
                      <Leaf className="w-7 h-7" />
                    ) : (
                      <Sprout className="w-7 h-7" />
                    )}
                  </div>

                  <p className="text-xs font-medium uppercase tracking-wider text-[#FF6D45] mb-1">
                    {product.categoryName} · {product.availabilityStatus}
                  </p>

                  <h3
                    onClick={() => onSelectProduct(product.slug)}
                    className="text-xl font-semibold text-white group-hover:text-[#FF853F] transition-colors cursor-pointer pr-2"
                  >
                    {product.name}
                  </h3>

                  {product.showPrice && product.priceText && (
                    <p className="mt-1 text-sm font-semibold text-[#F0FDFE] tabular-nums">
                      {product.priceText}
                    </p>
                  )}

                  <p className="mt-2 text-sm text-[#A8BFC4] line-clamp-2 leading-relaxed">
                    {product.shortDescription}
                  </p>

                  <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-2 text-sm">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.slug)}
                      className="text-white font-medium hover:text-[#FF6D45] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Explore More</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={buildWhatsAppUrl(
                          whatsappNumber,
                          `Hello Addu Global, I am interested in exporting ${product.name}. Please share more details.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Chat on WhatsApp about ${product.name}`}
                        title={`WhatsApp Enquiry for ${product.name}`}
                        className="w-8 h-8 rounded-full bg-[#25D366] hover:bg-[#1EBE57] text-white inline-flex items-center justify-center transition-colors shadow-sm"
                      >
                        <WhatsAppIcon className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onEnquireProduct(product)}
                        className="px-4 py-1.5 rounded-[30px] bg-[#FF6D45] hover:bg-[#FF853F] text-white text-xs font-medium transition-colors cursor-pointer"
                      >
                        Get Quote
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Explore All Products / Expand Action */}
        {isHomepagePreview &&
          filteredProducts.length > 6 &&
          !showAllInline && (
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => setShowAllInline(true)}
                className="px-7 py-3.5 rounded-[45px] border border-white/30 text-white text-sm font-medium hover:border-[#FF6D45] hover:text-[#FF6D45] transition-colors cursor-pointer"
              >
                Show All {filteredProducts.length} Produce Lines
              </button>
              {onViewAllProducts && (
                <button
                  type="button"
                  onClick={onViewAllProducts}
                  className="dtbtn px-7 py-3.5 text-sm font-medium gap-3 cursor-pointer"
                >
                  <span>Explore All Products</span>
                  <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
      </div>
    </section>
  );
};
