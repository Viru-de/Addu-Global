import React, { useCallback, useEffect, useState } from 'react';
import {
  Apple,
  BarChart3,
  Bell,
  BookOpen,
  Camera,
  Carrot,
  ExternalLink,
  FileText,
  Globe,
  Image,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Sliders,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AdminUser,
  BlogPost,
  Buyer,
  Category,
  ContactLead,
  Enquiry,
  ExportOrder,
  GalleryItem,
  HeroBanner,
  MediaAsset,
  Product,
  ResearchLog,
  SiteSettingsMap,
  Testimonial,
} from '../../types/index.ts';
import { AdminProductsPanel } from './AdminProductsPanel.tsx';
import { AdminEnquiriesPanel } from './AdminEnquiriesPanel.tsx';
import { AdminResearchPanel } from './AdminResearchPanel.tsx';
import { AdminContentPanel, ContentSectionMode } from './AdminContentPanel.tsx';
import { AdminBlogsGalleryPanel } from './AdminBlogsGalleryPanel.tsx';
import { AdminBannerPanel } from './AdminBannerPanel.tsx';
import { AdminBuyersPanel } from './AdminBuyersPanel.tsx';
import { AdminGalleryPanel } from './AdminGalleryPanel.tsx';
import { AdminOrdersPanel } from './AdminOrdersPanel.tsx';
import { AdminLeadsPanel } from './AdminLeadsPanel.tsx';

type AdminTab =
  | 'overview'
  | 'website-content'
  | 'hero'
  | 'products'
  | 'fruit-categories'
  | 'vegetable-categories'
  | 'media'
  | 'markets'
  | 'about'
  | 'quality'
  | 'gallery'
  | 'enquiries'
  | 'buyers'
  | 'orders'
  | 'leads'
  | 'customers'
  | 'blogs'
  | 'seo'
  | 'research'
  | 'whatsapp'
  | 'contact'
  | 'users'
  | 'website-settings';

interface AdminDashboardProps {
  idToken: string;
  onLogout: () => void;
  onNavigatePublic: (path: string) => void;
  onDataUpdated: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  idToken,
  onLogout,
  onNavigatePublic,
  onDataUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);
  const [overview, setOverview] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [newsletterCount, setNewsletterCount] = useState<number>(0);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [orders, setOrders] = useState<ExportOrder[]>([]);
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [settings, setSettings] = useState<SiteSettingsMap>({});
  const [researchLogs, setResearchLogs] = useState<ResearchLog[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);

  // Users & Permissions form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'editor' | 'viewer'>('editor');

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${idToken}`);
      return fetch(url, { ...init, headers });
    },
    [idToken]
  );

  const loadAll = useCallback(async () => {
    setError(null);
    try {
      const [meRes, ovRes, bootRes] = await Promise.all([
        authFetch('/api/admin/me'),
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/bootstrap'),
      ]);
      if (meRes.status === 401 || bootRes.status === 401) {
        onLogout();
        return;
      }
      const [meData, ovData, bootData] = await Promise.all([
        meRes.json(),
        ovRes.json(),
        bootRes.json(),
      ]);
      setCurrentUser(meData.user || null);
      setOverview(ovData);
      setCategories(bootData.categories || []);
      setProducts(bootData.products || []);
      setBlogs(bootData.blogs || []);
      setGallery(bootData.gallery || []);
      setTestimonials(bootData.testimonials || []);
      setBanners(bootData.banners || []);
      setNewsletterCount((bootData.newsletterSubscribers || []).length);
      setEnquiries(bootData.enquiries || []);
      setBuyers(bootData.buyers || []);
      setOrders(bootData.orders || []);
      setLeads(bootData.leads || []);
      setSettings(bootData.settings || {});
      setResearchLogs(bootData.researchLogs || []);
      setMediaAssets(bootData.mediaAssets || []);
      setUsers(bootData.users || []);
      await onDataUpdated();
    } catch (err: any) {
      setError(err.message || 'Unable to load dashboard records');
    } finally {
      setLoading(false);
    }
  }, [authFetch, onLogout, onDataUpdated]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const unreadCount = overview?.stats?.unreadEnquiries ?? 0;

  // All Admin Sidebar Sections including CRM & Export Orders
  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'website-content', label: 'Website Content', icon: <FileText className="w-4 h-4" /> },
    { id: 'hero', label: 'Hero Banner', icon: <Sliders className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'fruit-categories', label: 'Fruit Categories', icon: <Apple className="w-4 h-4" /> },
    { id: 'vegetable-categories', label: 'Vegetable Categories', icon: <Carrot className="w-4 h-4" /> },
    { id: 'media', label: 'Product Images', icon: <Image className="w-4 h-4" /> },
    { id: 'markets', label: 'Export Markets', icon: <Globe className="w-4 h-4" /> },
    { id: 'about', label: 'About Us', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'quality', label: 'Quality & Packaging', icon: <Shield className="w-4 h-4" /> },
    { id: 'gallery', label: 'Image Gallery', icon: <Camera className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Enquiries', icon: <Bell className="w-4 h-4" />, badge: unreadCount },
    { id: 'buyers', label: 'Importers & Buyers', icon: <Users className="w-4 h-4" />, badge: buyers.length },
    { id: 'orders', label: 'Export Orders', icon: <ShoppingBag className="w-4 h-4" />, badge: orders.length },
    { id: 'leads', label: 'Contact Leads', icon: <UserPlus className="w-4 h-4" />, badge: leads.length },
    { id: 'blogs', label: 'Blogs', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'seo', label: 'SEO Management', icon: <Search className="w-4 h-4" /> },
    { id: 'research', label: 'Google AI Research', icon: <Globe className="w-4 h-4" /> },
    { id: 'whatsapp', label: 'WhatsApp Settings', icon: <MessageCircle className="w-4 h-4" /> },
    { id: 'contact', label: 'Contact & Google Maps', icon: <MapPin className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Permissions', icon: <Users className="w-4 h-4" /> },
    { id: 'website-settings', label: 'Website Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: inviteEmail,
        displayName: inviteName,
        password: invitePassword,
        role: inviteRole,
      }),
    });
    if (res.ok) {
      setInviteEmail('');
      setInviteName('');
      setInvitePassword('');
      await loadAll();
    }
  };

  return (
    <div className="min-h-screen bg-[#F0FDFE] text-[#0C2318] flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#0B4654] text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div>
            <p className="font-bold text-base uppercase tracking-tight">ADDU GLOBAL</p>
            <p className="text-[11px] text-[#FF6D45] font-medium">Freshness Beyond Borders.</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-white/80"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-[10px] text-xs font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-[#FF6D45] text-white font-semibold'
                  : 'text-[#A8BFC4] hover:bg-[#15505E] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-1.5 py-0.5 bg-white text-[#0B4654] font-mono text-[10px] font-bold rounded-full tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="text-white/80 truncate">
            {currentUser?.email || 'Administrator'}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#FF6D45] uppercase font-mono">
              {currentUser?.role || 'admin'}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1 text-white/80 hover:text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-[#153D2C]/10 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-sm hover:bg-[#F7F8F4]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#747B74] truncate">
              <span>Dashboard</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#153D2C]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('enquiries')}
                className="px-3 py-1.5 bg-[#D8A64A]/20 text-[#153D2C] text-xs font-semibold rounded-sm inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Bell className="w-3.5 h-3.5" />
                <span className="tabular-nums">{unreadCount} New Enquiries</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigatePublic('/')}
              className="px-3.5 py-1.5 border border-[#153D2C]/20 text-[#153D2C] text-xs font-semibold rounded-sm hover:bg-[#F7F8F4] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>View Public Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Viewport Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 bg-white rounded-sm animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab === 'overview' && overview && (
                <div className="space-y-8">
                  {/* KPI Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    {[
                      {
                        label: 'Total Products',
                        value: overview.stats.totalProducts,
                        sub: `${overview.stats.activeProducts} Published Live`,
                      },
                      {
                        label: 'Registered Buyers',
                        value: overview.stats.totalBuyers ?? buyers.length,
                        sub: `${overview.stats.totalLeads ?? leads.length} Contact Leads`,
                      },
                      {
                        label: 'Export Enquiries',
                        value: overview.stats.totalEnquiries,
                        sub: `${overview.stats.newEnquiries} New Enquiries`,
                      },
                      {
                        label: 'Export Orders',
                        value: overview.stats.totalOrders ?? orders.length,
                        sub: `$${Number(overview.stats.totalOrderValue || 0).toLocaleString()} Total Value`,
                      },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="bg-white border border-[#153D2C]/12 rounded-sm p-5"
                      >
                        <p className="text-xs font-medium text-[#747B74]">
                          {kpi.label}
                        </p>
                        <p className="text-3xl font-extrabold text-[#153D2C] mt-2 font-mono tabular-nums">
                          {kpi.value}
                        </p>
                        <p className="text-xs text-[#34764A] mt-1 font-medium">
                          {kpi.sub}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Real Database Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Category Distribution Bar Chart */}
                    <div className="lg:col-span-6 bg-white border border-[#153D2C]/12 rounded-sm p-6">
                      <h3 className="text-sm font-bold text-[#153D2C] mb-4">
                        Catalogue Distribution by Category
                      </h3>
                      <div className="space-y-3">
                        {(overview.categoryDistribution || []).map((cat: any) => {
                          const max = Math.max(
                            1,
                            ...(overview.categoryDistribution || []).map(
                              (c: any) => c.count
                            )
                          );
                          const pct = Math.round((cat.count / max) * 100);
                          return (
                            <div key={cat.name} className="space-y-1">
                              <div className="flex justify-between text-xs">
                                <span className="font-medium text-[#242A25]">
                                  {cat.name}
                                </span>
                                <span className="font-mono tabular-nums text-[#153D2C]">
                                  {cat.count}
                                </span>
                              </div>
                              <div className="h-2 bg-[#F7F8F4] rounded-sm overflow-hidden">
                                <div
                                  className="h-full rounded-sm transition-all"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor:
                                      cat.type === 'fruit' ? '#FF6D45' : '#0B4654',
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Countries of Interest & Lead Pipeline */}
                    <div className="lg:col-span-6 space-y-6">
                      <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6">
                        <h3 className="text-sm font-bold text-[#153D2C] mb-4">
                          Enquiry Pipeline Breakdown
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                          {Object.entries(overview.statusDistribution || {}).map(
                            ([st, cnt]) => (
                              <div
                                key={st}
                                className="p-3 bg-[#F7F8F4] rounded-sm border border-[#153D2C]/8"
                              >
                                <p className="text-xs text-[#747B74]">{st}</p>
                                <p className="text-xl font-bold text-[#153D2C] font-mono tabular-nums mt-1">
                                  {String(cnt)}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6">
                        <h3 className="text-sm font-bold text-[#153D2C] mb-3">
                          Buyer Countries of Interest
                        </h3>
                        {(overview.countriesOfInterest || []).length === 0 ? (
                          <p className="text-xs text-[#747B74]">
                            Country analytics populate automatically as wholesale buyers submit export enquiries.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {overview.countriesOfInterest.map((row: any) => (
                              <div
                                key={row.country}
                                className="flex items-center justify-between text-xs py-1 border-b border-[#153D2C]/8 last:border-0"
                              >
                                <span className="font-medium">{row.country}</span>
                                <span className="font-mono font-semibold text-[#153D2C] tabular-nums">
                                  {row.count} enquiries
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recently Updated Products */}
                  <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-[#153D2C]">
                        Recently Updated Produce
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('products')}
                        className="text-xs font-semibold text-[#34764A] hover:underline"
                      >
                        Manage All Products
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(overview.recentlyUpdatedProducts || []).map((p: Product) => (
                        <div
                          key={p.id}
                          className="p-3.5 border border-[#153D2C]/10 rounded-sm flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#153D2C] truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#747B74]">
                              {p.categoryName} · {p.isPublished ? 'Published' : 'Draft'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onNavigatePublic(`/products/${p.slug}`)}
                            className="text-xs font-semibold text-[#34764A] shrink-0"
                          >
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PRODUCT / CATEGORY / MEDIA TABS */}
              {(activeTab === 'products' ||
                activeTab === 'fruit-categories' ||
                activeTab === 'vegetable-categories' ||
                activeTab === 'media') && (
                <AdminProductsPanel
                  mode={activeTab}
                  products={products}
                  categories={categories}
                  mediaAssets={mediaAssets}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                  onPreviewProduct={(slug) => onNavigatePublic(`/products/${slug}`)}
                />
              )}

              {/* BLOGS */}
              {activeTab === 'blogs' && (
                <AdminBlogsGalleryPanel
                  mode="blogs"
                  blogs={blogs}
                  gallery={gallery}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                  onPreviewBlog={(slug) => onNavigatePublic(`/blog/${slug}`)}
                />
              )}

              {/* IMAGE GALLERY (HOSTINGER UPLOAD & MANAGEMENT) */}
              {activeTab === 'gallery' && (
                <AdminGalleryPanel
                  authToken={idToken}
                  authFetch={authFetch}
                  onRefreshPublic={onDataUpdated}
                />
              )}

              {/* ENQUIRIES & CRM PANELS */}
              {(activeTab === 'enquiries' || activeTab === 'customers') && (
                <AdminEnquiriesPanel
                  mode={activeTab}
                  enquiries={enquiries}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                />
              )}

              {activeTab === 'buyers' && (
                <AdminBuyersPanel
                  buyers={buyers}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                />
              )}

              {activeTab === 'orders' && (
                <AdminOrdersPanel
                  orders={orders}
                  buyers={buyers}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                />
              )}

              {activeTab === 'leads' && (
                <AdminLeadsPanel
                  leads={leads}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                />
              )}

              {/* GOOGLE RESEARCH ASSISTANT */}
              {activeTab === 'research' && (
                <AdminResearchPanel
                  researchLogs={researchLogs}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                  onJumpToProducts={() => setActiveTab('products')}
                  onJumpToBlogs={() => setActiveTab('blogs')}
                />
              )}

              {/* HERO BANNER MANAGEMENT */}
              {activeTab === 'hero' && (
                <AdminBannerPanel
                  banners={banners}
                  heroConfig={settings.heroConfig}
                  mediaAssets={mediaAssets}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                  onOpenPublicSite={() => onNavigatePublic('/')}
                />
              )}

              {/* WEBSITE CONTENT / SETTINGS TABS */}
              {(activeTab === 'website-content' ||
                activeTab === 'about' ||
                activeTab === 'markets' ||
                activeTab === 'quality' ||
                activeTab === 'seo' ||
                activeTab === 'whatsapp' ||
                activeTab === 'contact' ||
                activeTab === 'website-settings') && (
                <AdminContentPanel
                  mode={activeTab as ContentSectionMode}
                  settings={settings}
                  testimonials={testimonials}
                  newsletterCount={newsletterCount}
                  authFetch={authFetch}
                  onRefresh={loadAll}
                  onOpenPublicSite={() => onNavigatePublic('/')}
                />
              )}

              {/* USERS & PERMISSIONS */}
              {activeTab === 'users' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#153D2C]">
                      Users &amp; Role-Based Permissions
                    </h2>
                    <p className="text-sm text-[#747B74]">
                      Authorize team Google accounts with Super Admin, Admin, Editor, or Viewer access.
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddUser}
                    className="bg-white border border-[#153D2C]/12 rounded-sm p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                  >
                    <div className="md:col-span-3">
                      <label className="block text-xs font-semibold mb-1">Admin Email *</label>
                      <input
                        type="email"
                        required
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="team.member@adduglobal.com"
                        className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Display Name</label>
                      <input
                        type="text"
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        placeholder="Export Coordinator"
                        className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs font-semibold mb-1">Password (min 8 chars)</label>
                      <input
                        type="password"
                        minLength={8}
                        value={invitePassword}
                        onChange={(e) => setInvitePassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Role</label>
                      <select
                        value={inviteRole}
                        onChange={(e) =>
                          setInviteRole(e.target.value as 'admin' | 'editor' | 'viewer')
                        }
                        className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                      >
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <button
                        type="submit"
                        className="w-full py-2 px-4 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A]"
                      >
                        Create User
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-[#153D2C]/12 rounded-sm overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#F7F8F4] text-left text-xs font-semibold text-[#747B74]">
                        <tr>
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3">Account State</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#153D2C]/10">
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-[#153D2C]">
                                {u.displayName || u.email}
                              </p>
                              <p className="text-xs text-[#747B74]">{u.email}</p>
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={u.role}
                                onChange={async (e) => {
                                  await authFetch(`/api/admin/users/${u.id}`, {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ role: e.target.value }),
                                  });
                                  await loadAll();
                                }}
                                className="px-2.5 py-1 text-xs border border-[#153D2C]/20 rounded-sm bg-white"
                              >
                                <option value="super_admin">super_admin</option>
                                <option value="admin">admin</option>
                                <option value="editor">editor</option>
                                <option value="viewer">viewer</option>
                              </select>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={async () => {
                                  await authFetch(`/api/admin/users/${u.id}`, {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ isActive: !u.isActive }),
                                  });
                                  await loadAll();
                                }}
                                className={`text-xs font-semibold ${
                                  u.isActive ? 'text-[#34764A]' : 'text-red-700'
                                }`}
                              >
                                {u.isActive ? 'Active' : 'Suspended'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
