import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  ExternalLink,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Category, MediaAsset, Product } from '../../types/index.ts';
import { ProduceVisual } from '../ProduceVisual.tsx';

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

  const openNewProduct = () => {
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
      primaryImage: 'botanical:apple',
      galleryImages: [],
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
      const isEdit = Boolean(editingProduct.id);
      const url = isEdit
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const res = await authFetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save product');
      setEditingProduct(null);
      setFeedback('Product saved and synced with live website.');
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
                    <div className="w-12 h-9 rounded overflow-hidden border border-[#153D2C]/10 shrink-0">
                      <ProduceVisual
                        src={product.primaryImage}
                        alt={product.name}
                        name={product.name}
                        type={product.type}
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-[#153D2C]">{product.name}</p>
                      <p className="text-xs font-mono text-[#1C2921]/60">
                        /products/{product.slug}
                      </p>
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
                    onClick={() => setEditingProduct(product)}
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
                onClick={() => setEditingProduct(null)}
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

            {/* Images & Upload */}
            <div className="border-t border-[#153D2C]/10 pt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#153D2C]">
                  Product Photography
                </h4>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F6EF] border border-[#153D2C]/20 text-xs font-semibold text-[#153D2C] rounded cursor-pointer hover:bg-[#153D2C]/10">
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload New Primary Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageFile(file, editingProduct.name);
                      if (url) {
                        setEditingProduct({ ...editingProduct, primaryImage: url });
                      }
                    }}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Primary Image URL / Asset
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
                    className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Image Alt Text (SEO)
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
                    className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-md"
                  />
                </div>
              </div>

              {/* Additional Gallery Images */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold">
                    Gallery Images (comma-separated URLs or upload)
                  </label>
                  <label className="text-xs font-semibold text-[#39834B] cursor-pointer hover:underline">
                    + Upload Gallery Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadImageFile(file, editingProduct.name);
                        if (url) {
                          setEditingProduct({
                            ...editingProduct,
                            galleryImages: [...(editingProduct.galleryImages || []), url],
                          });
                        }
                      }}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={(editingProduct.galleryImages || []).join(', ')}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      galleryImages: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 text-xs font-mono border border-[#153D2C]/20 rounded-md"
                />
              </div>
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
                onClick={() => setEditingProduct(null)}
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
