import React, { useState, useEffect, useRef } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Input, Select } from '../../components/common/Input';
import { formatDate } from '../../utils/formatters';
import {
  Plus,
  Image as ImageIcon,
  Film,
  Sparkles,
  Trash2,
  Edit2,
  Power,
  ArrowUp,
  ArrowDown,
  UploadCloud,
  Link2,
  CheckCircle2,
  AlertCircle,
  Eye,
  RefreshCw,
  X,
  Layers,
  Sliders,
  Check,
  FileImage,
} from 'lucide-react';
import { bannerService } from '../../services/banner.service';

export function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bannerMessage, setBannerMessage] = useState(null);
  const [statusLoadingMap, setStatusLoadingMap] = useState({});

  // Modals
  const [isMultiUploadOpen, setIsMultiUploadOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete State
  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    banner: null,
  });

  // Preview Modal
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    banner: null,
    carouselMode: false,
    carouselIndex: 0,
  });

  // Multi-upload queue state
  const [uploadQueue, setUploadQueue] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const multiFileInputRef = useRef(null);

  // Common defaults to apply to all in batch
  const [batchDefaults, setBatchDefaults] = useState({
    tag: 'INSTANT SELF-DRIVE FLEET',
    ctaLabel: 'Book Now',
    ctaDestination: 'VehicleListScreen',
    isActive: true,
  });

  // Edit single banner form state
  const [editFormData, setEditFormData] = useState({
    title: '',
    subtitle: '',
    tag: '',
    assetType: 'IMAGE',
    assetUrl: '',
    storagePath: '',
    displayOrder: 0,
    ctaLabel: '',
    ctaDestination: '',
    isActive: true,
    sourceType: 'url',
    newFile: null,
    previewUrl: '',
  });
  const editFileInputRef = useRef(null);

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    try {
      setLoading(true);
      const res = await bannerService.listBanners({ limit: 100 });
      setBanners(res.items || []);
    } catch (err) {
      console.error('Failed to load banners:', err);
      showMessage('error', 'Failed to load banners from server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const showMessage = (type, text) => {
    setBannerMessage({ type, text });
    setTimeout(() => setBannerMessage(null), 6000);
  };

  // Helper to read file as Base64
  const readFileAsBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        const base64 = result.split(',')[1] || result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // ----------------------------------------------------
  // MULTI-IMAGE UPLOAD QUEUE HANDLERS
  // ----------------------------------------------------
  const handleOpenMultiUpload = () => {
    setUploadQueue([]);
    setFormError('');
    setUploadProgress({ current: 0, total: 0 });
    setIsMultiUploadOpen(true);
  };

  const processFiles = (files) => {
    if (!files || files.length === 0) return;

    const newItems = [];
    const maxFiles = 10;
    const currentLength = uploadQueue.length;

    for (let i = 0; i < files.length; i++) {
      if (currentLength + newItems.length >= maxFiles) {
        showMessage('error', `Maximum ${maxFiles} images can be uploaded in a single batch`);
        break;
      }

      const file = files[i];
      const name = file.name.toLowerCase();
      let detectedType = 'IMAGE';
      if (name.endsWith('.gif')) {
        detectedType = 'GIF';
      } else if (name.endsWith('.mp4') || file.type.includes('mp4')) {
        detectedType = 'VIDEO';
      }

      const maxMb = detectedType === 'VIDEO' ? 25 : detectedType === 'GIF' ? 10 : 5;
      if (file.size > maxMb * 1024 * 1024) {
        showMessage('error', `"${file.name}" exceeds ${maxMb}MB limit for ${detectedType}`);
        continue;
      }

      const objectUrl = URL.createObjectURL(file);
      const cleanTitle = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim();

      newItems.push({
        id: `queue_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: objectUrl,
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2),
        assetType: detectedType,
        title: cleanTitle.length <= 40 ? cleanTitle : cleanTitle.slice(0, 40),
        subtitle: 'Premium rides for every journey across your city.',
        tag: batchDefaults.tag,
        ctaLabel: batchDefaults.ctaLabel,
        ctaDestination: batchDefaults.ctaDestination,
        isActive: batchDefaults.isActive,
        displayOrder: banners.length + uploadQueue.length + newItems.length,
        status: 'idle', // 'idle' | 'uploading' | 'success' | 'error'
        errorMessage: null,
      });
    }

    setUploadQueue((prev) => [...prev, ...newItems]);
    setFormError('');
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleQueueItemChange = (id, field, value) => {
    setUploadQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveQueueItem = (id) => {
    setUploadQueue((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      return filtered.map((item, idx) => ({
        ...item,
        displayOrder: banners.length + idx,
      }));
    });
  };

  const handleApplyBatchDefaults = () => {
    setUploadQueue((prev) =>
      prev.map((item) => ({
        ...item,
        tag: batchDefaults.tag,
        ctaLabel: batchDefaults.ctaLabel,
        ctaDestination: batchDefaults.ctaDestination,
        isActive: batchDefaults.isActive,
      }))
    );
    showMessage('success', 'Applied default metadata to all queued images');
  };

  const handleMultiUploadSubmit = async (e) => {
    e.preventDefault();
    if (uploadQueue.length === 0) {
      setFormError('Please select at least one image to upload');
      return;
    }

    setSubmitting(true);
    setFormError('');
    let successCount = 0;
    let failureCount = 0;

    for (let i = 0; i < uploadQueue.length; i++) {
      const item = uploadQueue[i];
      setUploadProgress({ current: i + 1, total: uploadQueue.length });

      // Update item state to uploading
      setUploadQueue((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, status: 'uploading' } : it))
      );

      try {
        const fileBase64 = await readFileAsBase64(item.file);
        const uploadRes = await bannerService.uploadAsset({
          fileBase64,
          filename: item.file.name,
          assetType: item.assetType,
        });

        const payload = {
          title: item.title?.trim() || null,
          subtitle: item.subtitle?.trim() || null,
          tag: item.tag?.trim() || null,
          assetType: item.assetType,
          assetUrl: uploadRes.assetUrl,
          storagePath: uploadRes.storagePath,
          displayOrder: Number(item.displayOrder) || banners.length + successCount,
          ctaLabel: item.ctaLabel?.trim() || null,
          ctaDestination: item.ctaDestination?.trim() || null,
          isActive: Boolean(item.isActive),
        };

        await bannerService.createBanner(payload);
        successCount++;

        setUploadQueue((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, status: 'success' } : it))
        );
      } catch (err) {
        failureCount++;
        const msg = err.response?.data?.message || err.message || 'Upload failed';
        setUploadQueue((prev) =>
          prev.map((it) => (it.id === item.id ? { ...it, status: 'error', errorMessage: msg } : it))
        );
      }
    }

    setSubmitting(false);

    if (failureCount === 0) {
      showMessage('success', `Successfully uploaded and published ${successCount} banner images!`);
      setIsMultiUploadOpen(false);
      await loadBanners();
    } else {
      setFormError(`Uploaded ${successCount} successfully, but ${failureCount} failed. Review errors below.`);
      await loadBanners();
    }
  };

  // ----------------------------------------------------
  // EDIT SINGLE BANNER HANDLERS
  // ----------------------------------------------------
  const handleOpenEdit = (banner) => {
    setEditingBanner(banner);
    setEditFormData({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      tag: banner.tag || '',
      assetType: banner.asset_type || 'IMAGE',
      assetUrl: banner.asset_url || '',
      storagePath: banner.storage_path || '',
      displayOrder: banner.display_order || 0,
      ctaLabel: banner.cta_label || '',
      ctaDestination: banner.cta_destination || '',
      isActive: banner.is_active,
      sourceType: banner.storage_path ? 'upload' : 'url',
      newFile: null,
      previewUrl: banner.asset_url || '',
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleEditFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const name = file.name.toLowerCase();
    let detectedType = 'IMAGE';
    if (name.endsWith('.gif')) {
      detectedType = 'GIF';
    } else if (name.endsWith('.mp4') || file.type.includes('mp4')) {
      detectedType = 'VIDEO';
    }

    const maxMb = detectedType === 'VIDEO' ? 25 : detectedType === 'GIF' ? 10 : 5;
    if (file.size > maxMb * 1024 * 1024) {
      setFormError(`File size exceeds ${maxMb}MB limit for ${detectedType}`);
      return;
    }

    setEditFormData((prev) => ({
      ...prev,
      newFile: file,
      assetType: detectedType,
      previewUrl: URL.createObjectURL(file),
    }));
    setFormError('');
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      let finalAssetUrl = editFormData.assetUrl;
      let finalStoragePath = editFormData.storagePath;

      if (editFormData.newFile) {
        const fileBase64 = await readFileAsBase64(editFormData.newFile);
        const uploadRes = await bannerService.uploadAsset({
          fileBase64,
          filename: editFormData.newFile.name,
          assetType: editFormData.assetType,
        });
        finalAssetUrl = uploadRes.assetUrl;
        finalStoragePath = uploadRes.storagePath;
      }

      const payload = {
        title: editFormData.title?.trim() || null,
        subtitle: editFormData.subtitle?.trim() || null,
        tag: editFormData.tag?.trim() || null,
        assetType: editFormData.assetType,
        assetUrl: finalAssetUrl,
        storagePath: finalStoragePath,
        displayOrder: Number(editFormData.displayOrder) || 0,
        ctaLabel: editFormData.ctaLabel?.trim() || null,
        ctaDestination: editFormData.ctaDestination?.trim() || null,
        isActive: editFormData.isActive,
      };

      await bannerService.updateBanner(editingBanner.id, payload);
      showMessage('success', `Banner "${editFormData.title || 'Banner'}" updated successfully`);
      setIsEditModalOpen(false);
      await loadBanners();
    } catch (err) {
      console.error('Failed to update banner:', err);
      const msg = err.response?.data?.message || err.message || 'Update failed';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // TOGGLE STATUS WITH INDEPENDENT LOADING & DEBOUNCE
  // ----------------------------------------------------
  const handleToggleStatus = async (banner) => {
    if (statusLoadingMap[banner.id]) return; // prevent duplicate clicks

    setStatusLoadingMap((prev) => ({ ...prev, [banner.id]: true }));
    const nextStatus = !banner.is_active;

    // Optimistic UI update
    setBanners((prev) =>
      prev.map((b) => (b.id === banner.id ? { ...b, is_active: nextStatus } : b))
    );

    try {
      await bannerService.updateStatus(banner.id, nextStatus);
      showMessage('success', `Banner ${nextStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (err) {
      console.error('Failed to toggle status:', err);
      // Revert optimistic update
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, is_active: !nextStatus } : b))
      );
      showMessage('error', 'Failed to update banner status');
    } finally {
      setStatusLoadingMap((prev) => ({ ...prev, [banner.id]: false }));
    }
  };

  // ----------------------------------------------------
  // REORDER BANNERS
  // ----------------------------------------------------
  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= banners.length) return;

    const updated = [...banners];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    const orderedIds = updated.map((b) => b.id);
    setBanners(updated);

    try {
      await bannerService.reorderBanners(orderedIds);
      showMessage('success', 'Banner display order updated');
    } catch (err) {
      console.error('Failed to reorder banners:', err);
      showMessage('error', 'Failed to save banner order');
      await loadBanners();
    }
  };

  // ----------------------------------------------------
  // DELETE BANNER
  // ----------------------------------------------------
  const handleDelete = async () => {
    if (!confirmDelete.banner) return;
    try {
      await bannerService.deleteBanner(confirmDelete.banner.id);
      setBanners((prev) => prev.filter((b) => b.id !== confirmDelete.banner.id));
      showMessage('success', 'Banner deleted successfully');
    } catch (err) {
      console.error('Failed to delete banner:', err);
      showMessage('error', 'Failed to delete banner');
    } finally {
      setConfirmDelete({ isOpen: false, banner: null });
    }
  };

  // Summary counts
  const totalCount = banners.length;
  const activeCount = banners.filter((b) => b.is_active).length;
  const inactiveCount = totalCount - activeCount;
  const activeBanners = banners.filter((b) => b.is_active);

  return (
    <div className="space-y-6 pb-12">
      {/* 1. PAGE HEADER */}
      <PageHeader
        title="Home Banner Management"
        description="Manage Customer App home banners, upload multiple images, control visibility, and configure carousel order."
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              onClick={() => {
                setRefreshing(true);
                loadBanners();
              }}
              disabled={loading || refreshing}
              className="gap-2 text-xs font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={handleOpenMultiUpload}
              className="gap-2 text-xs font-bold shadow-md shadow-brand-500/20"
            >
              <Plus className="w-4 h-4" />
              + Add Banner Images
            </Button>
          </div>
        }
      />

      {/* FEEDBACK TOAST / ALERT */}
      {bannerMessage && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-medium transition-all animate-fadeIn ${
            bannerMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {bannerMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            )}
            <span>{bannerMessage.text}</span>
          </div>
          <button
            onClick={() => setBannerMessage(null)}
            className="p-1 hover:opacity-75 transition-opacity"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. DYNAMIC SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Banners */}
        <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Total Banners
            </span>
            <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-300 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-gray-100">
            {totalCount}
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            All configured banner records in database
          </p>
        </div>

        {/* Active Banners */}
        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-950/20 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Active Banners
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
            {activeCount}
          </div>
          <p className="text-[11px] text-emerald-600/70 dark:text-emerald-400/70 mt-1">
            Eligible for customer carousel rotation
          </p>
        </div>

        {/* Inactive Banners */}
        <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Inactive Banners
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Power className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-700 dark:text-gray-300">
            {inactiveCount}
          </div>
          <p className="text-[11px] text-gray-400 mt-1">
            Hidden from customer app carousel
          </p>
        </div>

        {/* Customer App Visible */}
        <div className="p-4 rounded-xl border border-brand-500/30 bg-brand-500/5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-brand-600 uppercase tracking-wider">
              Visible in Customer App
            </span>
            <button
              onClick={() => {
                if (activeBanners.length > 0) {
                  setPreviewModal({
                    isOpen: true,
                    banner: activeBanners[0],
                    carouselMode: true,
                    carouselIndex: 0,
                  });
                }
              }}
              title="Preview Customer App Carousel"
              className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center hover:opacity-90 shadow-sm"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
          <div className="text-2xl font-black text-brand-600">
            {activeCount}
          </div>
          <p className="text-[11px] text-gray-500 mt-1">
            Auto-slides when multiple images are active
          </p>
        </div>
      </div>

      {/* 3. BANNER GALLERY / TABLE */}
      <div className="rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-brand-500" />
              Configured Banners ({banners.length})
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Deterministic display order: banners with lower position numbers appear first in the Customer App carousel
            </p>
          </div>
          {activeCount > 1 && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full font-medium border border-emerald-500/20">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Customer App Carousel Active ({activeCount} slides)
              </span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-500">Loading home banners from database...</p>
          </div>
        ) : banners.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-dark-elevated text-gray-400 flex items-center justify-center mx-auto">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              No home banners configured yet
            </h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Add multiple banner images to control the Customer App home screen hero carousel.
            </p>
            <Button onClick={handleOpenMultiUpload} className="gap-2 mx-auto">
              <Plus className="w-4 h-4" />
              + Add Banner Images
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-border bg-gray-50/75 dark:bg-dark-elevated text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="py-3 px-4 w-14 text-center">Order</th>
                  <th className="py-3 px-4">Preview</th>
                  <th className="py-3 px-4">Banner Content</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Active Status</th>
                  <th className="py-3 px-4">CTA Action</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                {banners.map((banner, index) => {
                  const isImage = banner.asset_type === 'IMAGE';
                  const isGif = banner.asset_type === 'GIF';
                  const isVideo = banner.asset_type === 'VIDEO';
                  const isToggling = Boolean(statusLoadingMap[banner.id]);

                  return (
                    <tr
                      key={banner.id}
                      className="hover:bg-gray-50/50 dark:hover:bg-dark-elevated/40 transition-colors"
                    >
                      {/* 1. Drag / Order Position */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex flex-col items-center gap-0.5">
                          <button
                            onClick={() => handleMoveOrder(index, 'up')}
                            disabled={index === 0}
                            className="p-1 rounded text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-20"
                            title="Move Up in Carousel"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-extrabold text-xs text-gray-800 dark:text-gray-200 px-1.5 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                            #{index + 1}
                          </span>
                          <button
                            onClick={() => handleMoveOrder(index, 'down')}
                            disabled={index === banners.length - 1}
                            className="p-1 rounded text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 disabled:opacity-20"
                            title="Move Down in Carousel"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      {/* 2. Image Preview Thumbnail */}
                      <td className="py-3 px-4">
                        <div
                          onClick={() =>
                            setPreviewModal({
                              isOpen: true,
                              banner,
                              carouselMode: false,
                              carouselIndex: 0,
                            })
                          }
                          className="relative w-24 h-14 rounded-lg overflow-hidden bg-gray-900 border border-gray-200 dark:border-dark-border cursor-pointer group shadow-sm"
                          title="Click to preview"
                        >
                          {isVideo ? (
                            <div className="w-full h-full flex flex-col items-center justify-center text-white/80 bg-slate-900">
                              <Film className="w-5 h-5 mb-0.5 text-sky-400" />
                              <span className="text-[9px] font-bold">MP4</span>
                            </div>
                          ) : (
                            <img
                              src={banner.asset_url}
                              alt={banner.title || 'Banner'}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              onError={(e) => {
                                e.currentTarget.src =
                                  'https://via.placeholder.com/200x100?text=Preview';
                              }}
                            />
                          )}
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                            <Eye className="w-4 h-4 drop-shadow" />
                          </div>
                        </div>
                      </td>

                      {/* 3. Title & Subtitle */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="font-bold text-gray-900 dark:text-gray-100 truncate">
                          {banner.title || <span className="text-gray-400 italic">No Title</span>}
                        </div>
                        {banner.subtitle && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                            {banner.subtitle}
                          </div>
                        )}
                        {banner.tag && (
                          <div className="mt-1">
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                              {banner.tag}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* 4. Asset Format Type */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                            isGif
                              ? 'bg-purple-500/10 text-purple-600 border border-purple-500/20'
                              : isVideo
                              ? 'bg-sky-500/10 text-sky-600 border border-sky-500/20'
                              : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                          }`}
                        >
                          {isGif && <Sparkles className="w-3 h-3" />}
                          {isVideo && <Film className="w-3 h-3" />}
                          {isImage && <ImageIcon className="w-3 h-3" />}
                          {banner.asset_type || 'IMAGE'}
                        </span>
                      </td>

                      {/* 5. Active / Inactive Status Independent Toggle */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleStatus(banner)}
                          disabled={isToggling}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                            banner.is_active
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 shadow-sm'
                              : 'bg-gray-100 dark:bg-dark-elevated border-gray-300 dark:border-dark-border text-gray-400 hover:text-gray-600'
                          }`}
                          title={
                            banner.is_active
                              ? 'Active: visible in customer carousel. Click to deactivate.'
                              : 'Inactive: hidden from customer carousel. Click to activate.'
                          }
                        >
                          {isToggling ? (
                            <div className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                          ) : (
                            <Power className="w-3.5 h-3.5" />
                          )}
                          <span>{banner.is_active ? 'Active' : 'Inactive'}</span>
                        </button>
                      </td>

                      {/* 6. CTA / Action */}
                      <td className="py-3 px-4 text-xs text-gray-600 dark:text-gray-300">
                        {banner.cta_label ? (
                          <div>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">
                              {banner.cta_label}
                            </span>
                            {banner.cta_destination && (
                              <div className="text-[11px] text-gray-400">
                                → {banner.cta_destination}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">None</span>
                        )}
                      </td>

                      {/* 7. Last Updated Timestamp */}
                      <td className="py-3 px-4 text-xs text-gray-500 whitespace-nowrap">
                        {formatDate(banner.updated_at || banner.created_at)}
                      </td>

                      {/* 8. Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() =>
                              setPreviewModal({
                                isOpen: true,
                                banner,
                                carouselMode: false,
                                carouselIndex: 0,
                              })
                            }
                            className="p-1.5 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                            title="Preview Customer Layout"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(banner)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                            title="Edit Banner"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setConfirmDelete({ isOpen: true, banner })}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title="Delete Banner"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. MULTI-IMAGE UPLOAD MODAL */}
      <Modal
        isOpen={isMultiUploadOpen}
        onClose={() => !submitting && setIsMultiUploadOpen(false)}
        title="Add Banner Images"
        size="xl"
      >
        <form onSubmit={handleMultiUploadSubmit} className="space-y-5">
          {formError && (
            <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Drag & Drop Multi-file Selection Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            onClick={() => multiFileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-brand-500 bg-brand-50/20'
                : 'border-gray-300 dark:border-dark-border hover:border-brand-500 bg-gray-50/50 dark:bg-dark-elevated/20'
            }`}
          >
            <input
              ref={multiFileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4"
              onChange={(e) => {
                if (e.target.files) {
                  processFiles(Array.from(e.target.files));
                }
              }}
              className="hidden"
            />
            <UploadCloud className="w-10 h-10 text-brand-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Click to select or drag and drop multiple banner images
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Select one or multiple images at once (JPEG, PNG, WebP ≤5MB, GIF ≤10MB, MP4 ≤25MB)
            </p>
            <p className="text-[11px] text-brand-600 font-semibold mt-2">
              + Hold Ctrl or Shift in the file dialog to select multiple images together
            </p>
          </div>

          {/* Batch Default Metadata Settings */}
          {uploadQueue.length > 1 && (
            <div className="p-3.5 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-elevated/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-brand-500" />
                  Quick Batch Defaults (apply to all queued images)
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleApplyBatchDefaults}
                  className="text-[11px] h-7"
                >
                  Apply to All
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                    Tag Label
                  </label>
                  <Input
                    value={batchDefaults.tag}
                    onChange={(e) => setBatchDefaults((d) => ({ ...d, tag: e.target.value }))}
                    placeholder="e.g. INSTANT SELF-DRIVE FLEET"
                    className="text-xs h-8"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                    CTA Button Label
                  </label>
                  <Input
                    value={batchDefaults.ctaLabel}
                    onChange={(e) => setBatchDefaults((d) => ({ ...d, ctaLabel: e.target.value }))}
                    placeholder="e.g. Book Now"
                    className="text-xs h-8"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-500 mb-1">
                    CTA Destination
                  </label>
                  <Input
                    value={batchDefaults.ctaDestination}
                    onChange={(e) =>
                      setBatchDefaults((d) => ({ ...d, ctaDestination: e.target.value }))
                    }
                    placeholder="e.g. VehicleListScreen or CAR"
                    className="text-xs h-8"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Upload Queue List */}
          {uploadQueue.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-gray-700 dark:text-gray-300">
                <span>Selected Images ({uploadQueue.length})</span>
                <button
                  type="button"
                  onClick={() => setUploadQueue([])}
                  className="text-rose-500 hover:text-rose-600 text-xs font-semibold"
                >
                  Clear All
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
                {uploadQueue.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card shadow-sm space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-16 h-10 rounded-lg overflow-hidden bg-gray-900 border border-gray-200 dark:border-dark-border shrink-0">
                          {item.assetType === 'VIDEO' ? (
                            <div className="w-full h-full flex items-center justify-center text-white bg-slate-900 text-[10px] font-bold">
                              MP4
                            </div>
                          ) : (
                            <img
                              src={item.previewUrl}
                              alt="preview"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate max-w-[200px] sm:max-w-xs">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-gray-400">
                            {item.size} MB • {item.assetType} • Order #{item.displayOrder}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.status === 'uploading' && (
                          <div className="w-4 h-4 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
                        )}
                        {item.status === 'success' && (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            Uploaded
                          </span>
                        )}
                        {item.status === 'error' && (
                          <span className="text-[10px] font-bold text-rose-600 bg-rose-500/10 px-2 py-0.5 rounded-full">
                            Error
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveQueueItem(item.id)}
                          disabled={submitting}
                          className="p-1 text-gray-400 hover:text-rose-500 rounded"
                          title="Remove from queue"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Metadata fields for each queued image */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-gray-100 dark:border-dark-border">
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                          Headline / Title
                        </label>
                        <Input
                          value={item.title}
                          onChange={(e) => handleQueueItemChange(item.id, 'title', e.target.value)}
                          placeholder="e.g. Your City. Your Ride."
                          className="text-xs h-7"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-500 mb-0.5">
                          Subtitle
                        </label>
                        <Input
                          value={item.subtitle}
                          onChange={(e) =>
                            handleQueueItemChange(item.id, 'subtitle', e.target.value)
                          }
                          placeholder="e.g. Premium rides for every journey."
                          className="text-xs h-7"
                        />
                      </div>
                    </div>

                    {item.errorMessage && (
                      <p className="text-[10px] text-rose-500 font-semibold">
                        {item.errorMessage}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-dark-border">
            <div className="text-xs text-gray-500 font-medium">
              {submitting && uploadProgress.total > 0 && (
                <span>
                  Uploading {uploadProgress.current} of {uploadProgress.total}...
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsMultiUploadOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || uploadQueue.length === 0}>
                {submitting
                  ? 'Uploading Banners...'
                  : `Publish ${uploadQueue.length} ${uploadQueue.length === 1 ? 'Banner' : 'Banners'}`}
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* 5. EDIT SINGLE BANNER MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => !submitting && setIsEditModalOpen(false)}
        title="Edit Home Banner"
        size="lg"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Replace Image Option */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Replace Image / Asset (Optional)
            </label>
            <div
              onClick={() => editFileInputRef.current?.click()}
              className="border border-dashed border-gray-300 dark:border-dark-border hover:border-brand-500 rounded-xl p-4 text-center cursor-pointer bg-gray-50/50 dark:bg-dark-elevated/20"
            >
              <input
                ref={editFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4"
                onChange={handleEditFileChange}
                className="hidden"
              />
              <UploadCloud className="w-6 h-6 text-brand-500 mx-auto mb-1" />
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                {editFormData.newFile ? editFormData.newFile.name : 'Click to select replacement image'}
              </p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Leave untouched to keep the current asset
              </p>
            </div>
          </div>

          {/* Live Preview */}
          {editFormData.previewUrl && (
            <div className="relative w-full h-36 rounded-xl overflow-hidden bg-black/90 border border-gray-200 dark:border-dark-border flex items-center justify-center">
              {editFormData.assetType === 'VIDEO' ? (
                <video
                  src={editFormData.previewUrl}
                  controls
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={editFormData.previewUrl}
                  alt="preview"
                  className="w-full h-full object-cover"
                />
              )}
              {editFormData.tag && (
                <div className="absolute top-2.5 left-2.5 bg-emerald-900/80 border border-emerald-500/40 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {editFormData.tag}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Headline / Title
              </label>
              <Input
                value={editFormData.title}
                onChange={(e) => setEditFormData((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Your City. Your Ride."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Tag Label
              </label>
              <Input
                value={editFormData.tag}
                onChange={(e) => setEditFormData((f) => ({ ...f, tag: e.target.value }))}
                placeholder="e.g. INSTANT SELF-DRIVE FLEET"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Subtitle Description
            </label>
            <Input
              value={editFormData.subtitle}
              onChange={(e) => setEditFormData((f) => ({ ...f, subtitle: e.target.value }))}
              placeholder="e.g. Premium rides for every journey across your city."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                CTA Button Label
              </label>
              <Input
                value={editFormData.ctaLabel}
                onChange={(e) => setEditFormData((f) => ({ ...f, ctaLabel: e.target.value }))}
                placeholder="e.g. Book Now"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                CTA Destination
              </label>
              <Input
                value={editFormData.ctaDestination}
                onChange={(e) =>
                  setEditFormData((f) => ({ ...f, ctaDestination: e.target.value }))
                }
                placeholder="e.g. VehicleListScreen"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Display Order
              </label>
              <Input
                type="number"
                min="0"
                value={editFormData.displayOrder}
                onChange={(e) =>
                  setEditFormData((f) => ({ ...f, displayOrder: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Active Switch */}
          <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-elevated">
            <div>
              <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                Active Status
              </span>
              <p className="text-[11px] text-gray-500">
                Active banners appear immediately in Customer home carousel
              </p>
            </div>
            <input
              type="checkbox"
              checked={editFormData.isActive}
              onChange={(e) => setEditFormData((f) => ({ ...f, isActive: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200 dark:border-dark-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 6. CUSTOMER APP PREVIEW SIMULATION MODAL */}
      {previewModal.isOpen && (
        <Modal
          isOpen={previewModal.isOpen}
          onClose={() =>
            setPreviewModal({
              isOpen: false,
              banner: null,
              carouselMode: false,
              carouselIndex: 0,
            })
          }
          title={
            previewModal.carouselMode
              ? `Customer App Carousel Simulation (${activeBanners.length} active banners)`
              : `Customer App Preview: ${previewModal.banner?.title || 'Banner'}`
          }
          size="lg"
        >
          {(() => {
            const activeSlides = previewModal.carouselMode ? activeBanners : [previewModal.banner].filter(Boolean);
            const currentSlide =
              activeSlides[previewModal.carouselIndex] || activeSlides[0] || previewModal.banner;

            if (!currentSlide) return null;

            return (
              <div className="space-y-4">
                <p className="text-xs text-gray-500">
                  Accurate preview of how this banner renders on the Customer mobile screen directly below the search bar.
                </p>

                {/* Simulated Customer App Banner Container */}
                <div className="mx-auto max-w-sm rounded-2xl overflow-hidden shadow-xl border border-gray-800 bg-black relative aspect-[2.3/1]">
                  {/* Background Visual Image */}
                  <img
                    src={currentSlide.asset_url}
                    alt={currentSlide.title || 'Hero Banner'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://via.placeholder.com/600x260?text=Customer+Banner';
                    }}
                  />

                  {/* Gradient Scrim for contrast */}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent pointer-events-none" />

                  {/* Banner Content Overlay */}
                  <div className="absolute inset-0 p-4 flex flex-col justify-between z-10">
                    {/* Tag Badge */}
                    <div>
                      {currentSlide.tag && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[9px] font-extrabold uppercase tracking-wider backdrop-blur-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          {currentSlide.tag}
                        </div>
                      )}
                    </div>

                    {/* Headline and Subtitle */}
                    <div>
                      <h4 className="text-white font-extrabold text-sm sm:text-base leading-tight drop-shadow-md">
                        {currentSlide.title || 'Your City. Your Ride.'}
                      </h4>
                      {currentSlide.subtitle && (
                        <p className="text-gray-200 text-[11px] drop-shadow truncate mt-0.5 max-w-[260px]">
                          {currentSlide.subtitle}
                        </p>
                      )}
                      {currentSlide.cta_label && (
                        <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-500 text-white font-bold text-[10px] shadow-sm">
                          <span>{currentSlide.cta_label}</span>
                          <span>→</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Carousel Dots Indicator */}
                  {activeSlides.length > 1 && (
                    <div className="absolute bottom-2 right-3 flex items-center gap-1.5 z-20">
                      {activeSlides.map((_, dotIdx) => (
                        <button
                          key={dotIdx}
                          onClick={() =>
                            setPreviewModal((prev) => ({
                              ...prev,
                              carouselIndex: dotIdx,
                            }))
                          }
                          className={`h-1.5 rounded-full transition-all ${
                            dotIdx === previewModal.carouselIndex
                              ? 'w-4 bg-brand-500'
                              : 'w-1.5 bg-white/60'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Navigation controls if multiple slides */}
                {activeSlides.length > 1 && (
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal((prev) => ({
                          ...prev,
                          carouselIndex:
                            (prev.carouselIndex - 1 + activeSlides.length) % activeSlides.length,
                        }))
                      }
                      className="px-2.5 py-1 rounded bg-gray-100 dark:bg-dark-elevated hover:bg-gray-200 font-semibold"
                    >
                      ← Previous Slide
                    </button>
                    <span>
                      Slide {previewModal.carouselIndex + 1} of {activeSlides.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal((prev) => ({
                          ...prev,
                          carouselIndex: (prev.carouselIndex + 1) % activeSlides.length,
                        }))
                      }
                      className="px-2.5 py-1 rounded bg-gray-100 dark:bg-dark-elevated hover:bg-gray-200 font-semibold"
                    >
                      Next Slide →
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </Modal>
      )}

      {/* 7. CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, banner: null })}
        onConfirm={handleDelete}
        title="Delete Home Banner"
        message={`Are you sure you want to permanently delete "${
          confirmDelete.banner?.title || 'this banner'
        }"? If the underlying image is not shared by other banners, it will be safely cleaned up from storage.`}
        confirmLabel="Delete Banner"
        variant="danger"
      />
    </div>
  );
}

export default BannersPage;
