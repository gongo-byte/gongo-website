import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Input, Select } from '../../components/common/Input';
import { formatDate, formatCurrency } from '../../utils/formatters';
import {
  Plus,
  Tag,
  CheckCircle2,
  Trash2,
  Power,
  Sparkles,
  AlertCircle,
  Calendar,
  Percent,
  Edit2,
  Eye,
  Upload,
  Image as ImageIcon,
  ExternalLink,
  Copy,
} from 'lucide-react';
import { marketplaceService } from '../../services/marketplace.service';

export function OffersPage() {
  const [activeTab, setActiveTab] = useState('promotions'); // Default to promotions/offers for testing
  const [coupons, setCoupons] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loadingCoupons, setLoadingCoupons] = useState(true);
  const [loadingOffers, setLoadingOffers] = useState(true);

  // Modal states
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [isEditOfferModalOpen, setIsEditOfferModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [previewOffer, setPreviewOffer] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bannerMessage, setBannerMessage] = useState(null);

  // Confirm delete dialog state
  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    item: null,
    type: null, // 'coupon' | 'offer'
  });

  // Default default expiry: 90 days from now (YYYY-MM-DD)
  const defaultExpiryDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];
  const defaultTodayDate = new Date().toISOString().split('T')[0];

  // New Coupon Form
  const [couponForm, setCouponForm] = useState({
    code: '',
    name: '',
    description: '',
    discountType: 'fixed',
    discountValue: '100',
    maxDiscount: '300',
    minBookingAmount: '500',
    usageLimit: '1000',
    validUntil: defaultExpiryDate,
  });

  // Offer Initial Form State
  const initialOfferForm = {
    name: '',
    description: '',
    code: '',
    offerType: 'discount',
    discountType: 'percentage',
    discountValue: '15',
    maxDiscount: '500',
    minBookingAmount: '0',
    displayOrder: '0',
    ctaLabel: 'Book Now',
    ctaDestination: '/vehicles',
    imageUrl: '',
    fileBase64: null,
    filename: '',
    imagePreview: null,
    validFrom: defaultTodayDate,
    validUntil: defaultExpiryDate,
  };

  const [offerForm, setOfferForm] = useState(initialOfferForm);

  const fetchCoupons = async () => {
    setLoadingCoupons(true);
    try {
      const data = await marketplaceService.getCoupons();
      setCoupons(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch coupons:', err);
      setCoupons([]);
    } finally {
      setLoadingCoupons(false);
    }
  };

  const fetchOffers = async () => {
    setLoadingOffers(true);
    try {
      const data = await marketplaceService.getOffers();
      setOffers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch offers:', err);
      setOffers([]);
    } finally {
      setLoadingOffers(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
    fetchOffers();
  }, []);

  const showBanner = (text, type = 'success') => {
    setBannerMessage({ text, type });
    setTimeout(() => {
      setBannerMessage(null);
    }, 4000);
  };

  // Image file handler for Offer form
  const handleOfferImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image size cannot exceed 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result.split(',')[1];
      setOfferForm((prev) => ({
        ...prev,
        fileBase64: base64Data,
        filename: file.name,
        imagePreview: reader.result,
        imageUrl: '',
      }));
    };
    reader.readAsDataURL(file);
  };

  // ── Handle Coupon Creation ──
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (!couponForm.code.trim()) {
        throw new Error('Coupon code is required');
      }
      if (!couponForm.name.trim()) {
        throw new Error('Campaign title is required');
      }
      const discVal = Number(couponForm.discountValue);
      if (isNaN(discVal) || discVal <= 0) {
        throw new Error('Discount value must be greater than 0');
      }
      if (couponForm.discountType === 'percentage' && discVal > 100) {
        throw new Error('Percentage discount cannot exceed 100%');
      }

      const payload = {
        code: couponForm.code.trim().toUpperCase(),
        name: couponForm.name.trim(),
        description: couponForm.description?.trim() || null,
        discountType: couponForm.discountType,
        discountValue: discVal,
        maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : null,
        minBookingAmount: couponForm.minBookingAmount ? Number(couponForm.minBookingAmount) : 0,
        usageLimit: couponForm.usageLimit ? Number(couponForm.usageLimit) : null,
        validUntil: couponForm.validUntil
          ? new Date(`${couponForm.validUntil}T23:59:59Z`).toISOString()
          : undefined,
      };

      await marketplaceService.createCoupon(payload);

      showBanner(`Coupon "${payload.code}" published and saved to database!`, 'success');
      setIsCouponModalOpen(false);
      setCouponForm({
        code: '',
        name: '',
        description: '',
        discountType: 'fixed',
        discountValue: '100',
        maxDiscount: '300',
        minBookingAmount: '500',
        usageLimit: '1000',
        validUntil: defaultExpiryDate,
      });
      await fetchCoupons();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to create coupon in database';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Handle Offer/Promotion Creation ──
  const handleCreateOffer = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (!offerForm.name.trim()) {
        throw new Error('Offer / Promotion name is required');
      }
      const discVal = Number(offerForm.discountValue);
      if (offerForm.offerType !== 'informational') {
        if (isNaN(discVal) || discVal <= 0) {
          throw new Error('Discount value must be greater than 0');
        }
        if (offerForm.discountType === 'percentage' && discVal > 100) {
          throw new Error('Percentage discount cannot exceed 100%');
        }
      }

      const payload = {
        name: offerForm.name.trim(),
        description: offerForm.description?.trim() || null,
        code: offerForm.code?.trim().toUpperCase() || null,
        offerType: offerForm.offerType,
        discountType: offerForm.discountType,
        discountValue: offerForm.offerType !== 'informational' ? discVal : null,
        maxDiscount: offerForm.maxDiscount ? Number(offerForm.maxDiscount) : null,
        minBookingAmount: offerForm.minBookingAmount ? Number(offerForm.minBookingAmount) : null,
        displayOrder: Number(offerForm.displayOrder) || 0,
        ctaLabel: offerForm.ctaLabel?.trim() || null,
        ctaDestination: offerForm.ctaDestination?.trim() || null,
        imageUrl: offerForm.imageUrl?.trim() || null,
        fileBuffer: offerForm.fileBase64 || null,
        filename: offerForm.filename || 'offer_image',
        validFrom: offerForm.validFrom
          ? new Date(`${offerForm.validFrom}T00:00:00Z`).toISOString()
          : undefined,
        validUntil: offerForm.validUntil
          ? new Date(`${offerForm.validUntil}T23:59:59Z`).toISOString()
          : undefined,
      };

      await marketplaceService.createOffer(payload);
      showBanner(`Offer "${payload.name}" published and saved to database!`, 'success');
      setIsOfferModalOpen(false);
      setOfferForm(initialOfferForm);
      await fetchOffers();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to create offer in database';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Open Edit Offer Modal ──
  const handleOpenEditOffer = (offer) => {
    setEditingOffer(offer);
    const validFromDate = offer.valid_from
      ? new Date(offer.valid_from).toISOString().split('T')[0]
      : defaultTodayDate;
    const validUntilDate = offer.valid_until
      ? new Date(offer.valid_until).toISOString().split('T')[0]
      : defaultExpiryDate;

    setOfferForm({
      name: offer.name || '',
      description: offer.description || '',
      code: offer.code || '',
      offerType: offer.offer_type || 'discount',
      discountType: offer.discount_type || 'percentage',
      discountValue: offer.discount_value !== null ? String(offer.discount_value) : '15',
      maxDiscount: offer.max_discount_amount ? String(offer.max_discount_amount) : '',
      minBookingAmount: offer.min_booking_amount ? String(offer.min_booking_amount) : '0',
      displayOrder: offer.display_order !== undefined ? String(offer.display_order) : '0',
      ctaLabel: offer.cta_label || 'Book Now',
      ctaDestination: offer.cta_destination || '/vehicles',
      imageUrl: offer.image_url || '',
      fileBase64: null,
      filename: '',
      imagePreview: offer.image_url || null,
      validFrom: validFromDate,
      validUntil: validUntilDate,
    });
    setFormError('');
    setIsEditOfferModalOpen(true);
  };

  // ── Handle Offer Update ──
  const handleUpdateOffer = async (e) => {
    e.preventDefault();
    if (!editingOffer) return;
    setFormError('');
    setSubmitting(true);

    try {
      if (!offerForm.name.trim()) {
        throw new Error('Offer / Promotion name is required');
      }
      const discVal = Number(offerForm.discountValue);
      if (offerForm.offerType !== 'informational') {
        if (isNaN(discVal) || discVal <= 0) {
          throw new Error('Discount value must be greater than 0');
        }
        if (offerForm.discountType === 'percentage' && discVal > 100) {
          throw new Error('Percentage discount cannot exceed 100%');
        }
      }

      const updates = {
        name: offerForm.name.trim(),
        description: offerForm.description?.trim() || null,
        code: offerForm.code?.trim().toUpperCase() || null,
        offerType: offerForm.offerType,
        discountType: offerForm.discountType,
        discountValue: offerForm.offerType !== 'informational' ? discVal : null,
        maxDiscount: offerForm.maxDiscount ? Number(offerForm.maxDiscount) : null,
        minBookingAmount: offerForm.minBookingAmount ? Number(offerForm.minBookingAmount) : null,
        displayOrder: Number(offerForm.displayOrder) || 0,
        ctaLabel: offerForm.ctaLabel?.trim() || null,
        ctaDestination: offerForm.ctaDestination?.trim() || null,
        imageUrl: offerForm.imageUrl?.trim() || null,
        fileBuffer: offerForm.fileBase64 || null,
        filename: offerForm.filename || 'offer_image',
        validFrom: offerForm.validFrom
          ? new Date(`${offerForm.validFrom}T00:00:00Z`).toISOString()
          : undefined,
        validUntil: offerForm.validUntil
          ? new Date(`${offerForm.validUntil}T23:59:59Z`).toISOString()
          : undefined,
      };

      await marketplaceService.updateOffer(editingOffer.id, updates);
      showBanner(`Offer "${updates.name}" updated successfully!`, 'success');
      setIsEditOfferModalOpen(false);
      setEditingOffer(null);
      setOfferForm(initialOfferForm);
      await fetchOffers();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update offer in database';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Toggle Active Status ──
  const handleToggleCouponStatus = async (coupon) => {
    const nextStatus = !coupon.is_active;
    try {
      await marketplaceService.updateCouponStatus(coupon.id, nextStatus);
      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, is_active: nextStatus, active: nextStatus } : c))
      );
      showBanner(`Coupon "${coupon.code}" ${nextStatus ? 'activated' : 'deactivated'}.`);
    } catch (err) {
      showBanner('Failed to update status in database', 'error');
    }
  };

  const handleToggleOfferStatus = async (offer) => {
    const nextStatus = !(offer.is_active !== undefined ? offer.is_active : offer.active);
    try {
      await marketplaceService.updateOfferStatus(offer.id, nextStatus);
      setOffers((prev) =>
        prev.map((o) => (o.id === offer.id ? { ...o, is_active: nextStatus, active: nextStatus } : o))
      );
      showBanner(`Offer "${offer.name}" ${nextStatus ? 'activated' : 'deactivated'}.`);
    } catch (err) {
      showBanner('Failed to update offer status in database', 'error');
    }
  };

  // ── Confirm Deletion ──
  const handleConfirmDelete = async () => {
    const { item, type } = confirmDelete;
    if (!item) return;

    try {
      if (type === 'coupon') {
        await marketplaceService.deleteCoupon(item.id);
        setCoupons((prev) => prev.filter((c) => c.id !== item.id));
        showBanner(`Coupon "${item.code}" deleted permanently.`);
      } else {
        await marketplaceService.deleteOffer(item.id);
        setOffers((prev) => prev.filter((o) => o.id !== item.id));
        showBanner(`Offer "${item.name}" deleted permanently.`);
      }
    } catch (err) {
      showBanner(`Failed to delete ${type} from database`, 'error');
    } finally {
      setConfirmDelete({ isOpen: false, item: null, type: null });
    }
  };

  // ── Coupons Table Columns ──
  const couponColumns = [
    {
      header: 'Coupon Code',
      accessor: 'code',
      cell: ({ row }) => (
        <div>
          <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 tracking-wider">
            {row.code}
          </span>
          <p className="text-xs text-gray-700 dark:text-gray-300 mt-1 font-semibold">{row.name}</p>
          {row.description && (
            <p className="text-[11px] text-gray-400 truncate max-w-xs">{row.description}</p>
          )}
        </div>
      ),
    },
    {
      header: 'Benefit',
      accessor: 'discount_value',
      cell: ({ row }) => {
        const isPct = (row.discount_type || '').toLowerCase() === 'percentage';
        const val = row.discount_value !== undefined ? row.discount_value : row.discountValue;
        const maxCap = row.max_discount_amount || row.max_discount || row.maxDiscount;
        return (
          <div className="text-xs">
            <p className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-1">
              {isPct ? (
                <>
                  <Percent className="w-3.5 h-3.5 text-brand-500 inline" /> {val}% OFF
                </>
              ) : (
                <>₹{val} FLAT OFF</>
              )}
            </p>
            {maxCap ? (
              <p className="text-gray-400 text-[11px]">Max cap: {formatCurrency(maxCap)}</p>
            ) : null}
          </div>
        );
      },
    },
    {
      header: 'Min Booking',
      accessor: 'min_booking_amount',
      cell: ({ row }) => {
        const minVal = row.min_booking_amount !== undefined ? row.min_booking_amount : row.minBookingAmount;
        return (
          <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            {minVal ? formatCurrency(minVal) : 'No Minimum'}
          </span>
        );
      },
    },
    {
      header: 'Redemptions',
      accessor: 'used_count',
      sortable: true,
      cell: ({ row }) => {
        const used = row.used_count || 0;
        const total = row.usage_limit || row.usage_limit_total || row.usageLimit;
        const percent = total ? Math.min((used / total) * 100, 100) : 0;
        return (
          <div className="text-xs">
            <span className="font-bold text-gray-900 dark:text-gray-100">
              {used} {total ? `/ ${total}` : 'used'}
            </span>
            {total && (
              <div className="w-20 h-1.5 rounded-full bg-gray-200 dark:bg-dark-elevated mt-1 overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all"
                  style={{ width: `${percent}%` }}
                />
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: 'Expiry Date',
      accessor: 'valid_until',
      cell: ({ row }) => {
        const date = row.valid_until || row.validUntil;
        return (
          <div className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-gray-400" />
            <span>{date ? formatDate(date, 'dd MMM yyyy') : 'No Expiry'}</span>
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessor: 'is_active',
      cell: ({ row }) => {
        const active = row.is_active !== undefined ? row.is_active : row.active;
        return <Badge status={active ? 'active' : 'inactive'} />;
      },
    },
    {
      header: 'Actions',
      accessor: 'actions',
      cell: ({ row }) => {
        const active = row.is_active !== undefined ? row.is_active : row.active;
        return (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={active ? 'ghost' : 'outline'}
              className={active ? 'text-amber-500 hover:text-amber-600' : 'text-emerald-500 hover:text-emerald-600'}
              onClick={() => handleToggleCouponStatus(row)}
              title={active ? 'Deactivate Coupon' : 'Activate Coupon'}
            >
              <Power className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-rose-500 hover:text-rose-600"
              onClick={() => setConfirmDelete({ isOpen: true, item: row, type: 'coupon' })}
              title="Delete Coupon"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        );
      },
    },
  ];

  // ── Promotions / Offers Table Columns ──
  const offerColumns = [
    {
      header: 'Offer',
      accessor: 'name',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.image_url ? (
            <img
              src={row.image_url}
              alt={row.name}
              className="w-10 h-10 rounded-lg object-cover border border-gray-200 dark:border-dark-border flex-shrink-0"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-brand-500/10 text-brand-500 flex items-center justify-center flex-shrink-0 border border-brand-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-bold text-xs text-gray-900 dark:text-gray-100 truncate">{row.name}</p>
              {row.code && (
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {row.code}
                </span>
              )}
            </div>
            {row.description && (
              <p className="text-[11px] text-gray-400 truncate max-w-xs">{row.description}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      header: 'Offer Type',
      accessor: 'offer_type',
      cell: ({ row }) => (
        <span className="font-mono text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20">
          {row.offer_type || 'discount'}
        </span>
      ),
    },
    {
      header: 'Benefit',
      accessor: 'discount_value',
      cell: ({ row }) => {
        const isPct = (row.discount_type || '').toLowerCase() === 'percentage';
        const val = row.discount_value !== undefined ? row.discount_value : row.discountValue;
        const maxCap = row.max_discount_amount || row.max_discount;
        const minBooking = row.min_booking_amount;
        if (row.offer_type === 'informational' || val === null || val === undefined) {
          return <span className="text-xs text-gray-400">Informational</span>;
        }
        return (
          <div className="text-xs">
            <p className="font-bold text-gray-900 dark:text-gray-100">
              {isPct ? `${val}% OFF` : `₹${val} OFF`}
            </p>
            {maxCap && <p className="text-gray-400 text-[11px]">Cap: {formatCurrency(maxCap)}</p>}
            {minBooking ? <p className="text-gray-400 text-[10px]">Min: ₹{minBooking}</p> : null}
          </div>
        );
      },
    },
    {
      header: 'Priority',
      accessor: 'display_order',
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-700 dark:text-gray-300">
          #{row.display_order ?? 0}
        </span>
      ),
    },
    {
      header: 'Valid Window',
      accessor: 'valid_until',
      cell: ({ row }) => (
        <div className="text-xs text-gray-600 dark:text-gray-300">
          <p>{formatDate(row.valid_from, 'dd MMM yyyy')}</p>
          <p className="text-gray-400 text-[11px]">to {formatDate(row.valid_until, 'dd MMM yyyy')}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'is_active',
      cell: ({ row }) => {
        const active = row.is_active !== undefined ? row.is_active : row.active;
        return <Badge status={active ? 'active' : 'inactive'} />;
      },
    },
    {
      header: 'Actions',
      accessor: 'actions',
      cell: ({ row }) => {
        const active = row.is_active !== undefined ? row.is_active : row.active;
        return (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              className="text-gray-500 hover:text-brand-500"
              onClick={() => {
                setPreviewOffer(row);
                setIsPreviewModalOpen(true);
              }}
              title="Preview Customer Card"
            >
              <Eye className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-gray-500 hover:text-blue-500"
              onClick={() => handleOpenEditOffer(row)}
              title="Edit Offer"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant={active ? 'ghost' : 'outline'}
              className={active ? 'text-amber-500 hover:text-amber-600' : 'text-emerald-500 hover:text-emerald-600'}
              onClick={() => handleToggleOfferStatus(row)}
              title={active ? 'Deactivate Offer' : 'Activate Offer'}
            >
              <Power className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="text-rose-500 hover:text-rose-600"
              onClick={() => setConfirmDelete({ isOpen: true, item: row, type: 'offer' })}
              title="Delete Offer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Offers & Promotions"
        description="Create, schedule, customize, and publish dynamic offers that immediately reflect in the GONGO Customer mobile app."
        actions={
          <div className="flex items-center gap-3">
            {activeTab === 'coupons' ? (
              <Button size="sm" onClick={() => setIsCouponModalOpen(true)} icon={Plus}>
                Create Coupon
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  setOfferForm(initialOfferForm);
                  setFormError('');
                  setIsOfferModalOpen(true);
                }}
                icon={Sparkles}
              >
                Create Offer
              </Button>
            )}
          </div>
        }
      />

      {/* Feedback Alert Banner */}
      {bannerMessage && (
        <div
          className={`px-4 py-3 rounded-lg text-sm flex items-center justify-between transition-all ${
            bannerMessage.type === 'error'
              ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
              : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
          }`}
        >
          <span className="font-medium">{bannerMessage.text}</span>
          <button
            onClick={() => setBannerMessage(null)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xs ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="flex border-b border-gray-200 dark:border-dark-border gap-6">
        <button
          onClick={() => setActiveTab('promotions')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'promotions'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Dynamic Offers</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400 font-bold">
            {offers.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('coupons')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'coupons'
              ? 'border-brand-500 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Promotional Coupons</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-400 font-bold">
            {coupons.length}
          </span>
        </button>
      </div>

      {/* Offers / Promotions Table */}
      {activeTab === 'promotions' && (
        <DataTable
          columns={offerColumns}
          data={offers}
          loading={loadingOffers}
          searchPlaceholder="Search offers by name or description..."
          emptyTitle="No offers created yet"
          emptyDescription="Create your first dynamic offer campaign to attract customers in the mobile app."
        />
      )}

      {/* Coupons Table */}
      {activeTab === 'coupons' && (
        <DataTable
          columns={couponColumns}
          data={coupons}
          loading={loadingCoupons}
          searchPlaceholder="Search coupons by code or campaign name..."
          emptyTitle="No coupon codes created yet"
          emptyDescription="Distribute direct discount coupon codes to customers."
        />
      )}

      {/* ── Modal to Create Coupon ── */}
      <Modal
        isOpen={isCouponModalOpen}
        onClose={() => {
          setIsCouponModalOpen(false);
          setFormError('');
        }}
        title="Create New Coupon Code"
      >
        <form onSubmit={handleCreateCoupon} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Coupon Code"
              placeholder="e.g. GONGO20"
              value={couponForm.code}
              onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
              required
            />
            <Input
              label="Campaign Title"
              placeholder="e.g. First Ride Discount"
              value={couponForm.name}
              onChange={(e) => setCouponForm({ ...couponForm, name: e.target.value })}
              required
            />
          </div>

          <Input
            label="Description"
            placeholder="e.g. Flat ₹100 off on your first vehicle rental"
            value={couponForm.description}
            onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
          />

          <div className="grid grid-cols-3 gap-3">
            <Select
              label="Discount Type"
              value={couponForm.discountType}
              onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
              options={[
                { value: 'fixed', label: 'Flat (₹)' },
                { value: 'percentage', label: 'Percentage (%)' },
              ]}
            />
            <Input
              label="Value"
              type="number"
              min="1"
              value={couponForm.discountValue}
              onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
              required
            />
            <Input
              label="Max Cap (₹)"
              type="number"
              placeholder="e.g. 300"
              value={couponForm.maxDiscount}
              onChange={(e) => setCouponForm({ ...couponForm, maxDiscount: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Minimum Booking Threshold (₹)"
              type="number"
              min="0"
              placeholder="e.g. 500"
              value={couponForm.minBookingAmount}
              onChange={(e) => setCouponForm({ ...couponForm, minBookingAmount: e.target.value })}
              required
            />
            <Input
              label="Total Usage Limit"
              type="number"
              min="1"
              placeholder="e.g. 1000"
              value={couponForm.usageLimit}
              onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })}
            />
          </div>

          <Input
            label="Valid Until"
            type="date"
            value={couponForm.validUntil}
            onChange={(e) => setCouponForm({ ...couponForm, validUntil: e.target.value })}
            required
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-dark-border">
            <Button
              variant="ghost"
              type="button"
              onClick={() => {
                setIsCouponModalOpen(false);
                setFormError('');
              }}
            >
              Cancel
            </Button>
            <Button type="submit" icon={CheckCircle2} disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish Coupon'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── Modal to Create/Edit Offer ── */}
      {(isOfferModalOpen || isEditOfferModalOpen) && (
        <Modal
          isOpen={isOfferModalOpen || isEditOfferModalOpen}
          onClose={() => {
            setIsOfferModalOpen(false);
            setIsEditOfferModalOpen(false);
            setEditingOffer(null);
            setFormError('');
          }}
          title={isEditOfferModalOpen ? 'Edit Dynamic Offer' : 'Create New Dynamic Offer'}
        >
          <form
            onSubmit={isEditOfferModalOpen ? handleUpdateOffer : handleCreateOffer}
            className="space-y-4 max-h-[75vh] overflow-y-auto px-1"
          >
            {formError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Offer Title / Name"
                placeholder="e.g. Weekend Monsoon Special"
                value={offerForm.name}
                onChange={(e) => setOfferForm({ ...offerForm, name: e.target.value })}
                required
              />
              <Input
                label="Promo Code (Optional)"
                placeholder="e.g. MONSOON20"
                value={offerForm.code}
                onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value.toUpperCase() })}
              />
            </div>

            <Input
              label="Description"
              placeholder="e.g. Get 20% off on premium SUVs and scooters this weekend"
              value={offerForm.description}
              onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
            />

            {/* Offer & Discount Type */}
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Offer Type"
                value={offerForm.offerType}
                onChange={(e) => setOfferForm({ ...offerForm, offerType: e.target.value })}
                options={[
                  { value: 'discount', label: 'Discount Offer' },
                  { value: 'special_price', label: 'Special Price' },
                  { value: 'cashback', label: 'Cashback Promo' },
                  { value: 'bundle', label: 'Bundle Promotion' },
                  { value: 'informational', label: 'Informational (No auto-calc)' },
                ]}
              />
              <Select
                label="Discount Type"
                value={offerForm.discountType}
                onChange={(e) => setOfferForm({ ...offerForm, discountType: e.target.value })}
                options={[
                  { value: 'percentage', label: 'Percentage (%)' },
                  { value: 'fixed', label: 'Fixed Amount (₹)' },
                ]}
                disabled={offerForm.offerType === 'informational'}
              />
            </div>

            {offerForm.offerType !== 'informational' && (
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Discount Value"
                  type="number"
                  min="1"
                  value={offerForm.discountValue}
                  onChange={(e) => setOfferForm({ ...offerForm, discountValue: e.target.value })}
                  required
                />
                <Input
                  label="Max Discount Cap (₹)"
                  type="number"
                  placeholder="e.g. 500"
                  value={offerForm.maxDiscount}
                  onChange={(e) => setOfferForm({ ...offerForm, maxDiscount: e.target.value })}
                />
                <Input
                  label="Min Booking Amount (₹)"
                  type="number"
                  placeholder="e.g. 500"
                  value={offerForm.minBookingAmount}
                  onChange={(e) => setOfferForm({ ...offerForm, minBookingAmount: e.target.value })}
                />
              </div>
            )}

            {/* Priority & CTA */}
            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Display Order (Priority)"
                type="number"
                min="0"
                placeholder="0 = Highest"
                value={offerForm.displayOrder}
                onChange={(e) => setOfferForm({ ...offerForm, displayOrder: e.target.value })}
              />
              <Input
                label="CTA Label"
                placeholder="e.g. Book Now"
                value={offerForm.ctaLabel}
                onChange={(e) => setOfferForm({ ...offerForm, ctaLabel: e.target.value })}
              />
              <Input
                label="CTA Destination"
                placeholder="e.g. /vehicles"
                value={offerForm.ctaDestination}
                onChange={(e) => setOfferForm({ ...offerForm, ctaDestination: e.target.value })}
              />
            </div>

            {/* Offer Media / Image */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                Offer Banner Image (Optional)
              </label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-gray-300 dark:border-dark-border hover:border-brand-500 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-dark-elevated">
                  <Upload className="w-3.5 h-3.5 text-brand-500" />
                  <span>Upload File</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleOfferImageUpload}
                  />
                </label>
                <span className="text-xs text-gray-400">or enter image URL:</span>
                <input
                  type="url"
                  placeholder="https://..."
                  value={offerForm.imageUrl}
                  onChange={(e) =>
                    setOfferForm({
                      ...offerForm,
                      imageUrl: e.target.value,
                      fileBase64: null,
                      imagePreview: e.target.value,
                    })
                  }
                  className="flex-1 text-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100"
                />
              </div>
              {offerForm.imagePreview && (
                <div className="relative mt-2 w-full h-32 rounded-lg overflow-hidden border border-gray-200 dark:border-dark-border bg-gray-50">
                  <img
                    src={offerForm.imagePreview}
                    alt="Offer Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setOfferForm({
                        ...offerForm,
                        imagePreview: null,
                        imageUrl: '',
                        fileBase64: null,
                        filename: '',
                      })
                    }
                    className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Schedule Validity Dates */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Valid From"
                type="date"
                value={offerForm.validFrom}
                onChange={(e) => setOfferForm({ ...offerForm, validFrom: e.target.value })}
                required
              />
              <Input
                label="Valid Until"
                type="date"
                value={offerForm.validUntil}
                onChange={(e) => setOfferForm({ ...offerForm, validUntil: e.target.value })}
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-dark-border">
              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  setIsOfferModalOpen(false);
                  setIsEditOfferModalOpen(false);
                  setEditingOffer(null);
                  setFormError('');
                }}
              >
                Cancel
              </Button>
              <Button type="submit" icon={CheckCircle2} disabled={submitting}>
                {submitting
                  ? 'Saving...'
                  : isEditOfferModalOpen
                  ? 'Update Offer'
                  : 'Publish Offer'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Modal to Preview Customer Offer Card ── */}
      {isPreviewModalOpen && previewOffer && (
        <Modal
          isOpen={isPreviewModalOpen}
          onClose={() => {
            setIsPreviewModalOpen(false);
            setPreviewOffer(null);
          }}
          title="Customer Mobile App Preview"
        >
          <div className="space-y-4">
            <p className="text-xs text-gray-500">
              This preview shows how this offer card is displayed to customers in the GONGO Mobile App.
            </p>
            <div className="max-w-sm mx-auto bg-white dark:bg-dark-surface rounded-2xl border border-gray-200 dark:border-dark-border shadow-lg overflow-hidden">
              {/* Optional Offer Image */}
              {previewOffer.image_url ? (
                <div className="w-full h-36 bg-gray-100 overflow-hidden relative">
                  <img
                    src={previewOffer.image_url}
                    alt={previewOffer.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Priority #{previewOffer.display_order ?? 0}
                  </div>
                </div>
              ) : (
                <div className="w-full h-24 bg-gradient-to-r from-brand-600 to-emerald-600 p-4 flex items-center justify-between text-white">
                  <div>
                    <span className="text-[10px] font-bold tracking-wider uppercase bg-white/20 px-2 py-0.5 rounded">
                      Special Offer
                    </span>
                    <h4 className="text-base font-extrabold mt-1">{previewOffer.name}</h4>
                  </div>
                  <Sparkles className="w-8 h-8 opacity-60" />
                </div>
              )}

              {/* Card Body */}
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100">
                      {previewOffer.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                      {previewOffer.description || 'Exclusive rental savings for GONGO riders.'}
                    </p>
                  </div>
                  {previewOffer.discount_value && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 font-extrabold text-xs px-2 py-1 rounded-lg text-right flex-shrink-0">
                      {(previewOffer.discount_type || '').toLowerCase() === 'percentage'
                        ? `${previewOffer.discount_value}% OFF`
                        : `₹${previewOffer.discount_value} OFF`}
                    </div>
                  )}
                </div>

                {/* Promo Code Copy Strip */}
                {previewOffer.code && (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-dashed border-gray-300 dark:border-dark-border">
                    <div className="flex items-center gap-1.5 font-mono font-bold text-xs text-brand-600 dark:text-brand-400">
                      <Tag className="w-3.5 h-3.5" />
                      <span>{previewOffer.code}</span>
                    </div>
                    <button
                      type="button"
                      className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 hover:underline"
                      onClick={() => showBanner(`Copied "${previewOffer.code}"`)}
                    >
                      <Copy className="w-3 h-3" />
                      <span>TAP TO COPY</span>
                    </button>
                  </div>
                )}

                {/* Validity & CTA */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-dark-border text-xs">
                  <div className="text-[11px] text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Valid till {formatDate(previewOffer.valid_until, 'dd MMM yyyy')}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-brand-500 text-white font-bold text-xs flex items-center gap-1">
                    <span>{previewOffer.cta_label || 'Book Now'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsPreviewModalOpen(false);
                  setPreviewOffer(null);
                }}
              >
                Close Preview
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* ── Confirm Delete Dialog ── */}
      <ConfirmDialog
        isOpen={confirmDelete.isOpen}
        onClose={() => setConfirmDelete({ isOpen: false, item: null, type: null })}
        onConfirm={handleConfirmDelete}
        title={`Delete ${confirmDelete.type === 'coupon' ? 'Coupon' : 'Offer'}`}
        message={`Are you sure you want to permanently delete "${
          confirmDelete.item?.code || confirmDelete.item?.name || 'this item'
        }"? This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        variant="danger"
      />
    </div>
  );
}
