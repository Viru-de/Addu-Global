import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Quote,
  Trash2,
  X,
} from 'lucide-react';
import { BlogPost, GalleryItem, Testimonial } from '../../types/index.ts';

interface AdminBlogsGalleryPanelProps {
  mode: 'blogs' | 'gallery';
  blogs: BlogPost[];
  gallery: GalleryItem[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  onPreviewBlog?: (slug: string) => void;
}

export const AdminBlogsGalleryPanel: React.FC<AdminBlogsGalleryPanelProps> = ({
  mode,
  blogs,
  gallery,
  authFetch,
  onRefresh,
  onPreviewBlog,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Blog Editor State
  const [editingBlog, setEditingBlog] = useState<Partial<BlogPost> | null>(null);

  // Gallery Editor State
  const [editingGallery, setEditingGallery] = useState<Partial<GalleryItem> | null>(
    null
  );

  const uploadImageFile = async (file: File, altText?: string): Promise<string | null> => {
    const fd = new FormData();
    fd.append('image', file);
    if (altText) fd.append('altText', altText);
    const res = await authFetch('/api/admin/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || 'Image upload failed');
      return null;
    }
    await onRefresh();
    return data.asset?.url || null;
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;
    setSaving(true);
    setFeedback(null);
    try {
      const url = editingBlog.id
        ? `/api/admin/blogs/${editingBlog.id}`
        : '/api/admin/blogs';
      const method = editingBlog.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingBlog),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save blog post');
      setFeedback('Blog article saved.');
      setEditingBlog(null);
      await onRefresh();
    } catch (err: any) {
      setFeedback(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBlog = async (id: number) => {
    const res = await authFetch(`/api/admin/blogs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback('Blog post deleted.');
      await onRefresh();
    }
  };

  const handleToggleBlogPublish = async (post: BlogPost) => {
    const res = await authFetch(`/api/admin/blogs/${post.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !post.isPublished }),
    });
    if (res.ok) {
      await onRefresh();
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGallery) return;
    setSaving(true);
    setFeedback(null);
    try {
      const url = editingGallery.id
        ? `/api/admin/gallery/${editingGallery.id}`
        : '/api/admin/gallery';
      const method = editingGallery.id ? 'PUT' : 'POST';
      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingGallery),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save gallery item');
      setFeedback('Gallery item saved.');
      setEditingGallery(null);
      await onRefresh();
    } catch (err: any) {
      setFeedback(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGallery = async (id: number) => {
    const res = await authFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback('Gallery photo removed.');
      await onRefresh();
    }
  };

  if (mode === 'blogs') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#153D2C]">
              Blog &amp; Trade Insights CMS
            </h2>
            <p className="text-sm text-[#747B74]">
              Create, edit, optimize SEO metadata, and publish international trade insights articles.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingBlog({
                title: '',
                slug: '',
                excerpt: '',
                content: '',
                category: 'Market Intelligence',
                coverImage: '/src/assets/images/blog_mango_dubai_1796298157092.jpg',
                imageAlt: '',
                authorName: 'ADDU GLOBAL Export Desk',
                readTime: '4 min read',
                isPublished: false,
                seoTitle: '',
                seoDescription: '',
                seoKeywords: '',
              })
            }
            className="px-4 py-2.5 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A] inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Blog Post</span>
          </button>
        </div>

        {feedback && (
          <div className="p-3 bg-[#34764A]/10 border border-[#34764A]/30 text-[#153D2C] text-sm rounded-sm flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((post) => (
            <div
              key={post.id}
              className="bg-white border border-[#153D2C]/12 rounded-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F7F8F4] relative">
                  <img
                    src={post.coverImage}
                    alt={post.imageAlt || post.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2.5 right-2.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-sm ${
                      post.isPublished
                        ? 'bg-[#34764A] text-white'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {post.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#34764A]">
                    {post.category} · {post.readTime}
                  </p>
                  <h3 className="text-base font-bold text-[#153D2C] mt-1">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[#747B74] mt-2 line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 bg-[#F7F8F4] border-t border-[#153D2C]/10 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingBlog(post)}
                    className="font-semibold text-[#153D2C] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleBlogPublish(post)}
                    className="font-semibold text-[#34764A] hover:underline inline-flex items-center gap-1"
                  >
                    {post.isPublished ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {post.isPublished && onPreviewBlog && (
                    <button
                      type="button"
                      onClick={() => onPreviewBlog(post.slug)}
                      className="text-[#153D2C]/70 hover:text-[#153D2C]"
                    >
                      View
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteBlog(post.id)}
                    className="text-red-700 hover:text-red-900"
                    aria-label="Delete blog post"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Blog Editor Modal */}
        {editingBlog && (
          <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveBlog}
              className="bg-white rounded-sm max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
                <h3 className="text-lg font-bold text-[#153D2C]">
                  {editingBlog.id ? 'Edit Blog Article' : 'Create Blog Article'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="p-1 text-[#747B74]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Article Title *</label>
                  <input
                    type="text"
                    required
                    value={editingBlog.title || ''}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={editingBlog.slug || ''}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, slug: e.target.value })
                    }
                    placeholder="auto-generated-from-title"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    value={editingBlog.category || ''}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, category: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Cover Photo URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingBlog.coverImage || ''}
                      onChange={(e) =>
                        setEditingBlog({ ...editingBlog, coverImage: e.target.value })
                      }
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
                          const url = await uploadImageFile(f, editingBlog.title);
                          if (url) setEditingBlog({ ...editingBlog, coverImage: url });
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Summary / Excerpt</label>
                  <textarea
                    rows={2}
                    value={editingBlog.excerpt || ''}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, excerpt: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Article Body Content</label>
                  <textarea
                    rows={7}
                    required
                    value={editingBlog.content || ''}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, content: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SEO Title</label>
                  <input
                    type="text"
                    value={editingBlog.seoTitle || ''}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, seoTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">SEO Keywords</label>
                  <input
                    type="text"
                    value={editingBlog.seoKeywords || ''}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, seoKeywords: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2 flex items-center gap-2">
                  <input
                    id="blog-publish-toggle"
                    type="checkbox"
                    checked={Boolean(editingBlog.isPublished)}
                    onChange={(e) =>
                      setEditingBlog({ ...editingBlog, isPublished: e.target.checked })
                    }
                  />
                  <label htmlFor="blog-publish-toggle" className="text-xs font-semibold">
                    Publish Live on Website (/blog)
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#153D2C]/10">
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A]"
                >
                  {saving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // GALLERY MODE
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">
            Export Showcase Gallery CMS
          </h2>
          <p className="text-sm text-[#747B74]">
            Manage showcase photography for fresh fruits, vegetables, export cartons, and logistics operations.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditingGallery({
              title: '',
              category: 'Export Cartons',
              caption: '',
              imageUrl: '/src/assets/images/packaging_quality_export_1796296868595.jpg',
              imageAlt: '',
              sortOrder: gallery.length + 1,
              isPublished: true,
            })
          }
          className="px-4 py-2.5 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A] inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Gallery Photo</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3 bg-[#34764A]/10 border border-[#34764A]/30 text-[#153D2C] text-sm rounded-sm flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gallery.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#153D2C]/12 rounded-sm overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#F7F8F4]">
                <img
                  src={item.imageUrl}
                  alt={item.imageAlt || item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#34764A]">
                  {item.category}
                </p>
                <h3 className="text-sm font-bold text-[#153D2C] mt-1">{item.title}</h3>
                <p className="text-xs text-[#747B74] mt-1 line-clamp-2">{item.caption}</p>
              </div>
            </div>
            <div className="px-4 py-2.5 bg-[#F7F8F4] border-t border-[#153D2C]/10 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setEditingGallery(item)}
                className="font-semibold text-[#153D2C] hover:underline"
              >
                Edit Photo
              </button>
              <button
                type="button"
                onClick={() => handleDeleteGallery(item.id)}
                className="text-red-700 hover:text-red-900 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingGallery && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveGallery}
            className="bg-white rounded-sm max-w-xl w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
              <h3 className="text-lg font-bold text-[#153D2C]">
                {editingGallery.id ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="p-1 text-[#747B74]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={editingGallery.title || ''}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <input
                  type="text"
                  value={editingGallery.category || ''}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, category: e.target.value })
                  }
                  placeholder="Fresh Fruit Varieties / Vegetable Sourcing / Export Cartons"
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={editingGallery.imageUrl || ''}
                    onChange={(e) =>
                      setEditingGallery({ ...editingGallery, imageUrl: e.target.value })
                    }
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
                        const url = await uploadImageFile(f, editingGallery.title);
                        if (url) setEditingGallery({ ...editingGallery, imageUrl: url });
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Caption</label>
                <textarea
                  rows={2}
                  value={editingGallery.caption || ''}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, caption: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="gallery-published"
                  type="checkbox"
                  checked={editingGallery.isPublished !== false}
                  onChange={(e) =>
                    setEditingGallery({
                      ...editingGallery,
                      isPublished: e.target.checked,
                    })
                  }
                />
                <label htmlFor="gallery-published" className="text-xs font-semibold">
                  Show in Homepage Gallery
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#153D2C]/10">
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A]"
              >
                {saving ? 'Saving...' : 'Save Photo'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

interface TestimonialsVerificationProps {
  testimonials: Testimonial[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
}

export const TestimonialsVerificationSection: React.FC<
  TestimonialsVerificationProps
> = ({ testimonials, authFetch, onRefresh }) => {
  const [clientName, setClientName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('');
  const [quote, setQuote] = useState('');
  const [isVerified, setIsVerified] = useState(true);
  const [isPublished, setIsPublished] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/testimonials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientName,
        role,
        company,
        country,
        quote,
        isVerified,
        isPublished,
      }),
    });
    if (res.ok) {
      setClientName('');
      setRole('');
      setCompany('');
      setCountry('');
      setQuote('');
      await onRefresh();
    }
  };

  return (
    <div className="bg-white border border-[#153D2C]/12 rounded-sm p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold text-[#153D2C] flex items-center gap-2">
          <Quote className="w-4 h-4 text-[#D8A64A]" />
          <span>Verified Buyer Testimonials (Zero-Fabrication Control)</span>
        </h3>
        <p className="text-xs text-[#747B74] mt-1">
          Only real testimonials marked both Verified and Published appear publicly. While empty, the website renders the B2B Partner Onboarding CTA.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#F7F8F4] p-4 rounded-sm">
        <input
          type="text"
          required
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Verified Buyer Name *"
          className="px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
        />
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Title / Role"
          className="px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
        />
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Importing Company"
          className="px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
        />
        <input
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          placeholder="Country (e.g. UAE)"
          className="px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
        />
        <textarea
          rows={2}
          required
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Verified buyer quote *"
          className="md:col-span-4 px-3 py-2 text-xs bg-white border border-[#153D2C]/20 rounded-sm"
        />
        <div className="md:col-span-3 flex items-center gap-5 text-xs">
          <label className="inline-flex items-center gap-1.5 font-semibold">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
            />
            <span>Verified Partner Quote</span>
          </label>
          <label className="inline-flex items-center gap-1.5 font-semibold">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span>Publish on Homepage</span>
          </label>
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold uppercase tracking-wider rounded-sm hover:bg-[#34764A]"
        >
          Add Real Testimonial
        </button>
      </form>

      {testimonials.length > 0 && (
        <div className="space-y-2">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-3 border border-[#153D2C]/12 rounded-sm flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#153D2C]">
                  {t.clientName} · {t.company} ({t.country})
                </p>
                <p className="text-[#747B74] mt-0.5">“{t.quote}”</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/testimonials/${t.id}`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ isPublished: !t.isPublished }),
                    });
                    await onRefresh();
                  }}
                  className={`font-semibold inline-flex items-center gap-1 ${
                    t.isPublished ? 'text-[#34764A]' : 'text-amber-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.isPublished ? 'Published' : 'Hidden'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/testimonials/${t.id}`, {
                      method: 'DELETE',
                    });
                    await onRefresh();
                  }}
                  className="text-red-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
