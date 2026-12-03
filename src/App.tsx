import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './lib/firebase.ts';
import {
  BlogPost,
  Category,
  GalleryItem,
  HeroBanner,
  Product,
  SiteSettingsMap,
  Testimonial,
} from './types/index.ts';
import { PublicWebsite } from './components/PublicWebsite.tsx';
import { AdminLogin } from './components/admin/AdminLogin.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [settings, setSettings] = useState<SiteSettingsMap>({});
  const [siteLoading, setSiteLoading] = useState(true);
  const [siteError, setSiteError] = useState<string | null>(null);

  // Firebase ID Token strictly kept in React memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [mapsQuotaReached, setMapsQuotaReached] = useState(false);

  const navigate = useCallback((path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
    setCurrentPath(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Google Maps Demo Key quota exceeded listener
  useEffect(() => {
    const handler = () => setMapsQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Restore Firebase auth session in memory
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const token = await user.getIdToken();
        setAdminToken(token);
      } else {
        setAdminToken(null);
      }
    });
    return () => unsub();
  }, []);

  const loadPublicSite = useCallback(async () => {
    setSiteError(null);
    try {
      const res = await fetch('/api/public/site');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load Addu Global data');
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setBlogs(data.blogs || []);
      setGallery(data.gallery || []);
      setTestimonials(data.testimonials || []);
      setBanners(data.banners || []);
      setSettings(data.settings || {});
    } catch (err: any) {
      setSiteError(err.message || 'Unable to reach server');
    } finally {
      setSiteLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicSite();
  }, [loadPublicSite]);

  const handleLogout = async () => {
    await signOut(auth);
    setAdminToken(null);
    navigate('/admin/login');
  };

  const quotaBanner = mapsQuotaReached ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  // Admin Routes
  if (currentPath === '/admin/login') {
    if (adminToken) {
      return (
        <>
          {quotaBanner}
          <AdminDashboard
            idToken={adminToken}
            onLogout={handleLogout}
            onNavigatePublic={navigate}
            onDataUpdated={loadPublicSite}
          />
        </>
      );
    }
    return (
      <>
        {quotaBanner}
        <AdminLogin
          onSuccess={(token) => {
            setAdminToken(token);
            navigate('/admin/dashboard');
          }}
          onNavigateHome={() => navigate('/')}
        />
      </>
    );
  }

  if (currentPath === '/admin/dashboard' || currentPath.startsWith('/admin')) {
    if (!adminToken) {
      return (
        <>
          {quotaBanner}
          <AdminLogin
            onSuccess={(token) => {
              setAdminToken(token);
              navigate('/admin/dashboard');
            }}
            onNavigateHome={() => navigate('/')}
          />
        </>
      );
    }
    return (
      <>
        {quotaBanner}
        <AdminDashboard
          idToken={adminToken}
          onLogout={handleLogout}
          onNavigatePublic={navigate}
          onDataUpdated={loadPublicSite}
        />
      </>
    );
  }

  // Public Website Routes
  if (siteLoading) {
    return (
      <div className="min-h-screen bg-[#0B4654] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-[#FF6D45] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#F0FDFE]">
            Loading ADDU GLOBAL Export Catalogue...
          </p>
        </div>
      </div>
    );
  }

  if (siteError) {
    return (
      <div className="min-h-screen bg-[#0B4654] flex items-center justify-center p-6">
        <div className="bg-[#F0FDFE] rounded-[24px] p-8 max-w-md text-center space-y-4">
          <h1 className="text-xl font-bold text-[#0B4654]">ADDU GLOBAL</h1>
          <p className="text-sm text-[#4D6459]">{siteError}</p>
          <button
            type="button"
            onClick={loadPublicSite}
            className="dtbtn px-6 py-3 text-xs font-medium"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {quotaBanner}
      <PublicWebsite
        currentPath={currentPath}
        categories={categories}
        products={products}
        blogs={blogs}
        gallery={gallery}
        testimonials={testimonials}
        banners={banners}
        settings={settings}
        onNavigate={navigate}
      />
    </>
  );
}
