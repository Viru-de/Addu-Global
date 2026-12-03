import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Monitor,
  Plus,
  Save,
  Send,
  Sliders,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import { HeroBanner, HeroConfigSettings, MediaAsset } from '../../types/index.ts';
import { HeroBannerSection } from '../HeroBannerSection.tsx';

interface AdminBannerPanelProps {
  banners: HeroBanner[];
  heroConfig?: HeroConfigSettings;
  mediaAssets: MediaAsset[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  onOpenPublicSite: () => void;
}

const IMAGE_POSITIONS = [
  { value: 'left top', label: 'Top Left' },
  { value: 'center top', label: 'Top Center' },
  { value: 'right top', label: 'Top Right' },
  { value: 'left center', label: 'Mid Left' },
  { value: 'center center', label: 'Center' },
  { value: 'right center', label: 'Mid Right' },
  { value: 'left bottom', label: 'Bottom Left' },
  { value: 'center bottom', label: 'Bottom Center' },
  { value: 'right bottom', label: 'Bottom Right' },
];

const OVERLAY_PRESETS = [
  { hex: '#0B4654', name: 'Petrol Teal (Theme)' },
  { hex: '#15505E', name: 'Deep Ocean' },
  { hex: '#0C2318', name: 'Dark Forest' },
  { hex: '#09191F', name: 'Obsidian Slate' },
];

const EMPTY_DRAFT: Omit<HeroBanner, 'id'> = {
  eyebrow: 'WELCOME TO ADDU GLOBAL',
  headline: "INDIA'S FRESH PRODUCE.\nTHE WORLD'S DESTINATION.",
  supportingHeadline: 'FRESH FRUITS & VEGETABLES EXPORT FROM INDIA',
  description:
    "Bringing India's finest fresh fruits and vegetables to Dubai and international markets with quality-focused sourcing and reliable export coordination.",
  serviceLabel: 'GLOBAL B2B PRODUCE EXPORT',
  corridorLabel: 'India → Dubai, UAE & Worldwide',
  desktopImage: '/src/assets/images/addu_hero_export_showcase_1796299843448.jpg',
  mobileImage: '/src/assets/images/addu_hero_mobile_clean_1796299866916.jpg',
  imagePosition: 'center center',
  overlayOpacity: 64,
  overlayColor: '#0B4654',
  primaryCtaText: 'EXPLORE OUR PRODUCTS',
  primaryCtaUrl: '#catalogue',
  secondaryCtaText: 'GET EXPORT QUOTE',
  secondaryCtaUrl: '#contact-enquiry',
  whatsappNumber: '+91 97558 48187',
  status: 'draft',
  isEnabled: true,
  sortOrder: 0,
};

export const AdminBannerPanel: React.FC<AdminBannerPanelProps> = ({
  banners,
  heroConfig,
  mediaAssets,
  authFetch,
  onRefresh,
  onOpenPublicSite,
}) => {
  const [selectedId, setSelectedId] = useState<number | 'new'>(() =>
    banners.length > 0 ? banners[0].id : 'new'
  );
  const [draft, setDraft] = useState<Omit<HeroBanner, 'id'>>(() =>
    banners.length > 0 ? { ...banners[0] } : { ...EMPTY_DRAFT }
  );
  const [sliderConfig, setSliderConfig] = useState<HeroConfigSettings>({
    bannersEnabled: heroConfig?.bannersEnabled !== false,
    autoSlide: heroConfig?.autoSlide !== false,
    slideIntervalSeconds: heroConfig?.slideIntervalSeconds ?? 6,
    showArrows: heroConfig?.showArrows !== false,
    showDots: heroConfig?.showDots !== false,
  });

  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>(
    'desktop'
  );
  const [uploadingField, setUploadingField] = useState<'desktopImage' | 'mobileImage' | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [savingSlider, setSavingSlider] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSliderConfig({
      bannersEnabled: heroConfig?.bannersEnabled !== false,
      autoSlide: heroConfig?.autoSlide !== false,
      slideIntervalSeconds: heroConfig?.slideIntervalSeconds ?? 6,
      showArrows: heroConfig?.showArrows !== false,
      showDots: heroConfig?.showDots !== false,
    });
  }, [heroConfig]);

  useEffect(() => {
    if (selectedId === 'new') return;
    const found = banners.find((b) => b.id === selectedId);
    if (found) {
      setDraft({ ...found });
    } else if (banners.length > 0) {
      setSelectedId(banners[0].id);
      setDraft({ ...banners[0] });
    } else {
      setSelectedId('new');
      setDraft({ ...EMPTY_DRAFT });
    }
  }, [banners, selectedId]);

  const notify = (msg: string) => {
    setMessage(msg);
    setError(null);
    setTimeout(() => setMessage(null), 3500);
  };

  const handleSelectBanner = (banner: HeroBanner) => {
    setSelectedId(banner.id);
    setDraft({ ...banner });
    setError(null);
  };

  const handleNewBanner = () => {
    setSelectedId('new');
    setDraft({
      ...EMPTY_DRAFT,
      sortOrder: banners.length + 1,
      status: 'draft',
    });
    setError(null);
  };

  const handleUploadImage = async (
    field: 'desktopImage' | 'mobileImage',
    file: File
  ) => {
    setUploadingField(field);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append(
        'altText',
        `ADDU GLOBAL hero banner (${field === 'desktopImage' ? 'desktop' : 'mobile'})`
      );
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Image upload failed');
      setDraft((prev) => ({ ...prev, [field]: data.asset.url }));
      await onRefresh();
      notify(
        `${field === 'desktopImage' ? 'Desktop' : 'Mobile'} banner image uploaded cleanly.`
      );
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSaveBanner = async (targetStatus: 'draft' | 'published') => {
    if (!draft.headline.trim()) {
      setError('Main headline is required.');
      return;
    }
    if (!draft.desktopImage.trim()) {
      setError('Desktop banner image is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...draft,
        status: targetStatus,
      };
      const isNew = selectedId === 'new';
      const url = isNew ? '/api/admin/banners' : `/api/admin/banners/${selectedId}`;
      const res = await authFetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save banner');
      await onRefresh();
      if (data.banner?.id) {
        setSelectedId(data.banner.id);
      }
      notify(
        targetStatus === 'published'
          ? 'Banner published live to homepage.'
          : 'Banner saved as draft (hidden from live visitors).'
      );
    } catch (err: any) {
      setError(err.message || 'Failed to save banner');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleBannerEnabled = async (banner: HeroBanner) => {
    try {
      const res = await authFetch(`/api/admin/banners/${banner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEnabled: !banner.isEnabled }),
      });
      if (!res.ok) throw new Error('Unable to update banner status');
      await onRefresh();
      notify(`Banner ${!banner.isEnabled ? 'enabled' : 'disabled'}.`);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleMoveBanner = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= banners.length) return;
    const reordered = [...banners];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const items = reordered.map((b, idx) => ({ id: b.id, sortOrder: idx + 1 }));
    await authFetch('/api/admin/banners/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    await onRefresh();
    notify('Banner display order updated.');
  };

  const handleDeleteBanner = async (id: number) => {
    try {
      const res = await authFetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Unable to delete banner');
      if (selectedId === id) {
        setSelectedId('new');
      }
      await onRefresh();
      notify('Hero banner deleted.');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSaveSliderSettings = async (nextCfg?: HeroConfigSettings) => {
    const payload = nextCfg || sliderConfig;
    setSavingSlider(true);
    try {
      const res = await authFetch('/api/admin/settings/heroConfig', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: payload }),
      });
      if (!res.ok) throw new Error('Failed to save slider settings');
      await onRefresh();
      notify('Global hero banner & slider settings saved.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingSlider(false);
    }
  };

  const previewBannerObj: HeroBanner = useMemo(
    () => ({
      id: typeof selectedId === 'number' ? selectedId : 0,
      ...draft,
    }),
    [selectedId, draft]
  );

  return (
    <div className="space-y-6">
      {/* Top Banner Management Header & Global Slider Controls */}
      <div className="bg-white border border-[#0B4654]/12 rounded-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#0B4654] flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#FF6D45]" />
              <span>Homepage Hero Banner Management</span>
            </h2>
            <p className="text-xs text-[#4D6459] mt-0.5">
              Manage full-width desktop &amp; mobile photography, copy, CTAs, overlay opacity, focal positioning, draft/publish state, and multi-banner slider order.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleNewBanner}
              className="px-3.5 py-2 bg-[#0B4654] text-white text-xs font-semibold rounded-sm hover:bg-[#15505E] inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Banner Slide</span>
            </button>
            <button
              type="button"
              onClick={onOpenPublicSite}
              className="px-3.5 py-2 border border-[#0B4654]/20 text-[#0B4654] text-xs font-semibold rounded-sm hover:bg-[#F0FDFE]"
            >
              View Live Homepage
            </button>
          </div>
        </div>

        {/* Global Display & Auto-Slider Bar */}
        <div className="pt-4 border-t border-[#0B4654]/10 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 font-semibold text-[#0B4654] cursor-pointer">
              <input
                type="checkbox"
                checked={sliderConfig.bannersEnabled !== false}
                onChange={(e) => {
                  const next = { ...sliderConfig, bannersEnabled: e.target.checked };
                  setSliderConfig(next);
                  handleSaveSliderSettings(next);
                }}
              />
              <span>Enable Hero Banner Section on Live Homepage</span>
            </label>

            <label className="inline-flex items-center gap-2 font-medium text-[#0C2318] cursor-pointer">
              <input
                type="checkbox"
                checked={sliderConfig.autoSlide !== false}
                onChange={(e) =>
                  setSliderConfig({ ...sliderConfig, autoSlide: e.target.checked })
                }
              />
              <span>Auto-Slide Multiple Banners</span>
            </label>

            <label className="inline-flex items-center gap-2 font-medium text-[#0C2318]">
              <span>Interval (sec):</span>
              <input
                type="number"
                min={2}
                max={20}
                value={sliderConfig.slideIntervalSeconds ?? 6}
                onChange={(e) =>
                  setSliderConfig({
                    ...sliderConfig,
                    slideIntervalSeconds: Number(e.target.value) || 6,
                  })
                }
                className="w-16 px-2 py-1 border border-[#0B4654]/20 rounded-sm font-mono"
              />
            </label>

            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={sliderConfig.showArrows !== false}
                onChange={(e) =>
                  setSliderConfig({ ...sliderConfig, showArrows: e.target.checked })
                }
              />
              <span>Arrows</span>
            </label>

            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={sliderConfig.showDots !== false}
                onChange={(e) =>
                  setSliderConfig({ ...sliderConfig, showDots: e.target.checked })
                }
              />
              <span>Dots</span>
            </label>
          </div>

          <button
            type="button"
            disabled={savingSlider}
            onClick={() => handleSaveSliderSettings()}
            className="px-3.5 py-1.5 bg-[#FF6D45] text-white font-semibold rounded-sm hover:bg-[#FF853F] disabled:opacity-60"
          >
            {savingSlider ? 'Saving...' : 'Save Slider Config'}
          </button>
        </div>

        {message && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium rounded-sm flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-700" />
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs font-medium rounded-sm">
            {error}
          </div>
        )}
      </div>

      {/* LIVE VIEWPORT PREVIEW (DESKTOP / TABLET / MOBILE) */}
      <div className="bg-white border border-[#0B4654]/12 rounded-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B4654]">
              Real-Time Hero Banner Preview
            </h3>
            <p className="text-xs text-[#4D6459]">
              Inspect exact desktop, tablet, and mobile framing, overlay opacity, and text contrast before publishing.
            </p>
          </div>
          <div className="inline-flex border border-[#0B4654]/20 rounded-sm overflow-hidden bg-[#F0FDFE]">
            {(
              [
                { id: 'desktop', label: 'Desktop', icon: Monitor },
                { id: 'tablet', label: 'Tablet', icon: Tablet },
                { id: 'mobile', label: 'Mobile', icon: Smartphone },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setPreviewViewport(vp.id)}
                  className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    previewViewport === vp.id
                      ? 'bg-[#0B4654] text-white'
                      : 'text-[#0B4654] hover:bg-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{vp.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#0C2318]/5 p-3 rounded-sm overflow-x-auto">
          <div
            className={`mx-auto transition-all duration-300 overflow-hidden shadow-lg rounded-sm ${
              previewViewport === 'mobile'
                ? 'w-[375px] max-w-full border-4 border-[#0B4654]'
                : previewViewport === 'tablet'
                ? 'w-[768px] max-w-full border-4 border-[#0B4654]/70'
                : 'w-full'
            }`}
          >
            <HeroBannerSection
              banners={[previewBannerObj]}
              heroConfig={sliderConfig}
              previewViewport={previewViewport}
              onActionUrl={() => {}}
            />
          </div>
        </div>
      </div>

      {/* BANNER SLIDES LIST + EDITOR WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Multi-Banner Ordering & Quick Toggle List */}
        <div className="lg:col-span-4 bg-white border border-[#0B4654]/12 rounded-sm p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#0B4654]/10 pb-2.5">
            <h3 className="text-sm font-bold text-[#0B4654]">
              Banner Slides ({banners.length})
            </h3>
            <span className="text-[11px] text-[#4D6459]">Order &amp; Status</span>
          </div>

          {banners.length === 0 ? (
            <p className="text-xs text-[#4D6459] py-4">
              No hero banners yet. Use the editor on the right to publish your first hero banner.
            </p>
          ) : (
            <div className="space-y-2.5">
              {banners.map((banner, idx) => {
                const isSelected = selectedId === banner.id;
                return (
                  <div
                    key={banner.id}
                    className={`p-3 rounded-sm border transition-colors ${
                      isSelected
                        ? 'border-[#FF6D45] bg-[#FAF0ED]/45'
                        : 'border-[#0B4654]/12 hover:bg-[#F0FDFE]/50'
                    }`}
                  >
                    <div
                      className="flex items-start gap-3 cursor-pointer"
                      onClick={() => handleSelectBanner(banner)}
                    >
                      <img
                        src={banner.desktopImage}
                        alt=""
                        className="w-16 h-11 object-cover rounded-sm shrink-0 bg-[#0B4654]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#0B4654] truncate">
                          {banner.headline.replace(/\n/g, ' ')}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span
                            className={`px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded-sm ${
                              banner.status === 'published'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {banner.status}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded-sm ${
                              banner.isEnabled
                                ? 'bg-[#0B4654]/10 text-[#0B4654]'
                                : 'bg-neutral-200 text-neutral-600'
                            }`}
                          >
                            {banner.isEnabled ? 'Enabled' : 'Disabled'}
                          </span>
                          <span className="text-[10px] font-mono text-[#4D6459]">
                            #{idx + 1}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-[#0B4654]/10">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveBanner(idx, -1)}
                          title="Move Up"
                          className="p-1 text-[#0B4654] hover:bg-white rounded-sm disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === banners.length - 1}
                          onClick={() => handleMoveBanner(idx, 1)}
                          title="Move Down"
                          className="p-1 text-[#0B4654] hover:bg-white rounded-sm disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleBannerEnabled(banner)}
                          className="px-2 py-1 text-[11px] font-medium border border-[#0B4654]/20 rounded-sm bg-white hover:bg-[#F0FDFE] inline-flex items-center gap-1"
                        >
                          {banner.isEnabled ? (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>Disable</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3 h-3" />
                              <span>Enable</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBanner(banner.id)}
                          title="Delete Banner"
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Full Banner Editor Form */}
        <div className="lg:col-span-8 bg-white border border-[#0B4654]/12 rounded-sm p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B4654]/10 pb-4">
            <div>
              <h3 className="text-base font-bold text-[#0B4654]">
                {selectedId === 'new'
                  ? 'Create New Hero Banner Slide'
                  : `Editing Banner Slide #${selectedId}`}
              </h3>
              <p className="text-xs text-[#4D6459]">
                All text, photography, CTAs, and styling save directly to PostgreSQL.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveBanner('draft')}
                className="px-4 py-2 border border-[#0B4654]/25 text-[#0B4654] text-xs font-semibold rounded-sm hover:bg-[#F0FDFE] inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save as Draft</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveBanner('published')}
                className="px-4 py-2 bg-[#FF6D45] text-white text-xs font-semibold rounded-sm hover:bg-[#FF853F] inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{saving ? 'Publishing...' : 'Publish Live'}</span>
              </button>
            </div>
          </div>

          {/* Desktop & Mobile Banner Image Uploads */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Desktop Banner Image */}
            <div className="p-4 border border-[#0B4654]/15 rounded-sm space-y-3 bg-[#F0FDFE]/30">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#0B4654] flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-[#FF6D45]" />
                  <span>Desktop Banner Photo (16:9) *</span>
                </label>
                {draft.desktopImage && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, desktopImage: '' })}
                    className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="aspect-[16/9] rounded-sm overflow-hidden bg-[#0B4654] border border-[#0B4654]/15 flex items-center justify-center">
                {draft.desktopImage ? (
                  <img
                    src={draft.desktopImage}
                    alt="Desktop banner preview"
                    style={{ objectPosition: draft.imagePosition }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-white/70 text-xs p-4">
                    <ImageIcon className="w-6 h-6 mx-auto mb-1 opacity-70" />
                    <span>No desktop image selected</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-1.5 bg-[#0B4654] text-white text-xs font-semibold rounded-sm cursor-pointer hover:bg-[#15505E] inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingField === 'desktopImage'
                      ? 'Uploading...'
                      : draft.desktopImage
                      ? 'Replace Desktop Photo'
                      : 'Upload Desktop Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadImage('desktopImage', f);
                    }}
                  />
                </label>
              </div>

              <input
                type="text"
                value={draft.desktopImage}
                onChange={(e) => setDraft({ ...draft, desktopImage: e.target.value })}
                placeholder="/uploads/... or /src/assets/images/..."
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#0B4654]/20 rounded-sm bg-white"
              />
            </div>

            {/* Mobile Banner Image */}
            <div className="p-4 border border-[#0B4654]/15 rounded-sm space-y-3 bg-[#F0FDFE]/30">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#0B4654] flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#FF6D45]" />
                  <span>Mobile Banner Photo (9:16)</span>
                </label>
                {draft.mobileImage && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, mobileImage: '' })}
                    className="text-[11px] font-semibold text-red-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="aspect-[16/9] rounded-sm overflow-hidden bg-[#0B4654] border border-[#0B4654]/15 flex items-center justify-center">
                {draft.mobileImage ? (
                  <img
                    src={draft.mobileImage}
                    alt="Mobile banner preview"
                    style={{ objectPosition: draft.imagePosition }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-white/70 text-xs p-4">
                    <Smartphone className="w-6 h-6 mx-auto mb-1 opacity-70" />
                    <span>Uses Desktop photo on mobile if blank</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-1.5 bg-[#0B4654] text-white text-xs font-semibold rounded-sm cursor-pointer hover:bg-[#15505E] inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {uploadingField === 'mobileImage'
                      ? 'Uploading...'
                      : draft.mobileImage
                      ? 'Replace Mobile Photo'
                      : 'Upload Mobile Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadImage('mobileImage', f);
                    }}
                  />
                </label>
              </div>

              <input
                type="text"
                value={draft.mobileImage}
                onChange={(e) => setDraft({ ...draft, mobileImage: e.target.value })}
                placeholder="Optional vertical mobile image path"
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#0B4654]/20 rounded-sm bg-white"
              />
            </div>
          </div>

          {/* Media Library Quick Picker */}
          {mediaAssets.length > 0 && (
            <div className="p-3 bg-[#F0FDFE]/50 border border-[#0B4654]/10 rounded-sm space-y-2">
              <p className="text-[11px] font-semibold text-[#0B4654]">
                Quick Select from Uploaded Media Library (Click to set Desktop, Shift+Click for Mobile):
              </p>
              <div className="flex flex-wrap gap-2">
                {mediaAssets.slice(0, 8).map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        [e.shiftKey ? 'mobileImage' : 'desktopImage']: asset.url,
                      }))
                    }
                    className="group relative w-16 h-11 rounded-sm overflow-hidden border border-[#0B4654]/20 hover:border-[#FF6D45]"
                    title={asset.altText || asset.filename}
                  >
                    <img
                      src={asset.url}
                      alt={asset.altText || ''}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Overlay Opacity, Overlay Color & Image Positioning */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 border border-[#0B4654]/12 rounded-sm bg-[#FAF0ED]/35">
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#0B4654] mb-1.5">
                  <span>Overlay Opacity</span>
                  <span className="font-mono text-[#FF6D45] tabular-nums">
                    {draft.overlayOpacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={1}
                  value={draft.overlayOpacity}
                  onChange={(e) =>
                    setDraft({ ...draft, overlayOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-[#FF6D45]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B4654] mb-1.5">
                  Overlay Tint Color
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {OVERLAY_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setDraft({ ...draft, overlayColor: preset.hex })}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-sm border inline-flex items-center gap-1.5 ${
                        draft.overlayColor === preset.hex
                          ? 'border-[#FF6D45] bg-white font-bold text-[#0B4654]'
                          : 'border-[#0B4654]/20 bg-white/80 text-[#4D6459]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/20"
                        style={{ backgroundColor: preset.hex }}
                      />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B4654] mb-1.5">
                Image Focal Positioning ({draft.imagePosition})
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {IMAGE_POSITIONS.map((pos) => (
                  <button
                    key={pos.value}
                    type="button"
                    onClick={() => setDraft({ ...draft, imagePosition: pos.value })}
                    className={`px-2 py-1.5 text-[11px] font-medium rounded-sm border transition-colors ${
                      draft.imagePosition === pos.value
                        ? 'bg-[#0B4654] text-white border-[#0B4654]'
                        : 'bg-white text-[#0C2318] border-[#0B4654]/15 hover:bg-[#F0FDFE]'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Text Copy Fields */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Eyebrow Text
                </label>
                <input
                  type="text"
                  value={draft.eyebrow}
                  onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#0B4654]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Supporting Heading
                </label>
                <input
                  type="text"
                  value={draft.supportingHeadline}
                  onChange={(e) =>
                    setDraft({ ...draft, supportingHeadline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#0B4654]/20 rounded-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                Main Headline * (Press Enter for a crisp two-line break)
              </label>
              <textarea
                rows={2}
                value={draft.headline}
                onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                className="w-full px-3 py-2 text-base font-bold uppercase border border-[#0B4654]/20 rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#0B4654]/20 rounded-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Export Service Label
                </label>
                <input
                  type="text"
                  value={draft.serviceLabel}
                  onChange={(e) => setDraft({ ...draft, serviceLabel: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#0B4654]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Destination Corridor Indicator
                </label>
                <input
                  type="text"
                  value={draft.corridorLabel}
                  onChange={(e) => setDraft({ ...draft, corridorLabel: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#0B4654]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  WhatsApp Contact Action
                </label>
                <input
                  type="text"
                  value={draft.whatsappNumber}
                  onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                  placeholder="+91 97558 48187"
                  className="w-full px-3 py-2 text-xs font-mono border border-[#0B4654]/20 rounded-sm"
                />
              </div>
            </div>
          </div>

          {/* Primary & Secondary CTA Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#0B4654]/10">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={draft.primaryCtaText}
                  onChange={(e) => setDraft({ ...draft, primaryCtaText: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#0B4654]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Primary Button URL / Target
                </label>
                <input
                  type="text"
                  value={draft.primaryCtaUrl}
                  onChange={(e) => setDraft({ ...draft, primaryCtaUrl: e.target.value })}
                  placeholder="#catalogue or /products"
                  className="w-full px-3 py-2 text-xs font-mono border border-[#0B4654]/20 rounded-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Secondary Button Text
                </label>
                <input
                  type="text"
                  value={draft.secondaryCtaText}
                  onChange={(e) =>
                    setDraft({ ...draft, secondaryCtaText: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#0B4654]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B4654] mb-1">
                  Secondary Button URL / Target
                </label>
                <input
                  type="text"
                  value={draft.secondaryCtaUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, secondaryCtaUrl: e.target.value })
                  }
                  placeholder="#contact-enquiry or /contact"
                  className="w-full px-3 py-2 text-xs font-mono border border-[#0B4654]/20 rounded-sm"
                />
              </div>
            </div>
          </div>

          {/* Visibility Toggle + Status Summary */}
          <div className="pt-3 border-t border-[#0B4654]/10 flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B4654] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isEnabled}
                onChange={(e) => setDraft({ ...draft, isEnabled: e.target.checked })}
              />
              <span>Banner Slide Enabled (Shown on homepage when Published)</span>
            </label>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#4D6459]">Current State:</span>
              <span
                className={`px-2 py-0.5 rounded-sm font-semibold uppercase ${
                  draft.status === 'published'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {draft.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
