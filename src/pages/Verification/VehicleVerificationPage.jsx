import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';
import { Eye, FileCheck2, ShieldCheck, ShieldX, Car, FileText, CheckCircle2, Image as ImageIcon, ExternalLink, ZoomIn } from 'lucide-react';
import { verificationService } from '../../services/verification.service';
import { supabase } from '../../app/config/supabase';

export function VehicleVerificationPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState(null);
  const [signedUrls, setSignedUrls] = useState({});
  const [previewModalImg, setPreviewModalImg] = useState(null);
  const [statusFilter, setStatusFilter] = useState('unverified');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Debounce search query input (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    type: null,
    item: null,
    image: null,
    doc: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmError, setConfirmError] = useState('');

  const openConfirmDialog = ({ type, item = activeItem, image = null, doc = null }) => {
    setConfirmError('');
    setConfirmDialog({
      isOpen: true,
      type,
      item,
      image,
      doc,
    });
  };

  const closeConfirmDialog = () => {
    if (isSubmitting) return;
    setConfirmError('');
    setConfirmDialog({
      isOpen: false,
      type: null,
      item: null,
      image: null,
      doc: null,
    });
  };

  const fetchVehicles = (filter = statusFilter, search = debouncedSearch, currentPage = page, pageLimit = limit) => {
    let isMounted = true;
    setLoading(true);

    const params = {
      page: currentPage,
      limit: pageLimit,
    };
    if (search && search.trim()) {
      params.search = search.trim();
    }
    if (filter === 'all') {
      params.unverifiedOnly = false;
      params.verificationStatus = 'ALL';
    } else if (filter === 'unverified') {
      params.unverifiedOnly = true;
    } else {
      params.unverifiedOnly = false;
      params.verificationStatus = filter.toUpperCase();
    }

    verificationService.getVehicleVerifications(params)
      .then((data) => {
        if (!isMounted) return;
        const list = Array.isArray(data) ? data : [];
        let filtered = list;
        if (filter === 'unverified') {
          filtered = list.filter(v => v.verificationStatus !== 'verified' || v.documentCounts?.pending > 0);
        } else if (filter !== 'all') {
          filtered = list.filter(v => v.verificationStatus.toLowerCase() === filter.toLowerCase());
        }
        setItems(filtered);
        setTotalCount(data.total || filtered.length);
      })
      .catch((err) => {
        console.error('Failed to load vehicle verifications:', err);
        if (isMounted) {
          setItems([]);
          setTotalCount(0);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  };

  useEffect(() => {
    const cancel = fetchVehicles(statusFilter, debouncedSearch, page, limit);
    return () => {
      if (typeof cancel === 'function') cancel();
    };
  }, [statusFilter, debouncedSearch, page, limit]);

  const handleInspect = async (row) => {
    setActiveItem(row);
    try {
      const detail = await verificationService.getVehicleVerificationById(row.vehicleId || row.id);
      if (detail) {
        setActiveItem((prev) => ({ ...prev, ...detail }));
      }
    } catch (e) {
      console.error('Failed to load full vehicle details:', e);
    }
  };

  useEffect(() => {
    if (!activeItem) return;

    let isMounted = true;
    const fetchSignedUrls = async () => {
      const keysToFetch = [];

      (activeItem.images || []).forEach((img) => {
        const url = img.imageUrl || img.image_url || img.url;
        const key = img.storageKey || img.storage_key;
        const id = img.id;
        if ((!url || (!url.startsWith('http://') && !url.startsWith('https://'))) && key) {
          keysToFetch.push({ id, key, bucket: (key.includes('/documents/') || key.includes('/kyc/')) ? 'gongo-partner-documents' : 'gongo-uploads' });
        }
      });

      (activeItem.documents || []).forEach((doc) => {
        const url = doc.downloadUrl || doc.fileUrl;
        const key = doc.storageKey || doc.storage_key;
        const id = doc.id;
        if ((!url || (!url.startsWith('http://') && !url.startsWith('https://'))) && key) {
          keysToFetch.push({ id, key, bucket: 'gongo-partner-documents' });
        }
      });

      if (keysToFetch.length === 0) return;

      const results = {};
      await Promise.all(
        keysToFetch.map(async (item) => {
          try {
            const { data, error } = await supabase.storage.from(item.bucket).createSignedUrl(item.key, 3600);
            if (!error && data?.signedUrl) {
              if (item.id) results[item.id] = data.signedUrl;
              results[item.key] = data.signedUrl;
            }
          } catch (err) {
            console.error('Error generating signed URL:', err);
          }
        })
      );

      if (isMounted && Object.keys(results).length > 0) {
        setSignedUrls((prev) => ({ ...prev, ...results }));
      }
    };

    fetchSignedUrls();

    return () => {
      isMounted = false;
    };
  }, [activeItem]);

  const resolveImageUrl = (img) => {
    if (!img) return null;
    const directUrl = img.imageUrl || img.image_url || img.url;
    if (directUrl && (directUrl.startsWith('http://') || directUrl.startsWith('https://'))) {
      return directUrl;
    }
    const key = img.storageKey || img.storage_key;
    if (key && signedUrls[key]) return signedUrls[key];
    if (img.id && signedUrls[img.id]) return signedUrls[img.id];
    if (key) {
      const bucket = (key.includes('/documents/') || key.includes('/kyc/')) ? 'gongo-partner-documents' : 'gongo-uploads';
      const { data } = supabase.storage.from(bucket).getPublicUrl(key);
      return data?.publicUrl || null;
    }
    return directUrl || null;
  };

  const resolveDocUrl = (doc) => {
    if (!doc) return null;
    const directUrl = doc.downloadUrl || doc.fileUrl;
    if (directUrl && (directUrl.startsWith('http://') || directUrl.startsWith('https://'))) {
      return directUrl;
    }
    const key = doc.storageKey || doc.storage_key;
    if (key && signedUrls[key]) return signedUrls[key];
    if (doc.id && signedUrls[doc.id]) return signedUrls[doc.id];
    // Private verification documents must never be resolved via permanent public URLs
    return null;
  };

  const handleConfirmDecision = async (reason) => {
    const { type, item, image, doc } = confirmDialog;
    setIsSubmitting(true);
    setConfirmError('');

    try {
      if (type === 'approve_image' && image) {
        await verificationService.approveVehicleImage(image.id, reason);
        setActiveItem((prev) => ({
          ...prev,
          images: (prev.images || []).map((img) =>
            img.id === image.id
              ? {
                  ...img,
                  verification_status: 'VERIFIED',
                  verificationStatus: 'VERIFIED',
                  status: 'VERIFIED',
                  rejection_reason: null,
                  rejectionReason: null,
                }
              : img
          ),
        }));
        closeConfirmDialog();
        return;
      }

      if (type === 'reject_image' && image) {
        await verificationService.rejectVehicleImage(image.id, reason);
        setActiveItem((prev) => ({
          ...prev,
          images: (prev.images || []).map((img) =>
            img.id === image.id
              ? {
                  ...img,
                  verification_status: 'REJECTED',
                  verificationStatus: 'REJECTED',
                  status: 'REJECTED',
                  rejection_reason: reason,
                  rejectionReason: reason,
                }
              : img
          ),
          verificationStatus: 'rejected',
          status: 'rejected',
        }));
        setItems((prev) =>
          prev.map((i) =>
            i.id === (activeItem?.id || item?.id) ? { ...i, status: 'rejected', verificationStatus: 'rejected' } : i
          )
        );
        closeConfirmDialog();
        return;
      }

      if (type === 'approve_doc' && doc) {
        await verificationService.updateDocumentStatus(doc.id, {
          verificationStatus: 'VERIFIED',
          rejectionReason: null,
        });
        setActiveItem((prev) => ({
          ...prev,
          documents: (prev.documents || []).map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  verification_status: 'VERIFIED',
                  verificationStatus: 'VERIFIED',
                  status: 'VERIFIED',
                  rejection_reason: null,
                  rejectionReason: null,
                }
              : d
          ),
        }));
        closeConfirmDialog();
        return;
      }

      if (type === 'reject_doc' && doc) {
        await verificationService.updateDocumentStatus(doc.id, {
          verificationStatus: 'REJECTED',
          rejectionReason: reason,
        });
        setActiveItem((prev) => ({
          ...prev,
          documents: (prev.documents || []).map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  verification_status: 'REJECTED',
                  verificationStatus: 'REJECTED',
                  status: 'REJECTED',
                  rejection_reason: reason,
                  rejectionReason: reason,
                }
              : d
          ),
        }));
        closeConfirmDialog();
        return;
      }

      if (!item) return;

      const newStatus = type === 'approve' ? 'VERIFIED' : 'REJECTED';
      await verificationService.updateVehicleVerificationStatus(item.vehicleId || item.id, {
        verificationStatus: newStatus,
        reason,
      });

      if (type === 'approve') {
        if (statusFilter === 'unverified' || statusFilter === 'pending' || statusFilter === 'under_review') {
          setItems((prev) => prev.filter((i) => i.id !== item.id));
        } else {
          setItems((prev) =>
            prev.map((i) =>
              i.id === item.id ? { ...i, status: 'verified', verificationStatus: 'verified' } : i
            )
          );
        }
      } else {
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id ? { ...i, status: 'rejected', verificationStatus: 'rejected' } : i
          )
        );
      }

      closeConfirmDialog();
      setActiveItem(null);
    } catch (err) {
      console.error('Error during verification decision:', err);
      setConfirmError(
        err?.response?.data?.error?.message ||
        err?.response?.data?.message ||
        err?.message ||
        'Action failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Vehicle & Category',
      accessor: 'modelName',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{row.modelName}</p>
          <p className="text-xs text-brand-500 font-medium">{row.category} • {row.manufactureYear}</p>
          <span className="font-mono text-[10px] text-gray-400">{row.vehicleId}</span>
        </div>
      ),
    },
    {
      header: 'Registration & Chassis',
      accessor: 'registrationNumber',
      cell: ({ row }) => (
        <div className="text-xs">
          <span className="font-mono font-bold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-dark-elevated px-2 py-0.5 rounded border border-gray-300 dark:border-dark-border">
            {row.registrationNumber}
          </span>
          <p className="font-mono text-[10px] text-gray-400 mt-1">Chassis: {row.chassisNumber}</p>
        </div>
      ),
    },
    {
      header: 'Partner & Shop',
      accessor: 'partnerName',
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-semibold text-gray-900 dark:text-gray-100">
            {row.partnerName || (row.partner && (row.partner.ownerName || row.partner.name || row.partner.businessName)) || 'Fleet Partner'}
          </p>
          <p className="text-gray-500 text-[11px] mt-0.5">
            <span className="text-gray-400">Shop:</span> {row.shopName || (row.shop && row.shop.name) || 'Main Station'}
          </p>
        </div>
      ),
    },
    {
      header: 'Documents Uploaded',
      key: 'docs',
      cell: ({ row }) => (
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-700 dark:text-gray-300">
          {row.documents.length} verified docs
        </span>
      ),
    },
    {
      header: 'Submission Date',
      accessor: 'submittedAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy, hh:mm a'),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Action',
      key: 'action',
      align: 'right',
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleInspect(row)}
          icon={Eye}
          className="text-xs"
        >
          Inspect Docs
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Vehicle Verification Queue"
        description="Verify vehicle RC, insurance coverage, and emission certificates before activating vehicles for public rental booking."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="unverified">Unverified Only (Pending Review)</option>
              <option value="pending">Pending Only</option>
              <option value="under_review">Under Review</option>
              <option value="rejected">Rejected</option>
              <option value="all">All Vehicles</option>
            </select>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={items}
        total={totalCount}
        page={page}
        limit={limit}
        onPageChange={(p) => setPage(p)}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
        searchValue={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
        loading={loading}
        searchPlaceholder="Search by vehicle model, registration, partner, shop..."
      />

      {/* Vehicle Document & Photos Inspection Modal */}
      {activeItem && (
        <Modal
          isOpen={!!activeItem}
          onClose={() => setActiveItem(null)}
          title={`Inspection: ${activeItem.modelName} (${activeItem.registrationNumber})`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-6">
            {/* Vehicle Core Data */}
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
                <Car className="w-4 h-4 text-brand-500" />
                Physical Vehicle Specifications
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-gray-500">Model Name:</span>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{activeItem.modelName}</p>
                </div>
                <div>
                  <span className="text-gray-500">Registration Number:</span>
                  <p className="font-mono font-bold text-gray-900 dark:text-gray-100">{activeItem.registrationNumber}</p>
                </div>
                <div>
                  <span className="text-gray-500">Chassis Number:</span>
                  <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">{activeItem.chassisNumber}</p>
                </div>
                <div>
                  <span className="text-gray-500">Engine / Motor Number:</span>
                  <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">{activeItem.engineNumber}</p>
                </div>
                <div>
                  <span className="text-gray-500">Color:</span>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{activeItem.color}</p>
                </div>
                <div>
                  <span className="text-gray-500">Manufacture Year:</span>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{activeItem.manufactureYear}</p>
                </div>
              </div>
            </div>

            {/* Vehicle Photos Section (Step 11) */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-brand-500" />
                Vehicle Photos ({activeItem.images?.length || 0})
              </h4>
              {(!activeItem.images || activeItem.images.length === 0) ? (
                <div className="p-4 rounded-lg border border-dashed border-gray-300 dark:border-dark-border text-center">
                  <p className="text-xs text-gray-400 italic">No photos uploaded for this vehicle.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeItem.images.map((img, idx) => {
                    const status = (img.verification_status || img.verificationStatus || 'PENDING').toUpperCase();
                    const isRejected = status === 'REJECTED';
                    const isVerified = status === 'VERIFIED' || status === 'APPROVED';
                    const photoSrc = resolveImageUrl(img);

                    return (
                      <div
                        key={img.id || idx}
                        className={`p-3 rounded-xl border flex flex-col justify-between transition-all shadow-sm ${
                          isRejected
                            ? 'border-red-300 dark:border-red-900/50 bg-red-50/20 dark:bg-red-950/20'
                            : isVerified
                            ? 'border-emerald-300 dark:border-emerald-900/50 bg-emerald-50/20 dark:bg-emerald-950/20'
                            : 'border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card'
                        }`}
                      >
                        <div>
                          {/* Photo Header */}
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="text-xs font-bold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
                              Photo #{idx + 1}
                              {(img.is_cover || img.isCover) && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800">
                                  Cover
                                </span>
                              )}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                isVerified
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                  : isRejected
                                  ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400'
                                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {status}
                            </span>
                          </div>

                          {/* Photo Image Card */}
                          <div className="relative group w-full h-44 rounded-lg overflow-hidden bg-gray-100 dark:bg-dark-elevated border border-gray-200/80 dark:border-dark-border mb-2.5 flex items-center justify-center">
                            {photoSrc ? (
                              <>
                                <img
                                  src={photoSrc}
                                  alt={`Vehicle photo #${idx + 1}`}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                                  onClick={() => setPreviewModalImg(photoSrc)}
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const fallback = e.currentTarget.parentElement?.querySelector('.photo-fallback');
                                    if (fallback) fallback.classList.remove('hidden');
                                  }}
                                />
                                <div className="photo-fallback hidden w-full h-full flex flex-col items-center justify-center text-gray-400 p-3 text-center">
                                  <ImageIcon className="w-7 h-7 mb-1 opacity-50" />
                                  <span className="text-[10px]">Image preview failed to load</span>
                                </div>
                                {/* Hover overlay for zoom / full size */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 pointer-events-none group-hover:pointer-events-auto">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewModalImg(photoSrc)}
                                    className="px-2.5 py-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-white text-[11px] font-medium flex items-center gap-1 shadow-md transition-transform active:scale-95"
                                  >
                                    <ZoomIn className="w-3.5 h-3.5" />
                                    Preview
                                  </button>
                                  <a
                                    href={photoSrc}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-white text-[11px] font-medium flex items-center gap-1 shadow-md transition-transform active:scale-95"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    Original
                                  </a>
                                </div>
                              </>
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-3 text-center">
                                <ImageIcon className="w-8 h-8 mb-1.5 animate-pulse text-brand-500/50" />
                                <span className="text-[11px]">Loading photo preview...</span>
                              </div>
                            )}
                          </div>

                          {/* Storage & Metadata */}
                          <p className="font-mono text-[10px] text-gray-400 dark:text-gray-500 truncate mb-1" title={img.storage_key || img.storageKey}>
                            Key: {img.storage_key || img.storageKey || '—'}
                          </p>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-2">
                            Version: {img.version || 1}
                          </p>
                          {isRejected && (img.rejection_reason || img.rejectionReason) && (
                            <div className="p-2 rounded bg-red-100/60 dark:bg-red-950/40 text-[11px] text-red-700 dark:text-red-300 mb-2">
                              <strong>Reason:</strong> {img.rejection_reason || img.rejectionReason}
                            </div>
                          )}
                        </div>

                        {/* Photo Action Buttons */}
                        <div className="flex items-center gap-2 pt-2.5 border-t border-gray-100 dark:border-dark-border mt-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-[11px] py-1 flex-1"
                            onClick={() =>
                              openConfirmDialog({
                                type: 'reject_image',
                                item: activeItem,
                                image: img,
                              })
                            }
                          >
                            Reject Photo
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            className="text-[11px] py-1 flex-1"
                            onClick={() =>
                              openConfirmDialog({
                                type: 'approve_image',
                                item: activeItem,
                                image: img,
                              })
                            }
                          >
                            Approve Photo
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Document Checklist & S3 Signed Links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-brand-500" />
                Mandatory Regulatory Documents (S3 Pre-Signed View)
              </h4>
              {(!activeItem.documents || activeItem.documents.length === 0) ? (
                <div className="p-4 rounded-lg border border-dashed border-gray-300 dark:border-dark-border text-center">
                  <p className="text-xs text-gray-400 italic">No regulatory documents uploaded for this vehicle.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeItem.documents.map((doc, idx) => {
                    const docUrl = resolveDocUrl(doc);
                    const docStatus = (doc.verification_status || doc.verificationStatus || doc.status || 'PENDING').toUpperCase();
                    const isDocVerified = docStatus === 'VERIFIED' || docStatus === 'APPROVED';
                    const isDocRejected = docStatus === 'REJECTED';

                    return (
                      <div
                        key={doc.id || idx}
                        className={`p-3.5 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 transition-all ${
                          isDocVerified
                            ? 'border-emerald-300 dark:border-emerald-900/50 bg-emerald-50/20 dark:bg-emerald-950/20'
                            : isDocRejected
                            ? 'border-red-300 dark:border-red-900/50 bg-red-50/20 dark:bg-red-950/20'
                            : 'border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card'
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                              {doc.documentType || doc.type || doc.documentName || 'Vehicle Document'}
                            </p>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                isDocVerified
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                  : isDocRejected
                                  ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400'
                                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {docStatus}
                            </span>
                            {doc.isRequired && (
                              <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-500">
                                Required
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-mono text-gray-500">
                            Doc No: {doc.documentNumber || doc.number || '—'}
                          </p>
                          <p className="text-[10px] text-gray-400">
                            Valid until: {(doc.validTill || doc.expiresAt) ? formatDate(doc.validTill || doc.expiresAt, 'dd MMM yyyy') : 'No expiry date recorded'}
                          </p>
                          {isDocRejected && (doc.rejection_reason || doc.rejectionReason) && (
                            <p className="mt-1 text-[11px] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded">
                              <strong>Reason:</strong> {doc.rejection_reason || doc.rejectionReason}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {docUrl ? (
                            <a
                              href={docUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-brand-500 hover:text-brand-600 font-semibold flex items-center gap-1.5 py-1 px-2.5 rounded-lg border border-brand-200 dark:border-brand-800/40 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Inspect Doc</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-gray-400 flex items-center gap-1 italic py-1 px-2">
                              <FileText className="w-3.5 h-3.5" />
                              No file attached
                            </span>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            className="text-[11px] py-1 px-2.5"
                            onClick={() =>
                              openConfirmDialog({
                                type: 'reject_doc',
                                item: activeItem,
                                doc: doc,
                              })
                            }
                          >
                            Reject Doc
                          </Button>
                          <Button
                            size="sm"
                            variant="primary"
                            className="text-[11px] py-1 px-2.5"
                            onClick={() =>
                              openConfirmDialog({
                                type: 'approve_doc',
                                item: activeItem,
                                doc: doc,
                              })
                            }
                          >
                            Approve Doc
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Decision Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-dark-border">
              <Button
                variant="danger"
                icon={ShieldX}
                onClick={() =>
                  openConfirmDialog({
                    type: 'reject',
                    item: activeItem,
                  })
                }
              >
                Reject Vehicle Listing
              </Button>
              <Button
                variant="primary"
                icon={CheckCircle2}
                onClick={() =>
                  openConfirmDialog({
                    type: 'approve',
                    item: activeItem,
                  })
                }
              >
                Approve & Go Live
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Photo Lightbox Modal */}
      {previewModalImg && (
        <Modal
          isOpen={!!previewModalImg}
          onClose={() => setPreviewModalImg(null)}
          title="Vehicle Photo Preview"
          maxWidth="max-w-4xl"
        >
          <div className="flex flex-col items-center justify-center p-2">
            <div className="relative max-h-[70vh] flex items-center justify-center overflow-hidden rounded-lg bg-black/5 dark:bg-black/30 w-full">
              <img
                src={previewModalImg}
                alt="Enlarged Vehicle Photo"
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-lg shadow-md"
              />
            </div>
            <div className="mt-4 flex justify-end w-full">
              <a
                href={previewModalImg}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-500 hover:bg-brand-600 text-white transition-colors shadow-sm"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Original in New Tab
              </a>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeConfirmDialog}
        onConfirm={handleConfirmDecision}
        title={
          confirmDialog.type === 'approve_image'
            ? 'Approve Vehicle Photo'
            : confirmDialog.type === 'reject_image'
            ? 'Reject Vehicle Photo'
            : confirmDialog.type === 'approve_doc'
            ? 'Approve Vehicle Document'
            : confirmDialog.type === 'reject_doc'
            ? 'Reject Vehicle Document'
            : confirmDialog.type === 'approve'
            ? 'Approve Vehicle'
            : 'Reject Vehicle'
        }
        message={
          confirmDialog.type === 'approve_image'
            ? 'Confirm verification of this vehicle photo. Note will be recorded in audit logs.'
            : confirmDialog.type === 'reject_image'
            ? 'Specify mandatory reason for rejecting this vehicle photo. Partner will be notified to replace this specific photo.'
            : confirmDialog.type === 'approve_doc'
            ? `Confirm approval for ${confirmDialog.doc?.documentType || confirmDialog.doc?.documentName || 'this regulatory document'}. Status will be recorded in audit logs.`
            : confirmDialog.type === 'reject_doc'
            ? `Specify mandatory reason for rejecting ${confirmDialog.doc?.documentType || confirmDialog.doc?.documentName || 'this regulatory document'}. Partner will be notified to re-upload.`
            : confirmDialog.type === 'approve'
            ? `Confirm verification for ${confirmDialog.item?.modelName} (${confirmDialog.item?.registrationNumber}). The vehicle will immediately become visible to customers for rental discovery.`
            : `Please specify the reason for rejecting ${confirmDialog.item?.modelName}. This will be stored in audit logs and sent to the partner.`
        }
        requireReason={confirmDialog.type === 'reject' || confirmDialog.type === 'reject_image' || confirmDialog.type === 'reject_doc'}
        reasonPlaceholder={
          confirmDialog.type === 'reject_image'
            ? 'e.g. Photo is blurry, registration plate not readable, or damaged angle...'
            : confirmDialog.type === 'reject_doc'
            ? 'e.g. Document expired, blurred scan, registration number mismatch...'
            : 'e.g. Expired insurance policy certificate or illegible RC scan...'
        }
        variant={confirmDialog.type === 'approve' || confirmDialog.type === 'approve_image' || confirmDialog.type === 'approve_doc' ? 'primary' : 'danger'}
        confirmLabel={
          confirmDialog.type === 'approve_image'
            ? 'Approve Photo'
            : confirmDialog.type === 'reject_image'
            ? 'Reject Photo'
            : confirmDialog.type === 'approve_doc'
            ? 'Approve Document'
            : confirmDialog.type === 'reject_doc'
            ? 'Reject Document'
            : confirmDialog.type === 'approve'
            ? 'Approve Vehicle'
            : 'Reject Listing'
        }
        isLoading={isSubmitting}
        errorMessage={confirmError}
      />
    </div>
  );
}
