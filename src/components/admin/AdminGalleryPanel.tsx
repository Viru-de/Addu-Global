import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CheckSquare,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Search,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GalleryImage } from '../../types/index.ts';

const GALLERY_CATEGORIES = [
  'Products',
  'Export Activities',
  'Warehouses',
  'Packaging',
  'Logistics',
  'Farms',
  'Company Activities',
];

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_EXT_RE = /\.(jpe?g|png|webp)$/i;

interface StagedUploadItem {
  localId: string;
  file: File;
  previewUrl: string;
  title: string;
  description: string;
  category: string;
  altText: string;
  status: 'Published' | 'Draft';
}

interface AdminGalleryPanelProps {
  authToken: string;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
  onRefreshPublic: () => Promise<void>;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminGalleryPanel: React.FC<AdminGalleryPanelProps> = ({
  authToken,
  authFetch,
  onRefreshPublic,
}) => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0 });
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showUploadZone, setShowUploadZone] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [stagedItems, setStagedItems] = useState<StagedUploadItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<
    | { mode: 'single'; item: GalleryImage }
    | { mode: 'bulk'; ids: number[] }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchGallery = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/gallery');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load gallery images.');
      setImages(data.items || []);
      setStats(
        data.stats || {
          total: (data.items || []).length,
          published: (data.items || []).filter((i: GalleryImage) => i.status === 'Published').length,
          draft: (data.items || []).filter((i: GalleryImage) => i.status !== 'Published').length,
        }
      );
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Unable to load gallery images.' });
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  // Cleanup any leftover object URLs on unmount
  useEffect(() => {
    return () => {
      stagedItems.forEach((s) => URL.revokeObjectURL(s.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addFilesToStage = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const accepted: StagedUploadItem[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      if (!ALLOWED_MIME_TYPES.has(file.type) || !ALLOWED_EXT_RE.test(file.name)) {
        errors.push(`${file.name}: Only JPG, JPEG, PNG, or WEBP files are allowed.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        errors.push(`${file.name}: Exceeds 10 MB maximum file size.`);
        continue;
      }
      const baseTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      accepted.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        title: baseTitle || 'Addu Global Produce Photo',
        description: '',
        category: 'Products',
        altText: baseTitle ? `${baseTitle} – Addu Global Fresh Produce Export` : 'Addu Global Export Photo',
        status: 'Published',
      });
    }

    if (accepted.length > 0) {
      setStagedItems((prev) => [...prev, ...accepted]);
      setShowUploadZone(true);
    }
    if (errors.length > 0) {
      setNotification({ type: 'error', message: errors.join(' ') });
    }
  };

  const removeStagedItem = (localId: string) => {
    setStagedItems((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const applyBatchDefaults = (field: 'category' | 'status', value: string) => {
    setStagedItems((prev) =>
      prev.map((item) => ({
        ...item,
        [field]: value,
      }))
    );
  };

  const handleUploadAll = async () => {
    if (stagedItems.length === 0) return;
    setUploading(true);
    setUploadProgress(0);
    setNotification(null);

    try {
      const fd = new FormData();
      const metadataPayload = stagedItems.map((item) => ({
        title: item.title.trim() || item.file.name,
        description: item.description.trim(),
        category: item.category || 'Products',
        altText: item.altText.trim() || item.title.trim(),
        status: item.status,
      }));
      fd.append('metadata', JSON.stringify(metadataPayload));
      for (const item of stagedItems) {
        fd.append('images', item.file);
      }

      const result = await new Promise<{
        uploadedCount: number;
        rejected?: Array<{ filename: string; reason: string }>;
      }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin/gallery/upload');
        xhr.setRequestHeader('Authorization', `Bearer ${authToken}`);

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };

        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText || '{}');
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(parsed);
            } else {
              reject(new Error(parsed.error || 'Image upload failed.'));
            }
          } catch {
            reject(new Error('Invalid server response during image upload.'));
          }
        };

        xhr.onerror = () => reject(new Error('Network error while uploading images.'));
        xhr.send(fd);
      });

      stagedItems.forEach((s) => URL.revokeObjectURL(s.previewUrl));
      setStagedItems([]);
      setShowUploadZone(false);
      setUploadProgress(100);

      await fetchGallery();
      await onRefreshPublic();

      const rejectedMsg =
        result.rejected && result.rejected.length > 0
          ? ` (${result.rejected.length} rejected: ${result.rejected.map((r) => r.filename).join(', ')})`
          : '';
      setNotification({
        type: 'success',
        message: `${result.uploadedCount} image${result.uploadedCount === 1 ? '' : 's'} uploaded and stored permanently.${rejectedMsg}`,
      });
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingImage) return;
    setSavingEdit(true);
    setNotification(null);
    try {
      const res = await authFetch(`/api/admin/gallery/${editingImage.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingImage.title,
          description: editingImage.description,
          category: editingImage.category,
          altText: editingImage.altText,
          displayOrder: Number(editingImage.displayOrder) || 0,
          status: editingImage.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update image details.');
      setEditingImage(null);
      await fetchGallery();
      await onRefreshPublic();
      setNotification({ type: 'success', message: 'Image details updated.' });
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Update failed.' });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTogglePublish = async (item: GalleryImage) => {
    const nextStatus = item.status === 'Published' ? 'Draft' : 'Published';
    try {
      const res = await authFetch(`/api/admin/gallery/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status change failed.');
      await fetchGallery();
      await onRefreshPublic();
      setNotification({
        type: 'success',
        message: `"${item.title}" is now ${nextStatus}.`,
      });
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Could not update status.' });
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= filteredImages.length) return;

    const current = filteredImages[index];
    const neighbor = filteredImages[targetIndex];
    const curOrder = current.displayOrder || index + 1;
    const nbrOrder = neighbor.displayOrder || targetIndex + 1;
    const updates = [
      { id: current.id, displayOrder: curOrder === nbrOrder ? targetIndex + 1 : nbrOrder },
      { id: neighbor.id, displayOrder: curOrder === nbrOrder ? index + 1 : curOrder },
    ];

    try {
      const res = await authFetch('/api/admin/gallery/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: updates }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to reorder images.');
      }
      await fetchGallery();
      await onRefreshPublic();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Reorder failed.' });
    }
  };

  const executeConfirmedDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setNotification(null);
    try {
      if (confirmDelete.mode === 'single') {
        const res = await authFetch(`/api/admin/gallery/${confirmDelete.item.id}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete image.');
        setSelectedIds((prev) => prev.filter((id) => id !== confirmDelete.item.id));
        setNotification({
          type: 'success',
          message: `"${confirmDelete.item.title}" and its stored file were permanently deleted.`,
        });
      } else {
        const res = await authFetch('/api/admin/gallery/bulk-delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: confirmDelete.ids }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Bulk deletion failed.');
        setSelectedIds([]);
        const failMsg =
          Array.isArray(data.failed) && data.failed.length > 0
            ? ` (${data.failed.length} failed)`
            : '';
        setNotification({
          type: data.deletedCount > 0 ? 'success' : 'error',
          message: `Deleted ${data.deletedCount} image${data.deletedCount === 1 ? '' : 's'} from storage and database${failMsg}.`,
        });
      }
      setConfirmDelete(null);
      await fetchGallery();
      await onRefreshPublic();
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Deletion failed.' });
    } finally {
      setDeleting(false);
    }
  };

  const availableCategories = useMemo(() => {
    const dynamic = images.map((i) => i.category).filter(Boolean);
    return ['All', ...Array.from(new Set([...GALLERY_CATEGORIES, ...dynamic]))];
  }, [images]);

  const filteredImages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return images.filter((img) => {
      if (categoryFilter !== 'All' && img.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && img.status !== statusFilter) return false;
      if (!q) return true;
      return (
        img.title.toLowerCase().includes(q) ||
        img.description.toLowerCase().includes(q) ||
        img.category.toLowerCase().includes(q) ||
        (img.altText || '').toLowerCase().includes(q)
      );
    });
  }, [images, searchQuery, categoryFilter, statusFilter]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allFilteredSelected =
    filteredImages.length > 0 && filteredImages.every((img) => selectedIds.includes(img.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredImages.map((img) => img.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Upload Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153D2C]">Image Gallery Management</h2>
          <p className="text-sm text-[#747B74]">
            Upload multiple images to permanent server storage, organize categories, and publish live on the public Gallery page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUploadZone((v) => !v)}
          className="px-4 py-2.5 bg-[#FF6D45] hover:bg-[#0B4654] text-white text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <ImagePlus className="w-4 h-4" />
          <span>Upload New Images</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-5">
          <p className="text-xs font-medium text-[#747B74]">Total Images</p>
          <p className="text-3xl font-extrabold text-[#153D2C] mt-1.5 font-mono tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-5">
          <p className="text-xs font-medium text-[#747B74]">Published Images</p>
          <p className="text-3xl font-extrabold text-[#34764A] mt-1.5 font-mono tabular-nums">
            {stats.published}
          </p>
        </div>
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-5">
          <p className="text-xs font-medium text-[#747B74]">Draft Images</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1.5 font-mono tabular-nums">
            {stats.draft}
          </p>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`p-3.5 rounded-sm border text-sm flex items-center justify-between gap-3 ${
            notification.type === 'success'
              ? 'bg-[#34764A]/10 border-[#34764A]/30 text-[#153D2C]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#34764A] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </span>
          <button type="button" onClick={() => setNotification(null)} aria-label="Dismiss notification">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Drag & Drop Multi-Image Upload Workspace */}
      {showUploadZone && (
        <div className="bg-white border border-[#153D2C]/15 rounded-sm p-5 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#153D2C]">
                Multi-Image Upload (JPG, JPEG, PNG, WEBP · Max 10 MB each)
              </h3>
              <p className="text-xs text-[#747B74]">
                Drag and drop images below or select files from your computer, set titles/categories/alt text, then click Upload.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowUploadZone(false)}
              className="p-1 text-[#747B74] hover:text-[#153D2C]"
              aria-label="Close upload panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files) addFilesToStage(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-sm p-8 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-[#FF6D45] bg-[#FAF0ED]/60'
                : 'border-[#0B4654]/25 bg-[#F0FDFE]/50 hover:border-[#FF6D45]'
            }`}
          >
            <Upload className="w-9 h-9 text-[#FF6D45] mx-auto mb-2.5" />
            <p className="text-sm font-semibold text-[#0B4654]">
              Drag &amp; drop photos here, or click to select from computer
            </p>
            <p className="text-xs text-[#747B74] mt-1">
              Supports multiple simultaneous uploads · JPG, JPEG, PNG, WEBP up to 10 MB per file
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFilesToStage(e.target.files);
                e.target.value = '';
              }}
            />
          </div>

          {/* Staged Files Preview & Metadata Form */}
          {stagedItems.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F8F4] p-3 rounded-sm border border-[#153D2C]/10">
                <span className="text-xs font-bold text-[#153D2C]">
                  {stagedItems.length} file{stagedItems.length === 1 ? '' : 's'} queued for upload
                </span>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="text-[#747B74]">Set all category:</label>
                  <select
                    onChange={(e) => applyBatchDefaults('category', e.target.value)}
                    defaultValue=""
                    className="px-2 py-1 border border-[#153D2C]/20 rounded-sm bg-white"
                  >
                    <option value="" disabled>
                      Choose...
                    </option>
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <label className="text-[#747B74] ml-2">Set all status:</label>
                  <select
                    onChange={(e) => applyBatchDefaults('status', e.target.value)}
                    defaultValue=""
                    className="px-2 py-1 border border-[#153D2C]/20 rounded-sm bg-white"
                  >
                    <option value="" disabled>
                      Choose...
                    </option>
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stagedItems.map((item, idx) => (
                  <div
                    key={item.localId}
                    className="border border-[#153D2C]/15 rounded-sm p-3.5 bg-white flex flex-col sm:flex-row gap-3.5 relative"
                  >
                    <button
                      type="button"
                      onClick={() => removeStagedItem(item.localId)}
                      aria-label="Remove staged file"
                      className="absolute top-2 right-2 p-1 text-[#747B74] hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <div className="w-full sm:w-32 h-32 rounded-sm overflow-hidden bg-[#F7F8F4] shrink-0">
                      <img
                        src={item.previewUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-2 pr-4">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setStagedItems((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s))
                          )
                        }
                        placeholder="Image Title *"
                        className="w-full px-2.5 py-1.5 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={item.category}
                          onChange={(e) =>
                            setStagedItems((prev) =>
                              prev.map((s, i) => (i === idx ? { ...s, category: e.target.value } : s))
                            )
                          }
                          className="px-2 py-1.5 text-xs border border-[#153D2C]/20 rounded-sm bg-white"
                        >
                          {GALLERY_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={item.status}
                          onChange={(e) =>
                            setStagedItems((prev) =>
                              prev.map((s, i) =>
                                i === idx
                                  ? { ...s, status: e.target.value as 'Published' | 'Draft' }
                                  : s
                              )
                            )
                          }
                          className="px-2 py-1.5 text-xs border border-[#153D2C]/20 rounded-sm bg-white"
                        >
                          <option value="Published">Published</option>
                          <option value="Draft">Draft</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={item.altText}
                        onChange={(e) =>
                          setStagedItems((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, altText: e.target.value } : s))
                          )
                        }
                        placeholder="SEO Alt Text"
                        className="w-full px-2.5 py-1.5 text-xs border border-[#153D2C]/20 rounded-sm"
                      />
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) =>
                          setStagedItems((prev) =>
                            prev.map((s, i) =>
                              i === idx ? { ...s, description: e.target.value } : s
                            )
                          )
                        }
                        placeholder="Image description / export caption"
                        className="w-full px-2.5 py-1 text-xs border border-[#153D2C]/20 rounded-sm"
                      />
                      <p className="text-[11px] text-[#747B74]">
                        {item.file.name} · {formatBytes(item.file.size)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {uploading && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#0B4654]">
                    <span>Uploading to server storage...</span>
                    <span className="font-mono">{uploadProgress}%</span>
                  </div>
                  <div className="h-2.5 bg-[#F0FDFE] rounded-full overflow-hidden border border-[#0B4654]/15">
                    <div
                      className="h-full bg-[#FF6D45] transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2 border-t border-[#153D2C]/10">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => {
                    stagedItems.forEach((s) => URL.revokeObjectURL(s.previewUrl));
                    setStagedItems([]);
                  }}
                  className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
                >
                  Clear Queue
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleUploadAll}
                  className="px-5 py-2 bg-[#153D2C] hover:bg-[#34764A] text-white text-xs font-semibold uppercase tracking-wider rounded-sm disabled:opacity-60 cursor-pointer"
                >
                  {uploading
                    ? `Uploading (${uploadProgress}%)...`
                    : `Upload ${stagedItems.length} Image${stagedItems.length === 1 ? '' : 's'}`}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search, Filter & Bulk Actions Bar */}
      <div className="bg-white border border-[#153D2C]/12 rounded-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#747B74] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, category, description..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm bg-white"
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 text-xs border border-[#153D2C]/20 rounded-sm bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="px-3 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm hover:bg-[#F7F8F4] inline-flex items-center gap-1.5"
          >
            {allFilteredSelected ? (
              <CheckSquare className="w-3.5 h-3.5 text-[#FF6D45]" />
            ) : (
              <Square className="w-3.5 h-3.5 text-[#747B74]" />
            )}
            <span>{allFilteredSelected ? 'Deselect All' : 'Select All'}</span>
          </button>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmDelete({ mode: 'bulk', ids: selectedIds })}
              className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 bg-white rounded-sm animate-pulse" />
          ))}
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="bg-white border border-[#153D2C]/12 rounded-sm p-10 text-center space-y-3">
          <ImagePlus className="w-10 h-10 text-[#9DAAA4] mx-auto" />
          <p className="text-sm font-semibold text-[#153D2C]">
            {images.length === 0
              ? 'No gallery images uploaded yet.'
              : 'No gallery images match your search or filter.'}
          </p>
          <p className="text-xs text-[#747B74]">
            Click "Upload New Images" above to add fresh produce, packaging, logistics, or facility photos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredImages.map((img, idx) => {
            const isSelected = selectedIds.includes(img.id);
            const isPublished = img.status === 'Published';
            return (
              <div
                key={img.id}
                className={`bg-white border rounded-sm overflow-hidden flex flex-col justify-between transition-shadow ${
                  isSelected ? 'border-[#FF6D45] ring-2 ring-[#FF6D45]/25' : 'border-[#153D2C]/12'
                }`}
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#F7F8F4] overflow-hidden">
                    <img
                      src={img.imageUrl}
                      alt={img.altText || img.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSelect(img.id)}
                      aria-label={`Select ${img.title}`}
                      className="absolute top-2.5 left-2.5 w-7 h-7 rounded-sm bg-white/95 shadow-sm flex items-center justify-center text-[#0B4654] cursor-pointer"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#FF6D45]" />
                      ) : (
                        <Square className="w-4 h-4 text-[#747B74]" />
                      )}
                    </button>

                    <span
                      className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-sm ${
                        isPublished
                          ? 'bg-[#34764A] text-white'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {img.status}
                    </span>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6D45]">
                        {img.category}
                      </span>
                      <span className="text-[11px] font-mono text-[#747B74]">
                        Order #{img.displayOrder}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#153D2C] truncate">{img.title}</h3>
                    <p className="text-xs text-[#747B74] line-clamp-2 min-h-[2rem]">
                      {img.description || 'No description provided.'}
                    </p>
                    <p className="text-[11px] font-mono text-[#9DAAA4] pt-1">
                      {formatBytes(img.fileSize)} · {img.mimeType || 'image'}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-[#F7F8F4] border-t border-[#153D2C]/10 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingImage({ ...img })}
                      className="font-semibold text-[#153D2C] hover:text-[#FF6D45] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(img)}
                      className="font-semibold text-[#34764A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      {isPublished ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Draft</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveOrder(idx, -1)}
                      aria-label="Move image earlier"
                      className="p-1 text-[#0B4654] hover:bg-white rounded-sm disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === filteredImages.length - 1}
                      onClick={() => handleMoveOrder(idx, 1)}
                      aria-label="Move image later"
                      className="p-1 text-[#0B4654] hover:bg-white rounded-sm disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete({ mode: 'single', item: img })}
                      aria-label={`Delete ${img.title}`}
                      className="p-1 text-red-700 hover:bg-red-50 rounded-sm cursor-pointer"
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

      {/* Edit Metadata Modal */}
      {editingImage && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          onClick={() => setEditingImage(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-sm max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#153D2C]/10 pb-3">
              <h3 className="text-lg font-bold text-[#153D2C]">Edit Gallery Image</h3>
              <button
                type="button"
                onClick={() => setEditingImage(null)}
                className="p-1 text-[#747B74]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[16/9] rounded-sm overflow-hidden bg-[#F7F8F4]">
              <img
                src={editingImage.imageUrl}
                alt={editingImage.altText || editingImage.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Image Title *</label>
                <input
                  type="text"
                  required
                  value={editingImage.title}
                  onChange={(e) =>
                    setEditingImage({ ...editingImage, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={editingImage.category}
                  onChange={(e) =>
                    setEditingImage({ ...editingImage, category: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  {!GALLERY_CATEGORIES.includes(editingImage.category) && (
                    <option value={editingImage.category}>{editingImage.category}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select
                  value={editingImage.status}
                  onChange={(e) =>
                    setEditingImage({ ...editingImage, status: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm bg-white"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">SEO Alt Text</label>
                <input
                  type="text"
                  value={editingImage.altText || ''}
                  onChange={(e) =>
                    setEditingImage({ ...editingImage, altText: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Display Order</label>
                <input
                  type="number"
                  value={editingImage.displayOrder}
                  onChange={(e) =>
                    setEditingImage({
                      ...editingImage,
                      displayOrder: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingImage.description || ''}
                  onChange={(e) =>
                    setEditingImage({ ...editingImage, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#153D2C]/20 rounded-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-[#153D2C]/10">
              <button
                type="button"
                onClick={() => setEditingImage(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="px-5 py-2 bg-[#153D2C] hover:bg-[#34764A] text-white text-xs font-semibold uppercase tracking-wider rounded-sm cursor-pointer"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal (Single & Bulk) */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => !deleting && setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-sm max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#153D2C]">
                  {confirmDelete.mode === 'single'
                    ? 'Delete Image Permanently?'
                    : `Delete ${confirmDelete.ids.length} Selected Images?`}
                </h3>
                <p className="text-xs text-[#747B74] mt-1 leading-relaxed">
                  {confirmDelete.mode === 'single'
                    ? `This will permanently delete "${confirmDelete.item.title}" from server storage and remove its database record. This action cannot be undone.`
                    : `This will permanently delete all ${confirmDelete.ids.length} selected images from server storage and the database.`}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-[#153D2C]/10">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#153D2C]/20 rounded-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={executeConfirmedDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider rounded-sm cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
