import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Download,
  ExternalLink,
  ImagePlus,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Category, MediaAsset, Product } from '../../types/index.ts';
import { ProduceVisual } from '../ProduceVisual.tsx';

interface StagedProductFile {
  id: string;
  file: File;
  previewUrl: string;
  makePrimary: boolean;
}

const DEFAULT_NEW_FRUIT_IMAGE = '/src/assets/images/fruit_alphonso_mango_1796296868409.jpg';
const DEFAULT_NEW_VEG_IMAGE = '/src/assets/images/hero_fresh_produce_1796296867169.jpg';

interface AdminProductsPanelProps {
  mode: 'products' | 'fruit-categories' | 'vegetable-categories' | 'media';
  products: Product[];
  categories: Category[];
  mediaAssets: MediaAsset[];
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefresh: () => Promise<void>;
  onPreviewProduct: (slug: string) => void;
}

export const AdminProductsPanel: React.FC<AdminProductsPanelProps> = ({
  mode,
  products,
  categories,
  mediaAssets,
  authFetch,
  onRefresh,
  onPreviewProduct,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'fruit' | 'vegetable'>('all');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [stagedImages, setStagedImages] = useState<StagedProductFile[]>([]);
  const stagedRef = useRef<StagedProductFile[]>([]);
  stagedRef.current = stagedImages;
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [csvImportOpen, setCsvImportOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Category editor state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  // Specification editor helpers
  const [specKey, setSpecKey] = useState('');
  const [specVal, setSpecVal] = useState('');

  useEffect(() => {
    return () => {
      for (const s of stagedRef.current) {
        URL.revokeObjectURL(s.previewUrl);
      }
    };
  }, []);

  const clearStagedImages = () => {
    setStagedImages((prev) => {
      for (const s of prev) {
        URL.revokeObjectURL(s.previewUrl);
      }
      return [];
    });
  };

  const closeProductEditor = () => {
    clearStagedImages();
    setEditingProduct(null);
  };

  const uploadImageFile = async (file: File, altText?: string): Promise<string | null> => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      if (altText) fd.append('altText', altText);
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      await onRefresh();
      return data.asset?.url || null;
    } catch (err: any) {
      setFeedback(err.message || 'Image upload failed');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const uploadMultipleProductImages = async (
    files: File[],
    altText?: string
  ): Promise<string[]> => {
    if (files.length === 0) return [];
    setUploading(true);
    try {
      const fd = new FormData();
      for (const file of files) {
        fd.append('images', file);
      }
      if (altText) fd.append('altText', altText);
      const res = await authFetch('/api/admin/products/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Product image upload failed');
      return Array.isArray(data.urls) ? data.urls : [];
    } catch (err: any) {
      setFeedback(err.message || 'Product image upload failed');
      return [];
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteServerProductImage = async (targetUrl: string) => {
    if (!editingProduct) return;
    const cleanedUrl = targetUrl.trim();
    if (
      cleanedUrl.startsWith('/uploads/products/') ||
      (cleanedUrl.startsWith('/uploads/') && !cleanedUrl.startsWith('/uploads/gallery/'))
    ) {
      try {
        await authFetch('/api/admin/products/image', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: cleanedUrl }),
        });
      } catch {
        // Still remove reference from the product form even if file was already removed
      }
    }

    const nextGallery = (editingProduct.galleryImages || []).filter(
      (img) => img !== cleanedUrl
    );
    let nextPrimary = editingProduct.primaryImage || '';
    if (nextPrimary === cleanedUrl) {
      nextPrimary =
        nextGallery[0] ||
        (editingProduct.type === 'vegetable'
          ? DEFAULT_NEW_VEG_IMAGE
          : DEFAULT_NEW_FRUIT_IMAGE);
    }
    setEditingProduct({
      ...editingProduct,
      primaryImage: nextPrimary,
      galleryImages: nextGallery.length > 0 ? nextGallery : nextPrimary ? [nextPrimary] : [],
    });
    setFeedback('Image removed from product photography. Click Save Product to publish changes.');
  };

  const handleStageProductFiles = (files: FileList | null, makeFirstPrimary = false) => {
    if (!files || files.length === 0) return;
    const validFiles: File[] = [];
    for (const file of Array.from(files)) {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
        setFeedback(`Skipped "${file.name}": only JPG, PNG, and WebP images are supported.`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setFeedback(`Skipped "${file.name}": max size is 10 MB per image.`);
        continue;
      }
      validFiles.push(file);
    }
    if (validFiles.length === 0) return;

    const staged: StagedProductFile[] = validFiles.map((file, idx) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      makePrimary: makeFirstPrimary && idx === 0,
    }));

    setStagedImages((prev) => {
      if (makeFirstPrimary) {
        return [
          ...prev.map((p) => ({ ...p, makePrimary: false })),
          ...staged,
        ];
      }
      return [...prev, ...staged];
    });
  };

  const handleUploadStagedNow = async () => {
    if (!editingProduct || stagedImages.length === 0) return;
    const urls = await uploadMultipleProductImages(
      stagedImages.map((s) => s.file),
      editingProduct.name
    );
    if (urls.length === 0) return;
    const primaryIdx = stagedImages.findIndex((s) => s.makePrimary);
    const existingGallery = (editingProduct.galleryImages || []).filter(Boolean);
    const mergedGallery = Array.from(
      new Set([...existingGallery, ...urls])
    );
    const nextPrimary =
      primaryIdx >= 0 && urls[primaryIdx]
        ? urls[primaryIdx]
        : editingProduct.primaryImage || mergedGallery[0] || urls[0];

    setEditingProduct({
      ...editingProduct,
      primaryImage: nextPrimary,
      galleryImages: mergedGallery,
    });
    clearStagedImages();
    setFeedback(`Uploaded ${urls.length} product image(s) to Hostinger storage. Review and click Save Product.`);
  };

  const openNewProduct = () => {
    clearStagedImages();
    const defaultCat = categories.find((c) => c.type === 'fruit');
    setEditingProduct({
      name: '',
      slug: '',
      type: 'fruit',
      categoryId: defaultCat?.id ?? null,
      categoryName: defaultCat?.name ?? 'Tropical Fruits',
      shortDescription: '',
      description: '',
      originCountry: 'India',
      originRegion: 'India',
      varieties: [],
      packagingOptions: ['5 kg Ventilated Export Carton'],
      exportDestinations: ['Dubai, UAE', 'Saudi Arabia', 'Qatar'],
      specifications: {
        'Transit Mode': 'Air & Sea Freight',
        'Storage Temperature': '8°C – 12°C',
      },
      availabilityStatus: 'In Season',
      availableQuantity: '20 MT / Week',
      unitOfMeasurement: 'MT',
      status: 'Active',
      showPrice: false,
      priceText: '',
      primaryImage: DEFAULT_NEW_FRUIT_IMAGE,
      galleryImages: [DEFAULT_NEW_FRUIT_IMAGE],
      imageAlt: '',
      isPublished: true,
      isFeatured: false,
      sortOrder: products.length + 1,
      seoTitle: '',
      seoDescription: '',
      seoKeywords: '',
      canonicalUrl: '',
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSaving(true);
    setFeedback(null);
    try {
      let payload: Partial<Product> = { ...editingProduct };

      if (
        String(payload.primaryImage || '').trim().startsWith('data:image/') ||
        (payload.galleryImages || []).some((u) => String(u).trim().startsWith('data:image/'))
      ) {
        throw new Error(
          'Base64 data URLs are not allowed. Please upload images using the file picker.'
        );
      }

      if (stagedImages.length > 0) {
        const uploadedUrls = await uploadMultipleProductImages(
          stagedImages.map((s) => s.file),
          editingProduct.name
        );
        if (uploadedUrls.length !== stagedImages.length) {
          throw new Error('Some staged images failed to upload. Please retry.');
        }
        const primaryIdx = stagedImages.findIndex((s) => s.makePrimary);
        const existingGallery = (payload.galleryImages || []).filter(Boolean);
        const mergedGallery = Array.from(new Set([...existingGallery, ...uploadedUrls]));
        payload = {
          ...payload,
          primaryImage:
            primaryIdx >= 0 && uploadedUrls[primaryIdx]
              ? uploadedUrls[primaryIdx]
              : payload.primaryImage || mergedGallery[0] || uploadedUrls[0],
          galleryImages: mergedGallery,
        };
      }

      const isEdit = Boolean(payload.id);
      const url = isEdit
        ? `/api/admin/products/${payload.id}`
        : '/api/admin/products';
      const res = await authFetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');
      clearStagedImages();
      setEditingProduct(null);
      setFeedback('Product and photography saved and synced with live website.');
      await onRefresh();
    } catch (err: any) {
      setFeedback(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setFeedback('Product removed.');
      await onRefresh();
    }
  };

  const handleTogglePublish = async (p: Product) => {
    await authFetch(`/api/admin/products/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    await onRefresh();
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const filtered = filteredProducts;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= filtered.length) return;
    const a = filtered[index];
    const b = filtered[targetIdx];
    await authFetch('/api/admin/products/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [
          { id: a.id, sortOrder: b.sortOrder },
          { id: b.id, sortOrder: a.sortOrder },
        ],
      }),
    });
    await onRefresh();
  };

  const handleBulkCsvImport = async () => {
    if (!csvText.trim()) return;
    setSaving(true);
    try {
      const res = await authFetch('/api/admin/products/import-csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      setCsvImportOpen(false);
      setCsvText('');
      setFeedback(`Imported ${data.importedCount} product records.`);
      await onRefresh();
    } catch (err: any) {
      setFeedback(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = async () => {
    const res = await authFetch('/api/admin/products/export-csv');
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'addu-global-products.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredProducts = products.filter((p) => {
    if (typeFilter !== 'all' && p.type !== typeFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q)
    );
  });

  // CATEGORY MODES
  if (mode === 'fruit-categories' || mode === 'vegetable-categories') {
    const targetType = mode === 'fruit-categories' ? 'fruit' : 'vegetable';
    const list = categories.filter((c) => c.type === targetType);

    const handleCreateCat = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCatName.trim()) return;
      const res = await authFetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCatName,
          type: targetType,
          description: newCatDesc,
          sortOrder: list.length + 1,
        }),
      });
      if (res.ok) {
        setNewCatName('');
        setNewCatDesc('');
        await onRefresh();
      }
    };

    const handleSaveEditCat = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingCat) return;
      await authFetch(`/api/admin/categories/${editingCat.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCat),
      });
      setEditingCat(null);
      await onRefresh();
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#153D2C]">
              {targetType === 'fruit' ? 'Fruit Categories' : 'Vegetable Categories'}
            </h2>
            <p className="text-sm text-[#1C2921]/70">
              Manage public catalogue categories and SEO metadata.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleCreateCat}
          className="bg-white border border-[#153D2C]/12 rounded-lg p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold mb-1">Category Name</label>
            <input
              type="text"
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g. Organic Mangoes"
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold mb-1">Description</label>
            <input
              type="text"
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Short wholesale category summary"
              className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2 px-4 bg-[#153D2C] text-white text-sm font-semibold rounded-md hover:bg-[#39834B]"
            >
              Add Category
            </button>
          </div>
        </form>

        <div className="bg-white border border-[#153D2C]/12 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7F6EF] text-left text-xs font-semibold text-[#1C2921]/70">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Products</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#153D2C]/10">
              {list.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#F7F6EF]/40">
                  <td className="px-4 py-3 font-semibold text-[#153D2C]">{cat.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#1C2921]/65">{cat.slug}</td>
                  <td className="px-4 py-3 text-[#1C2921]/75 max-w-md truncate">
                    {cat.description}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {products.filter((p) => p.categoryId === cat.id).length}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditingCat(cat)}
                      className="text-xs font-semibold text-[#39834B] hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/categories/${cat.id}`, {
                          method: 'DELETE',
                        });
                        await onRefresh();
                      }}
                      className="text-xs font-semibold text-red-700 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editingCat && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <form
              onSubmit={handleSaveEditCat}
              className="bg-white rounded-lg max-w-lg w-full p-6 space-y-4"
            >
              <h3 className="text-lg font-bold text-[#153D2C]">Edit Category</h3>
              <div>
                <label className="block text-xs font-semibold mb-1">Name</label>
                <input
                  type="text"
                  value={editingCat.name}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, name: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingCat.description || ''}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SEO Title</label>
                <input
                  type="text"
                  value={editingCat.seoTitle || ''}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, seoTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="px-4 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-[#153D2C] text-white font-semibold rounded-md"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // MEDIA LIBRARY MODE
  if (mode === 'media') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#153D2C]">
              Product Images &amp; Media Library
            </h2>
            <p className="text-sm text-[#1C2921]/70">
              Upload persistent product photography (JPG, PNG, WebP up to 5 MB).
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#153D2C] text-white text-sm font-semibold rounded-md hover:bg-[#39834B] cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) await uploadImageFile(file);
              }}
            />
          </label>
        </div>

        {feedback && (
          <div className="p-3 bg-[#39834B]/10 border border-[#39834B]/30 text-[#153D2C] text-sm rounded-md">
            {feedback}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {mediaAssets.length === 0 ? (
            <div className="col-span-full bg-white border border-[#153D2C]/12 rounded-lg p-10 text-center text-sm text-[#1C2921]/70">
              No custom images uploaded yet. Upload product photos above to assign them to fruits or vegetables.
            </div>
          ) : (
            mediaAssets.map((asset) => (
              <div
                key={asset.id}
                className="bg-white border border-[#153D2C]/12 rounded-lg overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[4/3] bg-[#F7F6EF]">
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.filename}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-2">
                  <p className="text-xs font-mono truncate text-[#1C2921]">
                    {asset.url}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(asset.url);
                        setFeedback(`Copied URL: ${asset.url}`);
                      }}
                      className="text-[#39834B] font-semibold hover:underline"
                    >
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/media/${asset.id}`, {
                          method: 'DELETE',
                        });
                        await onRefresh();
                      }}
                      className="text-red-700 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // PRODUCTS MANAGEMENT MODE
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">
            Produce Catalogue Management
          </h2>
          <p className="text-sm text-[#1C2921]/70">
            Add, edit, reorder, upload images, toggle prices, and publish products.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCsvImportOpen(true)}
            className="px-3.5 py-2 border border-[#153D2C]/20 bg-white text-[#153D2C] text-xs font-semibold rounded-md hover:bg-[#F7F6EF] inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Bulk CSV Import</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 border border-[#153D2C]/20 bg-white text-[#153D2C] text-xs font-semibold rounded-md hover:bg-[#F7F6EF] inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openNewProduct}
            className="px-4 py-2 bg-[#153D2C] text-white text-xs font-semibold rounded-md hover:bg-[#39834B] inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-[#39834B]/10 border border-[#39834B]/30 text-[#153D2C] text-sm rounded-md flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white border border-[#153D2C]/12 rounded-lg p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-1 bg-[#F7F6EF] p-1 rounded-md self-start">
          {(['all', 'fruit', 'vegetable'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-semibold rounded ${
                typeFilter === t
                  ? 'bg-[#153D2C] text-white'
                  : 'text-[#1C2921]/75'
              }`}
            >
              {t === 'all' ? 'All' : t === 'fruit' ? 'Fruits' : 'Vegetables'}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name, category, or slug..."
          className="sm:w-80 px-3.5 py-2 text-sm border border-[#153D2C]/20 rounded-md"
        />
      </div>

      {/* Product Table */}
      <div className="bg-white border border-[#153D2C]/12 rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#F7F6EF] text-left text-xs font-semibold text-[#1C2921]/70">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#153D2C]/10">
            {filteredProducts.map((product, idx) => (
              <tr key={product.id} className="hover:bg-[#F7F6EF]/40">
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded hover:bg-[#153D2C]/10 disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveOrder(idx, 1)}
                      disabled={idx === filteredProducts.length - 1}
                      className="p-1 rounded hover:bg-[#153D2C]/10 disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-10 rounded overflow-hidden border border-[#153D2C]/15 bg-[#F7F6EF] shrink-0">
                      <ProduceVisual
                        src={product.primaryImage}
                        alt={product.imageAlt || product.name}
                        name={product.name}
                        type={product.type}
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-[#153D2C]">{product.name}</p>
                      <div className="flex items-center gap-2 text-xs text-[#1C2921]/60">
                        <span className="font-mono">/products/{product.slug}</span>
                        <span>·</span>
                        <span className="font-medium text-[#39834B]">
                          {Math.max(
                            1,
                            Array.from(
                              new Set(
                                [product.primaryImage, ...(product.galleryImages || [])].filter(
                                  Boolean
                                )
                              )
                            ).length
                          )}{' '}
                          photo(s)
                        </span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[#1C2921]/80">
                  {product.categoryName} · {product.type}
                </td>
                <td className="px-4 py-3 text-xs text-[#1C2921]/80">
                  {product.availabilityStatus}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(product)}
                    className={`text-xs font-semibold ${
                      product.isPublished ? 'text-[#39834B]' : 'text-amber-700'
                    }`}
                  >
                    {product.isPublished ? 'Published' : 'Draft (Unpublished)'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                  <button
                    type="button"
                    onClick={() => onPreviewProduct(product.slug)}
                    className="text-xs font-medium text-[#1C2921]/75 hover:text-[#153D2C] inline-flex items-center gap-1"
                  >
                    <span>Preview</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearStagedImages();
                      setEditingProduct(product);
                    }}
                    className="text-xs font-semibold text-[#153D2C] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(product.id)}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-4">
              <h3 className="text-xl font-bold text-[#153D2C]">
                {editingProduct.id ? `Edit: ${editingProduct.name}` : 'Add New Export Produce'}
              </h3>
              <button
                type="button"
                onClick={closeProductEditor}
                className="p-1.5 rounded hover:bg-[#F7F6EF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">SEO URL Slug</label>
                <input
                  type="text"
                  value={editingProduct.slug || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, slug: e.target.value })
                  }
                  placeholder="auto-generated-if-empty"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#153D2C]/20 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Produce Type</label>
                <select
                  value={editingProduct.type || 'fruit'}
                  onChange={(e) => {
                    const nextType = e.target.value as 'fruit' | 'vegetable';
                    const firstCat = categories.find((c) => c.type === nextType);
                    setEditingProduct({
                      ...editingProduct,
                      type: nextType,
                      categoryId: firstCat?.id ?? null,
                      categoryName: firstCat?.name || '',
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md bg-white"
                >
                  <option value="fruit">Fruit</option>
                  <option value="vegetable">Vegetable</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={editingProduct.categoryId ?? ''}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    const cat = categories.find((c) => c.id === id);
                    setEditingProduct({
                      ...editingProduct,
                      categoryId: id,
                      categoryName: cat?.name || '',
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md bg-white"
                >
                  {categories
                    .filter((c) => c.type === (editingProduct.type || 'fruit'))
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Origin Region</label>
                <input
                  type="text"
                  value={editingProduct.originRegion || 'India'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      originRegion: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Availability Status</label>
                <select
                  value={editingProduct.availabilityStatus || 'In Season'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      availabilityStatus: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md bg-white"
                >
                  <option value="In Season">In Season</option>
                  <option value="Year-Round">Year-Round</option>
                  <option value="Seasonal Pre-Order">Seasonal Pre-Order</option>
                  <option value="Limited Availability">Limited Availability</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Available Quantity</label>
                <input
                  type="text"
                  value={editingProduct.availableQuantity || '20 MT / Week'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      availableQuantity: e.target.value,
                    })
                  }
                  placeholder="e.g. 25 MT / Week"
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Unit of Measurement</label>
                <select
                  value={editingProduct.unitOfMeasurement || 'MT'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      unitOfMeasurement: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md bg-white"
                >
                  <option value="MT">Metric Ton (MT)</option>
                  <option value="kg">Kilogram (kg)</option>
                  <option value="Cartons">Export Cartons</option>
                  <option value="Containers">Reefer Containers</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Catalogue Status</label>
                <select
                  value={editingProduct.status || 'Active'}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      status: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Seasonal">Seasonal</option>
                  <option value="Draft">Draft</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            </div>

            {/* Descriptions */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Short Summary *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.shortDescription || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      shortDescription: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Full Export Description *</label>
                <textarea
                  rows={3}
                  required
                  value={editingProduct.description || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                />
              </div>
            </div>

            {/* Images, Live Preview & Multi-Image Upload Manager */}
            <div className="border-t border-[#153D2C]/10 pt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-[#153D2C]">
                    Product Photography &amp; Gallery Manager
                  </h4>
                  <p className="text-xs text-[#1C2921]/65">
                    Upload multiple JPG, PNG, or WebP photos (stored permanently on Hostinger), preview before saving, reorder, replace, or select the primary image.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F6EF] border border-[#153D2C]/20 text-xs font-semibold text-[#153D2C] rounded cursor-pointer hover:bg-[#153D2C]/10">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Replace Primary Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        const urls = await uploadMultipleProductImages([file], editingProduct.name);
                        if (urls[0]) {
                          const prevPrimary = editingProduct.primaryImage;
                          const nextGallery = Array.from(
                            new Set([
                              urls[0],
                              ...(editingProduct.galleryImages || []).filter(
                                (g) => g && g !== prevPrimary
                              ),
                            ])
                          );
                          setEditingProduct({
                            ...editingProduct,
                            primaryImage: urls[0],
                            galleryImages: nextGallery,
                          });
                          setFeedback('Primary product image updated. Click Save Product to publish.');
                        }
                      }}
                    />
                  </label>

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#153D2C] text-white text-xs font-semibold rounded cursor-pointer hover:bg-[#39834B]">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Add Multiple Images</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handleStageProductFiles(e.target.files, false);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Current Primary Preview + SEO Alt & Path */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start bg-[#F7F6EF]/70 border border-[#153D2C]/10 rounded-lg p-4">
                <div className="md:col-span-4 space-y-1.5">
                  <div className="aspect-[4/3] w-full rounded-md overflow-hidden border border-[#153D2C]/15 bg-white relative">
                    <ProduceVisual
                      src={editingProduct.primaryImage || ''}
                      alt={editingProduct.imageAlt || editingProduct.name || 'Product preview'}
                      name={editingProduct.name || 'Product'}
                      type={(editingProduct.type as 'fruit' | 'vegetable') || 'fruit'}
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#153D2C]/90 text-white text-[10px] font-semibold rounded">
                      Primary Photo
                    </span>
                  </div>
                </div>

                <div className="md:col-span-8 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Primary Image Path / URL
                    </label>
                    <input
                      type="text"
                      value={editingProduct.primaryImage || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          primaryImage: e.target.value,
                        })
                      }
                      placeholder="/uploads/products/..."
                      className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#153D2C]/20 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Image Alt Text (SEO &amp; Accessibility)
                    </label>
                    <input
                      type="text"
                      value={editingProduct.imageAlt || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          imageAlt: e.target.value,
                        })
                      }
                      placeholder="Descriptive export produce photography alt text"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#153D2C]/20 rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* Staged Image Previews Before Saving */}
              {stagedImages.length > 0 && (
                <div className="border border-amber-300 bg-amber-50/70 rounded-lg p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#153D2C]">
                        Selected Image Previews ({stagedImages.length}) — Not Uploaded Yet
                      </p>
                      <p className="text-[11px] text-[#1C2921]/70">
                        Preview your selected photos below. They will upload automatically when you click Save Product, or upload now.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleUploadStagedNow}
                        disabled={uploading}
                        className="px-3 py-1.5 bg-[#153D2C] text-white text-xs font-semibold rounded hover:bg-[#39834B] disabled:opacity-50"
                      >
                        {uploading ? 'Uploading...' : 'Upload Selected Now'}
                      </button>
                      <button
                        type="button"
                        onClick={clearStagedImages}
                        className="px-2.5 py-1.5 border border-[#153D2C]/20 bg-white text-xs rounded hover:bg-red-50"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {stagedImages.map((item) => (
                      <div
                        key={item.id}
                        className={`bg-white rounded-md border overflow-hidden ${
                          item.makePrimary
                            ? 'border-[#39834B] ring-2 ring-[#39834B]/30'
                            : 'border-[#153D2C]/15'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-[#F7F6EF] relative">
                          <img
                            src={item.previewUrl}
                            alt={item.file.name}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              URL.revokeObjectURL(item.previewUrl);
                              setStagedImages((prev) =>
                                prev.filter((s) => s.id !== item.id)
                              );
                            }}
                            title="Remove selected image"
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-red-700"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="p-2 space-y-1.5">
                          <p className="text-[11px] font-medium truncate text-[#1C2921]">
                            {item.file.name}
                          </p>
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-[#1C2921]/60">
                              {Math.max(1, Math.round(item.file.size / 1024))} KB
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setStagedImages((prev) =>
                                  prev.map((s) => ({
                                    ...s,
                                    makePrimary: s.id === item.id,
                                  }))
                                )
                              }
                              className={`font-semibold ${
                                item.makePrimary
                                  ? 'text-[#39834B]'
                                  : 'text-[#153D2C] hover:underline'
                              }`}
                            >
                              {item.makePrimary ? '★ Primary' : 'Make Primary'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Saved Gallery Grid (Order, Set Primary, Replace, Delete) */}
              {(() => {
                const galleryList = Array.from(
                  new Set(
                    [
                      ...(editingProduct.galleryImages || []),
                      editingProduct.primaryImage || '',
                    ].filter(Boolean)
                  )
                );
                return (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#153D2C]">
                        Product Gallery Images ({galleryList.length})
                      </label>
                      <span className="text-[11px] text-[#1C2921]/60">
                        Reorder photos, set primary image, replace, or delete
                      </span>
                    </div>

                    {galleryList.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {galleryList.map((imgUrl, idx) => {
                          const isPrimary = editingProduct.primaryImage === imgUrl;
                          return (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className={`bg-white rounded-md border overflow-hidden flex flex-col justify-between ${
                                isPrimary
                                  ? 'border-[#153D2C] ring-2 ring-[#153D2C]/20'
                                  : 'border-[#153D2C]/15'
                              }`}
                            >
                              <div className="aspect-[4/3] bg-[#F7F6EF] relative">
                                <img
                                  src={imgUrl}
                                  alt={`${editingProduct.name || 'Product'} photo ${idx + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                {isPrimary && (
                                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 bg-[#39834B] text-white text-[10px] font-semibold rounded inline-flex items-center gap-1">
                                    <Star className="w-2.5 h-2.5 fill-current" />
                                    Primary
                                  </span>
                                )}
                              </div>

                              <div className="p-2 space-y-2 border-t border-[#153D2C]/10">
                                <div className="flex items-center justify-between gap-1">
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => {
                                        const next = [...galleryList];
                                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                        setEditingProduct({
                                          ...editingProduct,
                                          galleryImages: next,
                                        });
                                      }}
                                      title="Move left"
                                      className="p-1 rounded border border-[#153D2C]/15 hover:bg-[#F7F6EF] disabled:opacity-30"
                                    >
                                      <ArrowLeft className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === galleryList.length - 1}
                                      onClick={() => {
                                        const next = [...galleryList];
                                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                        setEditingProduct({
                                          ...editingProduct,
                                          galleryImages: next,
                                        });
                                      }}
                                      title="Move right"
                                      className="p-1 rounded border border-[#153D2C]/15 hover:bg-[#F7F6EF] disabled:opacity-30"
                                    >
                                      <ArrowRight className="w-3 h-3" />
                                    </button>
                                  </div>

                                  {!isPrimary && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditingProduct({
                                          ...editingProduct,
                                          primaryImage: imgUrl,
                                          galleryImages: galleryList,
                                        })
                                      }
                                      className="text-[11px] font-semibold text-[#39834B] hover:underline"
                                    >
                                      Set Primary
                                    </button>
                                  )}
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#153D2C]/10 text-[11px]">
                                  <label className="text-[#153D2C] font-semibold cursor-pointer hover:underline">
                                    Replace
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      className="hidden"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        e.target.value = '';
                                        if (!file) return;
                                        const urls = await uploadMultipleProductImages(
                                          [file],
                                          editingProduct.name
                                        );
                                        if (urls[0]) {
                                          if (
                                            imgUrl.startsWith('/uploads/products/') ||
                                            (imgUrl.startsWith('/uploads/') &&
                                              !imgUrl.startsWith('/uploads/gallery/'))
                                          ) {
                                            await authFetch('/api/admin/products/image', {
                                              method: 'DELETE',
                                              headers: { 'Content-Type': 'application/json' },
                                              body: JSON.stringify({ url: imgUrl }),
                                            }).catch(() => {});
                                          }
                                          const nextList = galleryList.map((g, i) =>
                                            i === idx ? urls[0] : g
                                          );
                                          setEditingProduct({
                                            ...editingProduct,
                                            primaryImage: isPrimary
                                              ? urls[0]
                                              : editingProduct.primaryImage,
                                            galleryImages: nextList,
                                          });
                                          setFeedback('Image replaced cleanly.');
                                        }
                                      }}
                                    />
                                  </label>

                                  <button
                                    type="button"
                                    onClick={() => handleDeleteServerProductImage(imgUrl)}
                                    className="text-red-700 font-semibold hover:underline"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Comma Lists: Varieties, Packaging, Export Destinations */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[#153D2C]/10 pt-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Varieties (comma-separated)
                </label>
                <input
                  type="text"
                  value={(editingProduct.varieties || []).join(', ')}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      varieties: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Packaging Options (comma-separated)
                </label>
                <input
                  type="text"
                  value={(editingProduct.packagingOptions || []).join(', ')}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      packagingOptions: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Export Destinations (comma-separated)
                </label>
                <input
                  type="text"
                  value={(editingProduct.exportDestinations || []).join(', ')}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      exportDestinations: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-md"
                />
              </div>
            </div>

            {/* Editable Specifications Key-Value Editor */}
            <div className="border-t border-[#153D2C]/10 pt-4 space-y-3">
              <h4 className="text-sm font-bold text-[#153D2C]">
                Product Specifications
              </h4>
              <div className="space-y-2">
                {Object.entries(editingProduct.specifications || {}).map(
                  ([k, v]) => (
                    <div key={k} className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={k}
                        className="w-1/3 px-3 py-1.5 text-xs bg-[#F7F6EF] border border-[#153D2C]/15 rounded"
                      />
                      <input
                        type="text"
                        value={v}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            specifications: {
                              ...(editingProduct.specifications || {}),
                              [k]: e.target.value,
                            },
                          })
                        }
                        className="flex-1 px-3 py-1.5 text-xs border border-[#153D2C]/20 rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = { ...(editingProduct.specifications || {}) };
                          delete next[k];
                          setEditingProduct({ ...editingProduct, specifications: next });
                        }}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={specKey}
                  onChange={(e) => setSpecKey(e.target.value)}
                  placeholder="Spec key (e.g. HS Code)"
                  className="w-1/3 px-3 py-1.5 text-xs border border-[#153D2C]/20 rounded"
                />
                <input
                  type="text"
                  value={specVal}
                  onChange={(e) => setSpecVal(e.target.value)}
                  placeholder="Spec value (e.g. 08045020)"
                  className="flex-1 px-3 py-1.5 text-xs border border-[#153D2C]/20 rounded"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!specKey.trim()) return;
                    setEditingProduct({
                      ...editingProduct,
                      specifications: {
                        ...(editingProduct.specifications || {}),
                        [specKey.trim()]: specVal.trim(),
                      },
                    });
                    setSpecKey('');
                    setSpecVal('');
                  }}
                  className="px-3 py-1.5 bg-[#F7F6EF] border border-[#153D2C]/20 text-xs font-semibold rounded"
                >
                  Add Spec
                </button>
              </div>
            </div>

            {/* Pricing Toggle & Publishing Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[#153D2C]/10 pt-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.showPrice)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        showPrice: e.target.checked,
                      })
                    }
                  />
                  <span>Display Optional Price on Public Website</span>
                </label>
                {editingProduct.showPrice && (
                  <input
                    type="text"
                    value={editingProduct.priceText || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        priceText: e.target.value,
                      })
                    }
                    placeholder="e.g. FOB quote upon volume"
                    className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-md"
                  />
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={editingProduct.isPublished !== false}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isPublished: e.target.checked,
                      })
                    }
                  />
                  <span>Published (Visible on Public Catalogue)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isFeatured)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isFeatured: e.target.checked,
                      })
                    }
                  />
                  <span>Featured Export Item</span>
                </label>
              </div>
            </div>

            {/* Per-Product SEO Fields */}
            <div className="border-t border-[#153D2C]/10 pt-4 space-y-3">
              <h4 className="text-sm font-bold text-[#153D2C]">Product SEO Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editingProduct.seoTitle || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, seoTitle: e.target.value })
                  }
                  placeholder="SEO Title"
                  className="px-3 py-2 text-xs border border-[#153D2C]/20 rounded-md"
                />
                <input
                  type="text"
                  value={editingProduct.seoKeywords || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      seoKeywords: e.target.value,
                    })
                  }
                  placeholder="SEO Keywords (comma-separated)"
                  className="px-3 py-2 text-xs border border-[#153D2C]/20 rounded-md"
                />
              </div>
              <textarea
                rows={2}
                value={editingProduct.seoDescription || ''}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    seoDescription: e.target.value,
                  })
                }
                placeholder="Meta description (120-160 chars)"
                className="w-full px-3 py-2 text-xs border border-[#153D2C]/20 rounded-md"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#153D2C]/10">
              <button
                type="button"
                onClick={closeProductEditor}
                className="px-4 py-2 text-sm border border-[#153D2C]/20 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-sm bg-[#153D2C] text-white font-semibold rounded-md hover:bg-[#39834B]"
              >
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bulk CSV Import Modal */}
      {csvImportOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#153D2C]">
                Bulk Import Products via CSV
              </h3>
              <button type="button" onClick={() => setCsvImportOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#1C2921]/75">
              Upload a CSV file or paste CSV rows with headers:{' '}
              <code className="font-mono">
                Name, Type, Category, Origin, Region, Varieties, Packaging, Destinations, Availability, ShortDescription
              </code>{' '}
              (separate multiple items in Varieties/Packaging with <code className="font-mono">|</code>).
            </p>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setCsvText(await file.text());
                }
              }}
              className="text-xs"
            />
            <textarea
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`Name,Type,Category,Origin,Region,Varieties,Packaging,Destinations,Availability,ShortDescription\nKesar Mango,fruit,Tropical Fruits,India,Gujarat,Gir Kesar,3.5 kg Carton | 5 kg Box,Dubai UAE | Qatar,Seasonal Pre-Order,Sweet aromatic Gir Kesar mangoes for air cargo.`}
              className="w-full p-3 text-xs font-mono border border-[#153D2C]/20 rounded-md"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCsvImportOpen(false)}
                className="px-4 py-2 text-sm border border-[#153D2C]/20 rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkCsvImport}
                disabled={saving || !csvText.trim()}
                className="px-4 py-2 text-sm bg-[#153D2C] text-white font-semibold rounded-md"
              >
                {saving ? 'Importing...' : 'Import Products'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
