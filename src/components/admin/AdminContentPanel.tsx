import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  ExternalLink,
  ImagePlus,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  HomepageSectionConfig,
  SiteSettingsMap,
  Testimonial,
} from '../../types/index.ts';
import { TestimonialsVerificationSection } from './AdminBlogsGalleryPanel.tsx';
import { COMPANY_CONFIG, resolveCompanyEmail } from '../../config/company.ts';

export type ContentSectionMode =
  | 'website-content'
  | 'hero'
  | 'about'
  | 'markets'
  | 'quality'
  | 'seo'
  | 'whatsapp'
  | 'contact'
  | 'website-settings';

interface AdminContentPanelProps {
  mode: ContentSectionMode;
  settings: SiteSettingsMap;
  testimonials?: Testimonial[];
  newsletterCount?: number;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  onOpenPublicSite: () => void;
}

export const AdminContentPanel: React.FC<AdminContentPanelProps> = ({
  mode,
  settings,
  testimonials = [],
  newsletterCount = 0,
  authFetch,
  onRefresh,
  onOpenPublicSite,
}) => {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Local editable drafts initialized from settings
  const [heroDraft, setHeroDraft] = useState<any>(() =>
    structuredClone(settings.hero || {})
  );
  const [aboutDraft, setAboutDraft] = useState<any>(() =>
    structuredClone(settings.about || {})
  );
  const [advantagesDraft, setAdvantagesDraft] = useState<any>(() =>
    structuredClone(settings.advantages || {})
  );
  const [featuresDraft, setFeaturesDraft] = useState<any>(() =>
    structuredClone(settings.features || {})
  );
  const [marketsDraft, setMarketsDraft] = useState<any>(() =>
    structuredClone(settings.markets || {})
  );
  const [processDraft, setProcessDraft] = useState<any>(() =>
    structuredClone(settings.process || {})
  );
  const [qualityDraft, setQualityDraft] = useState<any>(() =>
    structuredClone(settings.quality || {})
  );
  const [contactDraft, setContactDraft] = useState<any>(() => {
    const base = structuredClone(settings.contact || {}) as Record<string, any>;
    return {
      ...base,
      email: resolveCompanyEmail(base.email),
    };
  });
  const [whatsappDraft, setWhatsappDraft] = useState<any>(() =>
    structuredClone(settings.whatsapp || {})
  );
  const [seoDraft, setSeoDraft] = useState<any>(() =>
    structuredClone(settings.seo || {})
  );
  const [footerDraft, setFooterDraft] = useState<any>(() =>
    structuredClone(settings.footer || {})
  );
  const [layoutDraft, setLayoutDraft] = useState<{ sectionOrder: HomepageSectionConfig[] }>(
    () => ({
      sectionOrder: structuredClone(settings.layout?.sectionOrder || []),
    })
  );

  // New Custom Section creator state
  const [newSectionOpen, setNewSectionOpen] = useState(false);
  const [customSection, setCustomSection] = useState<Partial<HomepageSectionConfig>>({
    label: '',
    eyebrow: '',
    heading: '',
    body: '',
    image: '',
    ctaText: 'Request Export Quotation',
    ctaLink: '#contact-enquiry',
    visible: true,
    type: 'custom',
  });

  const saveSection = async (sectionKey: string, data: Record<string, unknown>) => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await authFetch(`/api/admin/settings/${sectionKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'Failed to save changes');
      setFeedback('Changes published and synced with the live public website.');
      await onRefresh();
    } catch (err: any) {
      setFeedback(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const uploadBannerImage = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append('image', file);
    const res = await authFetch('/api/admin/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || 'Upload failed');
      return null;
    }
    await onRefresh();
    return data.asset?.url || null;
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const list = [...(layoutDraft.sectionOrder || [])];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    setLayoutDraft({ sectionOrder: list });
  };

  const toggleSectionVisibility = (idx: number) => {
    const list = [...(layoutDraft.sectionOrder || [])];
    list[idx] = { ...list[idx], visible: !list[idx].visible };
    setLayoutDraft({ sectionOrder: list });
  };

  const handleAddCustomSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSection.heading?.trim() && !customSection.label?.trim()) return;
    const key = `custom_${Date.now()}`;
    const entry: HomepageSectionConfig = {
      key,
      label: customSection.label?.trim() || customSection.heading?.trim() || 'Custom Block',
      visible: true,
      type: 'custom',
      eyebrow: customSection.eyebrow || '',
      heading: customSection.heading || '',
      body: customSection.body || '',
      image: customSection.image || '',
      ctaText: customSection.ctaText || '',
      ctaLink: customSection.ctaLink || '',
    };
    setLayoutDraft({
      sectionOrder: [...(layoutDraft.sectionOrder || []), entry],
    });
    setCustomSection({
      label: '',
      eyebrow: '',
      heading: '',
      body: '',
      image: '',
      ctaText: 'Request Export Quotation',
      ctaLink: '#contact-enquiry',
      visible: true,
      type: 'custom',
    });
    setNewSectionOpen(false);
  };

  const renderSaveHeader = (title: string, subtitle: string, onSave: () => void) => (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#153D2C]/10 pb-4 mb-6">
      <div>
        <h2 className="text-xl font-bold text-[#153D2C]">{title}</h2>
        <p className="text-sm text-[#747B74]">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="px-3.5 py-2 border border-[#153D2C]/20 bg-white text-[#153D2C] text-xs font-semibold rounded-sm hover:bg-[#F7F8F4] inline-flex items-center gap-1.5"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Preview</span>
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A] inline-flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Publishing...' : 'Publish Changes'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="p-3 bg-[#34764A]/10 border border-[#34764A]/30 text-[#153D2C] text-sm rounded-sm flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* HOMEPAGE SECTION ORDER, VISIBILITY & CUSTOM SECTIONS MANAGER */}
      {mode === 'website-content' && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-5">
          {renderSaveHeader(
            'Homepage Section Structure, Ordering & Custom Blocks',
            'Reorder homepage sections, toggle section visibility, or add custom editorial sections without code.',
            () => saveSection('layout', layoutDraft)
          )}

          <div className="space-y-2">
            {(layoutDraft.sectionOrder || []).map((sec, idx) => (
              <div
                key={sec.key}
                className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#F7F8F4] border border-[#153D2C]/10 rounded-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#D8A64A] font-bold w-6">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#153D2C]">{sec.label}</p>
                    <p className="text-[11px] text-[#747B74]">
                      {sec.type === 'custom' ? 'Custom CMS Section' : 'Standard Homepage Section'} ·{' '}
                      {sec.visible ? 'Visible Live' : 'Hidden'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 bg-white border border-[#153D2C]/15 rounded-sm disabled:opacity-40 hover:border-[#34764A]"
                    title="Move Section Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-[#153D2C]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === (layoutDraft.sectionOrder || []).length - 1}
                    className="p-1.5 bg-white border border-[#153D2C]/15 rounded-sm disabled:opacity-40 hover:border-[#34764A]"
                    title="Move Section Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5 text-[#153D2C]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSectionVisibility(idx)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-sm border inline-flex items-center gap-1 ${
                      sec.visible
                        ? 'bg-[#34764A] text-white border-[#34764A]'
                        : 'bg-white text-[#747B74] border-[#153D2C]/15'
                    }`}
                  >
                    {sec.visible ? (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Visible</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hidden</span>
                      </>
                    )}
                  </button>
                  {sec.type === 'custom' && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = (layoutDraft.sectionOrder || []).filter(
                          (_, i) => i !== idx
                        );
                        setLayoutDraft({ sectionOrder: next });
                      }}
                      className="p-1.5 text-red-700 bg-white border border-red-200 rounded-sm"
                      title="Delete custom section"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {!newSectionOpen ? (
            <button
              type="button"
              onClick={() => setNewSectionOpen(true)}
              className="px-4 py-2 border border-dashed border-[#153D2C]/35 text-[#153D2C] text-xs font-semibold rounded-sm hover:bg-[#F7F8F4] inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Custom Homepage Section</span>
            </button>
          ) : (
            <form
              onSubmit={handleAddCustomSection}
              className="p-4 bg-[#F7F8F4] border border-[#153D2C]/15 rounded-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#153D2C]">
                  New Custom Section
                </p>
                <button type="button" onClick={() => setNewSectionOpen(false)}>
                  <X className="w-4 h-4 text-[#747B74]" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={customSection.label || ''}
                  onChange={(e) =>
                    setCustomSection({ ...customSection, label: e.target.value })
                  }
                  placeholder="Internal Section Label *"
                  className="px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
                />
                <input
                  type="text"
                  value={customSection.eyebrow || ''}
                  onChange={(e) =>
                    setCustomSection({ ...customSection, eyebrow: e.target.value })
                  }
                  placeholder="Eyebrow Label (e.g. SEASONAL ANNOUNCEMENT)"
                  className="px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
                />
                <input
                  type="text"
                  required
                  value={customSection.heading || ''}
                  onChange={(e) =>
                    setCustomSection({ ...customSection, heading: e.target.value })
                  }
                  placeholder="Section Heading *"
                  className="md:col-span-2 px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
                />
                <textarea
                  rows={3}
                  value={customSection.body || ''}
                  onChange={(e) =>
                    setCustomSection({ ...customSection, body: e.target.value })
                  }
                  placeholder="Section body text..."
                  className="md:col-span-2 px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
                />
                <input
                  type="text"
                  value={customSection.ctaText || ''}
                  onChange={(e) =>
                    setCustomSection({ ...customSection, ctaText: e.target.value })
                  }
                  placeholder="CTA Button Label"
                  className="px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
                />
                <input
                  type="text"
                  value={customSection.image || ''}
                  onChange={(e) =>
                    setCustomSection({ ...customSection, image: e.target.value })
                  }
                  placeholder="Optional Image URL"
                  className="px-3 py-2 text-xs font-mono bg-white border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-sm"
              >
                Add Section to Layout (Click Publish Changes Above to Save)
              </button>
            </form>
          )}
        </div>
      )}

      {/* HERO BANNER EDITOR */}
      {(mode === 'hero' || mode === 'website-content') && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6">
          {renderSaveHeader(
            'Hero Banner & Primary Messaging',
            'Edit main hero headline, corridor box, supporting copy, CTA buttons, and photography.',
            () => saveSection('hero', heroDraft)
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Eyebrow Badge</label>
                <input
                  type="text"
                  value={heroDraft.badge || ''}
                  onChange={(e) =>
                    setHeroDraft({ ...heroDraft, badge: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Corridor Origin</label>
                <input
                  type="text"
                  value={heroDraft.corridorOrigin || ''}
                  onChange={(e) =>
                    setHeroDraft({ ...heroDraft, corridorOrigin: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Corridor Destination</label>
                <input
                  type="text"
                  value={heroDraft.corridorDestination || ''}
                  onChange={(e) =>
                    setHeroDraft({ ...heroDraft, corridorDestination: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Hero Headline</label>
              <input
                type="text"
                value={heroDraft.headline || ''}
                onChange={(e) =>
                  setHeroDraft({ ...heroDraft, headline: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Hero Subtitle</label>
              <textarea
                rows={2}
                value={heroDraft.subheadline || ''}
                onChange={(e) =>
                  setHeroDraft({ ...heroDraft, subheadline: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Primary CTA Label</label>
                <input
                  type="text"
                  value={heroDraft.primaryCtaText || ''}
                  onChange={(e) =>
                    setHeroDraft({ ...heroDraft, primaryCtaText: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Secondary CTA Label</label>
                <input
                  type="text"
                  value={heroDraft.secondaryCtaText || ''}
                  onChange={(e) =>
                    setHeroDraft({ ...heroDraft, secondaryCtaText: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">WhatsApp CTA Label</label>
                <input
                  type="text"
                  value={heroDraft.whatsappCtaText || ''}
                  onChange={(e) =>
                    setHeroDraft({ ...heroDraft, whatsappCtaText: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Banner Slides (Upload or edit image URLs)
              </label>
              <div className="space-y-3">
                {(heroDraft.slides || []).map((slide: any, idx: number) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-[#F7F8F4] p-3 rounded-sm"
                  >
                    <input
                      type="text"
                      value={slide.image || ''}
                      onChange={(e) => {
                        const next = [...(heroDraft.slides || [])];
                        next[idx] = { ...next[idx], image: e.target.value };
                        setHeroDraft({ ...heroDraft, slides: next });
                      }}
                      className="md:col-span-5 px-2.5 py-1.5 text-xs font-mono bg-white border border-[#153D2C]/15 rounded-sm"
                    />
                    <input
                      type="text"
                      value={slide.caption || ''}
                      onChange={(e) => {
                        const next = [...(heroDraft.slides || [])];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        setHeroDraft({ ...heroDraft, slides: next });
                      }}
                      placeholder="Image alt / caption"
                      className="md:col-span-5 px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                    />
                    <label className="md:col-span-2 text-center px-2.5 py-1.5 bg-[#153D2C] text-white text-xs font-semibold rounded-sm cursor-pointer">
                      Replace Photo
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await uploadBannerImage(f);
                          if (url) {
                            const next = [...(heroDraft.slides || [])];
                            next[idx] = { ...next[idx], image: url };
                            setHeroDraft({ ...heroDraft, slides: next });
                          }
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABOUT US, MISSION & VISION, ADVANTAGES & WHY CHOOSE */}
      {(mode === 'about' || mode === 'website-content') && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-6">
          {renderSaveHeader(
            'About Addu Global, Mission, Vision & Core Advantages',
            'Manage company narrative, orchard imagery, Mission & Vision blocks, 4 Advantages cards, and 6 Why Choose features.',
            async () => {
              await saveSection('about', aboutDraft);
              await saveSection('advantages', advantagesDraft);
              await saveSection('features', featuresDraft);
            }
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">About Section Heading</label>
              <input
                type="text"
                value={aboutDraft.title || ''}
                onChange={(e) => setAboutDraft({ ...aboutDraft, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">About Section Image</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aboutDraft.image || ''}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, image: e.target.value })}
                  className="flex-1 px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
                />
                <label className="px-3 py-2 bg-[#F7F8F4] border border-[#153D2C]/20 text-xs font-semibold rounded-sm cursor-pointer inline-flex items-center gap-1">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadBannerImage(f);
                      if (url) setAboutDraft({ ...aboutDraft, image: url });
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Lead Paragraph</label>
            <textarea
              rows={2}
              value={aboutDraft.lead || ''}
              onChange={(e) => setAboutDraft({ ...aboutDraft, lead: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Company Overview Copy</label>
            <textarea
              rows={3}
              value={aboutDraft.body || ''}
              onChange={(e) => setAboutDraft({ ...aboutDraft, body: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          {/* Mission & Vision */}
          <div className="border-t border-[#153D2C]/10 pt-4 space-y-4">
            <h3 className="text-sm font-bold text-[#153D2C]">
              Mission &amp; Vision Editorial Section
            </h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Mission &amp; Vision Heading</label>
              <input
                type="text"
                value={aboutDraft.missionHeading || ''}
                onChange={(e) =>
                  setAboutDraft({ ...aboutDraft, missionHeading: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-[#F7F8F4] rounded-sm space-y-2">
                <label className="block text-xs font-bold text-[#153D2C]">Mission Statement</label>
                <textarea
                  rows={2}
                  value={aboutDraft.missionText || ''}
                  onChange={(e) =>
                    setAboutDraft({ ...aboutDraft, missionText: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                />
                <input
                  type="text"
                  value={aboutDraft.missionImage1 || ''}
                  onChange={(e) =>
                    setAboutDraft({ ...aboutDraft, missionImage1: e.target.value })
                  }
                  placeholder="Mission photo URL"
                  className="w-full px-2.5 py-1.5 text-[11px] font-mono bg-white border border-[#153D2C]/15 rounded-sm"
                />
              </div>
              <div className="p-3 bg-[#F7F8F4] rounded-sm space-y-2">
                <label className="block text-xs font-bold text-[#153D2C]">Vision Statement</label>
                <textarea
                  rows={2}
                  value={aboutDraft.visionText || ''}
                  onChange={(e) =>
                    setAboutDraft({ ...aboutDraft, visionText: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                />
                <input
                  type="text"
                  value={aboutDraft.missionImage2 || ''}
                  onChange={(e) =>
                    setAboutDraft({ ...aboutDraft, missionImage2: e.target.value })
                  }
                  placeholder="Vision photo URL"
                  className="w-full px-2.5 py-1.5 text-[11px] font-mono bg-white border border-[#153D2C]/15 rounded-sm"
                />
              </div>
            </div>
          </div>

          {/* 4 Advantages Cards */}
          <div className="border-t border-[#153D2C]/10 pt-4">
            <h3 className="text-sm font-bold text-[#153D2C] mb-3">
              Four Core Advantages Cards
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(advantagesDraft.cards || []).map((card: any, idx: number) => (
                <div key={idx} className="p-3 bg-[#F7F8F4] rounded-sm space-y-2">
                  <input
                    type="text"
                    value={card.title || ''}
                    onChange={(e) => {
                      const next = [...(advantagesDraft.cards || [])];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setAdvantagesDraft({ ...advantagesDraft, cards: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                  <textarea
                    rows={2}
                    value={card.description || ''}
                    onChange={(e) => {
                      const next = [...(advantagesDraft.cards || [])];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setAdvantagesDraft({ ...advantagesDraft, cards: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 6 Feature Blocks */}
          <div className="border-t border-[#153D2C]/10 pt-4">
            <h3 className="text-sm font-bold text-[#153D2C] mb-3">
              Why Choose Addu Global (6 Feature Blocks)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(featuresDraft.items || []).map((item: any, idx: number) => (
                <div key={idx} className="p-3 bg-[#F7F8F4] rounded-sm space-y-2">
                  <input
                    type="text"
                    value={item.title || ''}
                    onChange={(e) => {
                      const next = [...(featuresDraft.items || [])];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setFeaturesDraft({ ...featuresDraft, items: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                  <textarea
                    rows={2}
                    value={item.description || ''}
                    onChange={(e) => {
                      const next = [...(featuresDraft.items || [])];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setFeaturesDraft({ ...featuresDraft, items: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* EXPORT MARKETS EDITOR */}
      {mode === 'markets' && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-4">
          {renderSaveHeader(
            'Export Markets & Destination Corridors',
            'Control international market descriptions, status notes, and transit details.',
            () => saveSection('markets', marketsDraft)
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">Markets Heading</label>
            <input
              type="text"
              value={marketsDraft.heading || ''}
              onChange={(e) =>
                setMarketsDraft({ ...marketsDraft, heading: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Markets Subheading</label>
            <textarea
              rows={2}
              value={marketsDraft.subheading || ''}
              onChange={(e) =>
                setMarketsDraft({ ...marketsDraft, subheading: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <div className="space-y-3 pt-2">
            {(marketsDraft.destinations || []).map((dest: any, idx: number) => (
              <div
                key={dest.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 bg-[#F7F8F4] rounded-sm"
              >
                <div className="md:col-span-3">
                  <label className="text-[11px] font-semibold block mb-1">Destination</label>
                  <input
                    type="text"
                    value={dest.name}
                    onChange={(e) => {
                      const next = [...marketsDraft.destinations];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setMarketsDraft({ ...marketsDraft, destinations: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="text-[11px] font-semibold block mb-1">Status Note</label>
                  <input
                    type="text"
                    value={dest.statusNote}
                    onChange={(e) => {
                      const next = [...marketsDraft.destinations];
                      next[idx] = { ...next[idx], statusNote: e.target.value };
                      setMarketsDraft({ ...marketsDraft, destinations: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-6">
                  <label className="text-[11px] font-semibold block mb-1">
                    Transit &amp; Logistics Summary
                  </label>
                  <input
                    type="text"
                    value={dest.transitSummary}
                    onChange={(e) => {
                      const next = [...marketsDraft.destinations];
                      next[idx] = { ...next[idx], transitSummary: e.target.value };
                      setMarketsDraft({ ...marketsDraft, destinations: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUALITY, PACKAGING & 3-STEP EXPORT PROCESS EDITOR */}
      {mode === 'quality' && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-6">
          {renderSaveHeader(
            'Quality Handling, Packaging & 3-Step Export Workflow',
            'Update handling stages, packaging descriptions, 3-step export process, and photography.',
            async () => {
              await saveSection('quality', qualityDraft);
              await saveSection('process', processDraft);
            }
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Section Heading</label>
              <input
                type="text"
                value={qualityDraft.heading || ''}
                onChange={(e) =>
                  setQualityDraft({ ...qualityDraft, heading: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Packaging Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={qualityDraft.image || ''}
                  onChange={(e) =>
                    setQualityDraft({ ...qualityDraft, image: e.target.value })
                  }
                  className="flex-1 px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
                />
                <label className="px-3 py-2 bg-[#F7F8F4] border border-[#153D2C]/20 text-xs font-semibold rounded-sm cursor-pointer">
                  Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const url = await uploadBannerImage(f);
                      if (url) setQualityDraft({ ...qualityDraft, image: url });
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-[#153D2C]">
              7 Quality &amp; Packaging Stages
            </h3>
            {(qualityDraft.stages || []).map((st: any, idx: number) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#F7F8F4] p-3 rounded-sm"
              >
                <div className="md:col-span-4">
                  <input
                    type="text"
                    value={st.title}
                    onChange={(e) => {
                      const next = [...qualityDraft.stages];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setQualityDraft({ ...qualityDraft, stages: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-8">
                  <input
                    type="text"
                    value={st.description}
                    onChange={(e) => {
                      const next = [...qualityDraft.stages];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setQualityDraft({ ...qualityDraft, stages: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-[#153D2C]/10 pt-4 space-y-3">
            <h3 className="text-sm font-bold text-[#153D2C]">
              3-Step Simple Export Process Cards
            </h3>
            {(processDraft.steps || []).map((st: any, idx: number) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-[#F7F8F4] p-3 rounded-sm"
              >
                <div className="md:col-span-3">
                  <input
                    type="text"
                    value={st.title}
                    onChange={(e) => {
                      const next = [...processDraft.steps];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setProcessDraft({ ...processDraft, steps: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-5">
                  <input
                    type="text"
                    value={st.description}
                    onChange={(e) => {
                      const next = [...processDraft.steps];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setProcessDraft({ ...processDraft, steps: next });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-4">
                  <input
                    type="text"
                    value={st.image || ''}
                    onChange={(e) => {
                      const next = [...processDraft.steps];
                      next[idx] = { ...next[idx], image: e.target.value };
                      setProcessDraft({ ...processDraft, steps: next });
                    }}
                    placeholder="Step photo URL"
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#153D2C]/15 rounded-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEO SETTINGS */}
      {mode === 'seo' && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-5">
          {renderSaveHeader(
            'Global SEO, Schema.org & Sitemap Management',
            'Configure homepage metadata, OpenGraph sharing cards, robots.txt, and inspect dynamic sitemaps.',
            () => saveSection('seo', seoDraft)
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Global SEO Title</label>
              <input
                type="text"
                value={seoDraft.siteTitle || ''}
                onChange={(e) => setSeoDraft({ ...seoDraft, siteTitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Organization Schema Name</label>
              <input
                type="text"
                value={seoDraft.organizationName || ''}
                onChange={(e) =>
                  setSeoDraft({ ...seoDraft, organizationName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Meta Description</label>
            <textarea
              rows={2}
              value={seoDraft.metaDescription || ''}
              onChange={(e) =>
                setSeoDraft({ ...seoDraft, metaDescription: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Global Keywords</label>
            <input
              type="text"
              value={seoDraft.keywords || ''}
              onChange={(e) => setSeoDraft({ ...seoDraft, keywords: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">OpenGraph Share Image URL</label>
              <input
                type="text"
                value={seoDraft.ogImage || ''}
                onChange={(e) => setSeoDraft({ ...seoDraft, ogImage: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Canonical Base URL (Optional)</label>
              <input
                type="text"
                value={seoDraft.canonicalBase || ''}
                onChange={(e) =>
                  setSeoDraft({ ...seoDraft, canonicalBase: e.target.value })
                }
                placeholder="https://adduglobal.com"
                className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">robots.txt Rules</label>
            <textarea
              rows={4}
              value={seoDraft.robotsTxt || ''}
              onChange={(e) => setSeoDraft({ ...seoDraft, robotsTxt: e.target.value })}
              className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#153D2C]/10 text-xs">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#34764A] font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>Inspect Dynamic /sitemap.xml</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#34764A] font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>Inspect Live /robots.txt</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* WHATSAPP SETTINGS */}
      {mode === 'whatsapp' && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-4">
          {renderSaveHeader(
            'WhatsApp Direct Contact Settings',
            'Configure the official WhatsApp number (+91 97558 48187), pre-filled enquiry message, and floating WhatsApp button visibility.',
            () =>
              saveSection('whatsapp', {
                enabled: whatsappDraft.enabled !== false,
                businessName: whatsappDraft.businessName || 'ADDU GLOBAL Export Desk',
                whatsappNumber:
                  whatsappDraft.whatsappNumber || COMPANY_CONFIG.whatsappNumber,
                defaultMessage:
                  whatsappDraft.defaultMessage || COMPANY_CONFIG.whatsappDefaultMessage,
              })
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">WhatsApp Desk Name</label>
              <input
                type="text"
                value={whatsappDraft.businessName || ''}
                onChange={(e) =>
                  setWhatsappDraft({ ...whatsappDraft, businessName: e.target.value })
                }
                placeholder="ADDU GLOBAL Export Desk"
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                WhatsApp Number (Country Code + Digits)
              </label>
              <input
                type="text"
                value={whatsappDraft.whatsappNumber || ''}
                onChange={(e) =>
                  setWhatsappDraft({ ...whatsappDraft, whatsappNumber: e.target.value })
                }
                placeholder={COMPANY_CONFIG.whatsappNumber}
                className="w-full px-3 py-2 text-sm font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Pre-filled WhatsApp Enquiry Message
            </label>
            <textarea
              rows={3}
              value={
                whatsappDraft.defaultMessage ?? COMPANY_CONFIG.whatsappDefaultMessage
              }
              onChange={(e) =>
                setWhatsappDraft({ ...whatsappDraft, defaultMessage: e.target.value })
              }
              placeholder={COMPANY_CONFIG.whatsappDefaultMessage}
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#0B4654] font-medium cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={whatsappDraft.enabled !== false}
              onChange={(e) =>
                setWhatsappDraft({ ...whatsappDraft, enabled: e.target.checked })
              }
              className="w-4 h-4 accent-[#25D366]"
            />
            <span>Show floating WhatsApp contact button across all public pages</span>
          </label>
        </div>
      )}

      {/* CONTACT & GOOGLE MAPS SETTINGS */}
      {mode === 'contact' && (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-4">
          {renderSaveHeader(
            'Contact & Google Maps Location Settings',
            'Edit brand tagline, phone, email, business hours, map coordinates, Directions URL, and optional Google Maps embed URL.',
            () => saveSection('contact', contactDraft)
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Company Name</label>
              <input
                type="text"
                value={contactDraft.companyName || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, companyName: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Brand Tagline</label>
              <input
                type="text"
                value={contactDraft.tagline || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, tagline: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Location Heading</label>
              <input
                type="text"
                value={contactDraft.locationTitle || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, locationTitle: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Business Address Line</label>
              <input
                type="text"
                value={contactDraft.addressLine || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, addressLine: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone Number</label>
              <input
                type="text"
                value={contactDraft.phone || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, phone: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={contactDraft.email || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, email: e.target.value })
                }
                placeholder={COMPANY_CONFIG.officialEmail}
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={contactDraft.whatsappNumber || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, whatsappNumber: e.target.value })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Business Hours</label>
              <input
                type="text"
                value={contactDraft.businessHours || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, businessHours: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Map Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={contactDraft.latitude ?? 21.1865}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, latitude: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Map Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={contactDraft.longitude ?? 81.334}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, longitude: Number(e.target.value) })
                }
                className="w-full px-3 py-2 text-sm font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Google Maps Directions Link</label>
              <input
                type="url"
                value={contactDraft.directionsUrl || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, directionsUrl: e.target.value })
                }
                placeholder="https://www.google.com/maps/search/?api=1&query=Risali,+Chhattisgarh,+India"
                className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
            <div className="md:col-span-2 space-y-2 pt-2 border-t border-[#153D2C]/10">
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(contactDraft.useCustomEmbed)}
                  onChange={(e) =>
                    setContactDraft({
                      ...contactDraft,
                      useCustomEmbed: e.target.checked,
                    })
                  }
                />
                <span>Use Custom Google Maps Iframe Embed URL instead of SDK Map</span>
              </label>
              <input
                type="url"
                value={contactDraft.embedUrl || ''}
                onChange={(e) =>
                  setContactDraft({ ...contactDraft, embedUrl: e.target.value })
                }
                placeholder="https://www.google.com/maps/embed?..."
                className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* WEBSITE SETTINGS, TESTIMONIALS, TICKER & BACKUP */}
      {(mode === 'website-settings' || mode === 'website-content') && (
        <div className="space-y-6">
          <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-5">
            {renderSaveHeader(
              'Footer, Moving Ticker, Social Links & Backup Settings',
              'Edit footer tagline, marquee ticker copy, optional social profiles, and export database snapshots.',
              () => saveSection('footer', footerDraft)
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Footer Tagline</label>
                <input
                  type="text"
                  value={footerDraft.tagline || ''}
                  onChange={(e) =>
                    setFooterDraft({ ...footerDraft, tagline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Copyright Notice</label>
                <input
                  type="text"
                  value={footerDraft.copyrightText || ''}
                  onChange={(e) =>
                    setFooterDraft({ ...footerDraft, copyrightText: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Moving Text Ticker Strip
              </label>
              <input
                type="text"
                value={footerDraft.tickerText || ''}
                onChange={(e) =>
                  setFooterDraft({ ...footerDraft, tickerText: e.target.value })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">LinkedIn URL</label>
                <input
                  type="url"
                  value={footerDraft.linkedinUrl || ''}
                  onChange={(e) =>
                    setFooterDraft({ ...footerDraft, linkedinUrl: e.target.value })
                  }
                  placeholder="https://linkedin.com/company/..."
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={footerDraft.instagramUrl || ''}
                  onChange={(e) =>
                    setFooterDraft({ ...footerDraft, instagramUrl: e.target.value })
                  }
                  placeholder="https://instagram.com/..."
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Facebook URL</label>
                <input
                  type="url"
                  value={footerDraft.facebookUrl || ''}
                  onChange={(e) =>
                    setFooterDraft({ ...footerDraft, facebookUrl: e.target.value })
                  }
                  placeholder="https://facebook.com/..."
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#153D2C]/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-[#153D2C]">
                  Database Backup &amp; Newsletter Subscribers ({newsletterCount})
                </h3>
                <p className="text-xs text-[#747B74]">
                  Download a complete JSON snapshot of products, blogs, gallery, enquiries, and settings.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await authFetch('/api/admin/backup');
                  if (!res.ok) return;
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `addu-global-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="px-4 py-2 border border-[#153D2C]/20 text-[#153D2C] text-xs font-semibold rounded-sm hover:bg-[#F7F8F4] inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JSON Backup</span>
              </button>
            </div>
          </div>

          {mode === 'website-settings' && (
            <TestimonialsVerificationSection
              testimonials={testimonials}
              authFetch={authFetch}
              onRefresh={onRefresh}
            />
          )}
        </div>
      )}

      {/* Responsive Desktop / Mobile Live Preview Drawer */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-[#F7F8F4] rounded-sm max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#153D2C]/15 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#153D2C]">
                  Draft Content Responsive Preview
                </h3>
                <p className="text-xs text-[#747B74]">
                  Switch between Desktop and Mobile viewport widths before publishing live.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex border border-[#153D2C]/20 rounded-sm overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                      previewDevice === 'desktop'
                        ? 'bg-[#153D2C] text-white'
                        : 'text-[#242A25]'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 ${
                      previewDevice === 'mobile'
                        ? 'bg-[#153D2C] text-white'
                        : 'text-[#242A25]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenPublicSite}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#34764A] text-white rounded-sm"
                >
                  Open Live Site
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-1.5 rounded-sm hover:bg-black/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              className={`transition-all duration-200 space-y-5 ${
                previewDevice === 'mobile'
                  ? 'w-[390px] max-w-full mx-auto bg-white p-3 border-4 border-[#153D2C]/20 rounded-md shadow-inner'
                  : 'w-full'
              }`}
            >
              <div className="bg-[#153D2C] text-white rounded-sm p-6 sm:p-8 space-y-3">
                <p className="text-[11px] text-[#D8A64A] font-semibold uppercase tracking-widest">
                  {heroDraft.badge || 'FRESH PRODUCE EXPORT'}
                </p>
                <h4
                  className={`font-extrabold uppercase leading-tight ${
                    previewDevice === 'mobile' ? 'text-2xl' : 'text-3xl'
                  }`}
                >
                  {heroDraft.headline}
                </h4>
                <p className="text-xs sm:text-sm text-white/85 max-w-2xl">
                  {heroDraft.subheadline}
                </p>
              </div>

              <div className="bg-white rounded-sm p-5 border border-[#153D2C]/10 space-y-2">
                <h4 className="text-lg font-bold text-[#153D2C]">{aboutDraft.title}</h4>
                <p className="text-xs sm:text-sm font-medium text-[#242A25]">
                  {aboutDraft.lead}
                </p>
                <p className="text-xs text-[#747B74]">{aboutDraft.body}</p>
              </div>

              <div className="bg-white rounded-sm p-5 border border-[#153D2C]/10 text-xs space-y-1">
                <p className="font-bold text-[#153D2C] text-sm">Contact &amp; Footer Preview</p>
                <p>Address: {contactDraft.addressLine}</p>
                <p>Phone: {contactDraft.phone} · Email: {contactDraft.email}</p>
                <p>WhatsApp: +{contactDraft.whatsappNumber}</p>
                <p className="text-[#34764A] pt-1 font-semibold">{footerDraft.tagline}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
