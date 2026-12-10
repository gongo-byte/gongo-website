import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { DocumentList } from '../../components/common/DocumentList';
import { BookingStats } from '../../components/bookings/BookingStats';
import { BookingHistoryTable } from '../../components/bookings/BookingHistoryTable';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { ROUTES } from '../../constants/routes';
import {
  Car,
  Store,
  Calendar,
  IndianRupee,
  FileText,
  Clock,
  ArrowLeft,
  Settings2,
  Camera,
  Image as ImageIcon,
  RotateCcw,
  AlertCircle,
  Star,
} from 'lucide-react';
import { vehiclesService } from '../../services/vehicles.service';

/**
 * Resilient image renderer with loading placeholder and fallback icon
 */
function VehicleImageCard({ src, alt, isCover, className = 'h-64' }) {
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden border ${
        isCover
          ? 'border-brand-500/60 dark:border-brand-500/70 ring-2 ring-brand-500/20'
          : 'border-gray-200 dark:border-dark-border'
      } bg-gray-100 dark:bg-dark-elevated ${className} group shadow-sm flex items-center justify-center`}
    >
      {src && !error ? (
        <>
          {loading && (
            <div className="absolute inset-0 bg-gray-200 dark:bg-dark-border animate-pulse flex items-center justify-center">
              <Camera className="w-8 h-8 text-gray-400 opacity-40 animate-pulse" />
            </div>
          )}
          <img
            src={src}
            alt={alt}
            onLoad={() => setLoading(false)}
            onError={() => {
              setError(true);
              setLoading(false);
            }}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
              loading ? 'opacity-0' : 'opacity-100'
            }`}
          />
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 p-4 text-center">
          <Car className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-2" />
          <span className="text-xs font-medium text-gray-500">Image unavailable</span>
        </div>
      )}

      {isCover && (
        <div className="absolute top-3 left-3 bg-brand-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-sm pointer-events-none">
          Cover Photo
        </div>
      )}
    </div>
  );
}

/**
 * Vehicle avatar in header with safe fallback
 */
function HeaderVehicleAvatar({ src, alt }) {
  const [error, setError] = useState(false);

  return (
    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border overflow-hidden shrink-0 shadow-sm relative flex items-center justify-center">
      {src && !error ? (
        <img
          src={src}
          alt={alt}
          onError={() => setError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-brand-500 bg-brand-500/10">
          <Car className="w-8 h-8" />
        </div>
      )}
    </div>
  );
}

/**
 * Professional loading skeleton
 */
function VehicleDetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-gray-200 dark:bg-dark-elevated" />
        <div className="space-y-1.5">
          <div className="w-32 h-3 rounded bg-gray-200 dark:bg-dark-elevated" />
          <div className="w-48 h-5 rounded bg-gray-200 dark:bg-dark-elevated" />
        </div>
      </div>

      {/* Header Card Skeleton */}
      <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gray-200 dark:bg-dark-elevated shrink-0" />
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="w-44 h-7 rounded bg-gray-200 dark:bg-dark-elevated" />
                <div className="w-24 h-5 rounded bg-gray-200 dark:bg-dark-elevated" />
                <div className="w-16 h-5 rounded bg-gray-200 dark:bg-dark-elevated" />
              </div>
              <div className="flex items-center gap-3">
                <div className="w-28 h-4 rounded bg-gray-200 dark:bg-dark-elevated" />
                <div className="w-24 h-4 rounded bg-gray-200 dark:bg-dark-elevated" />
                <div className="w-28 h-4 rounded bg-gray-200 dark:bg-dark-elevated" />
              </div>
            </div>
          </div>
          <div className="space-y-1 sm:text-right">
            <div className="w-20 h-3 rounded bg-gray-200 dark:bg-dark-elevated ml-auto" />
            <div className="w-28 h-7 rounded bg-gray-200 dark:bg-dark-elevated ml-auto" />
          </div>
        </div>
      </div>

      {/* Tabs Skeleton */}
      <div className="flex items-center gap-3 border-b border-gray-200 dark:border-dark-border pb-3">
        <div className="w-36 h-8 rounded-lg bg-gray-200 dark:bg-dark-elevated" />
        <div className="w-28 h-8 rounded-lg bg-gray-200 dark:bg-dark-elevated" />
        <div className="w-32 h-8 rounded-lg bg-gray-200 dark:bg-dark-elevated" />
        <div className="w-36 h-8 rounded-lg bg-gray-200 dark:bg-dark-elevated" />
      </div>

      {/* Content Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-gray-200 dark:bg-dark-elevated" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-gray-200 dark:bg-dark-elevated" />
    </div>
  );
}

export function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [vehicle, setVehicle] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [images, setImages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingStats, setBookingStats] = useState({
    total: 0,
    upcoming: 0,
    active: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);

    try {
      const v = await vehiclesService.getVehicleById(id);
      if (!v) {
        setVehicle(null);
        setLoading(false);
        return;
      }
      setVehicle(v);

      const initialImages = Array.isArray(v.images) ? v.images : [];
      const initialDocs = Array.isArray(v.documents) ? v.documents : [];
      if (v.bookingStats) {
        setBookingStats(v.bookingStats);
      }

      setImages(initialImages);
      setDocuments(initialDocs);

      // Concurrently fetch bookings and fallback for subresources if needed
      const [bks, docs, imgs, stats] = await Promise.all([
        vehiclesService.getVehicleBookings(id),
        initialDocs.length > 0 ? Promise.resolve(initialDocs) : vehiclesService.getVehicleDocuments(id),
        initialImages.length > 0 ? Promise.resolve(initialImages) : vehiclesService.getVehicleImages(id),
        v.bookingStats ? Promise.resolve(v.bookingStats) : vehiclesService.getVehicleStats(id),
      ]);

      setBookings(Array.isArray(bks) ? bks : []);
      if (Array.isArray(docs) && docs.length > 0) setDocuments(docs);
      if (Array.isArray(imgs) && imgs.length > 0) setImages(imgs);
      if (stats) setBookingStats(stats);
    } catch (err) {
      console.error('Failed to load vehicle details:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Determine cover photo ID (explicit isCover = true, or first in sort order)
  const coverImageId = useMemo(() => {
    if (!images || images.length === 0) return null;
    const explicitCover = images.find((img) => img.isCover);
    if (explicitCover) return explicitCover.id;
    const sorted = [...images].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
    return sorted[0]?.id;
  }, [images]);

  // Identify cover photo object
  const coverPhoto = useMemo(() => {
    if (!images || images.length === 0) return null;
    return images.find((img) => img.id === coverImageId) || images[0];
  }, [images, coverImageId]);

  // Primary cover image URL for header avatar
  const primaryCoverUrl = useMemo(() => {
    return coverPhoto?.imageUrl || coverPhoto?.url || vehicle?.coverImageUrl || null;
  }, [coverPhoto, vehicle]);

  if (loading) {
    return <VehicleDetailSkeleton />;
  }

  if (error || !vehicle) {
    const isNotFound = !vehicle && !error;
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto gap-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 flex items-center justify-center text-rose-500">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {isNotFound ? 'Vehicle Not Found' : 'Failed to Load Vehicle'}
          </h2>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {isNotFound
              ? `No vehicle found with ID "${id}". It may have been removed or does not exist.`
              : (error?.message || 'Unable to fetch vehicle details from the server. Please check your connection and retry.')}
          </p>
        </div>
        <div className="flex items-center gap-3 mt-2">
          <Button variant="outline" icon={ArrowLeft} onClick={() => navigate(ROUTES.VEHICLES)}>
            Back to Vehicles
          </Button>
          {!isNotFound && (
            <Button variant="primary" icon={RotateCcw} onClick={fetchData}>
              Retry
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Build clean technical specification list from real DB attributes
  const specItems = [
    { label: 'Vehicle Type / Category', value: vehicle.category || 'Not specified' },
    { label: 'Brand', value: vehicle.brand || 'Not specified' },
    { label: 'Model', value: vehicle.model || 'Not specified' },
    vehicle.variant ? { label: 'Variant', value: vehicle.variant } : null,
    vehicle.manufactureYear ? { label: 'Manufacturing Year', value: String(vehicle.manufactureYear) } : null,
    { label: 'Registration Number', value: vehicle.registrationNumber || 'Not provided', mono: true },
    { label: 'Fuel / Power Type', value: vehicle.fuelType || 'Not specified' },
    { label: 'Transmission', value: vehicle.transmission || 'Not specified' },
    vehicle.engineCapacity ? { label: 'Engine Capacity', value: `${vehicle.engineCapacity} cc` } : null,
    vehicle.seats ? { label: 'Seating Capacity', value: `${vehicle.seats} Seater` } : null,
    vehicle.currentOdometer !== undefined && vehicle.currentOdometer !== null
      ? { label: 'Current Odometer', value: `${Number(vehicle.currentOdometer).toLocaleString()} km`, mono: true }
      : null,
    vehicle.color ? { label: 'Color Scheme', value: vehicle.color } : null,
    { label: 'Helmet Provided', value: vehicle.helmetIncluded ? 'Yes (Included)' : 'Not Included' },
    { label: 'Date of Joining', value: formatDate(vehicle.createdAt, 'dd MMM yyyy') },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* ─── Breadcrumb / Back ─── */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(ROUTES.VEHICLES)}
          className="p-2 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
          title="Back to Vehicles"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Vehicles / {vehicle.shopName || 'Central Hub'} / Detail
          </p>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100 leading-tight">
            {vehicle.modelName}
          </h1>
        </div>
      </div>

      {/* ─── Vehicle Header Card ─── */}
      <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            {/* Left: Identity with Photo */}
            <div className="flex items-start gap-4">
              <HeaderVehicleAvatar
                src={primaryCoverUrl}
                alt={vehicle.modelName}
              />

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {vehicle.modelName}
                  </h2>
                  {vehicle.rating !== null && vehicle.rating !== undefined && Number(vehicle.rating) > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/40 text-xs font-semibold text-amber-700 dark:text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{Number(vehicle.rating).toFixed(1)}</span>
                      <span className="text-[11px] text-amber-600/80 dark:text-amber-500 font-normal">
                        ({vehicle.reviewCount || 0} reviews)
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 dark:bg-dark-elevated text-xs font-medium text-gray-500 dark:text-gray-400">
                      New
                    </span>
                  )}
                  {vehicle.registrationNumber && (
                    <span className="font-mono text-xs font-bold bg-gray-200 dark:bg-dark-elevated px-2 py-0.5 rounded border border-gray-300 dark:border-dark-border text-gray-800 dark:text-gray-200">
                      {vehicle.registrationNumber}
                    </span>
                  )}
                  <Badge status={vehicle.status} />
                  <Badge status={vehicle.verificationStatus} />
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-2 flex-wrap">
                  <span className="font-medium text-brand-500">
                    {vehicle.category} • {vehicle.brand} {vehicle.manufactureYear ? `(${vehicle.manufactureYear})` : ''}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    <span>Joined {formatDate(vehicle.createdAt, 'dd MMM yyyy')}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Store className="w-3.5 h-3.5 text-gray-400" />
                    <span>{vehicle.shopName || '—'}</span>
                  </span>
                  <span>•</span>
                  <span>
                    Partner: <b className="text-gray-700 dark:text-gray-200">{vehicle.partnerName || '—'}</b>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Rental Pricing */}
            <div className="text-left sm:text-right shrink-0">
              <span className="text-[11px] text-gray-400 block">Daily Rental Base</span>
              <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(vehicle.pricePerDay || 0)}
                <span className="text-xs font-normal text-gray-500">/day</span>
              </span>
              {(vehicle.pricePerHour || 0) > 0 && (
                <span className="text-xs text-gray-500 block font-mono">
                  {formatCurrency(vehicle.pricePerHour)}/hr
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ─── Tabs ─── */}
        <div className="flex items-center gap-1 px-6 border-t border-gray-100 dark:border-dark-border overflow-x-auto">
          {[
            { key: 'overview', icon: Car, label: 'Overview & Specs' },
            { key: 'photos', icon: Camera, label: `Photos (${images.length})` },
            { key: 'documents', icon: FileText, label: `Documents (${documents.length})` },
            { key: 'bookings', icon: Calendar, label: `Booking History (${bookingStats.total ?? bookings.length})` },
          ].map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === key
                  ? 'border-brand-500 text-brand-500'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── TAB 1: OVERVIEW & SPECIFICATIONS ─── */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Booking Operational Stats */}
          <div>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
              Fleet Operational Performance
            </h3>
            <BookingStats stats={bookingStats} financialLabel="Lifetime Revenue" />
          </div>

          {/* Technical Specs */}
          <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-brand-500" />
              Vehicle Technical Details
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              {specItems.map(({ label, value, mono }) => (
                <div key={label}>
                  <span className="text-gray-400 block text-[11px]">{label}</span>
                  <span className={`font-semibold text-gray-900 dark:text-gray-100 ${mono ? 'font-mono' : ''}`}>
                    {value}
                  </span>
                </div>
              ))}
            </div>

            {vehicle.description && (
              <div className="pt-4 border-t border-gray-100 dark:border-dark-border text-sm text-gray-600 dark:text-gray-400">
                <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                  Listing Description:
                </span>
                <p>{vehicle.description}</p>
              </div>
            )}
          </div>

          {/* Vehicle Visual Photos Card */}
          <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
                <Camera className="w-4 h-4 text-brand-500" />
                Vehicle Photos & Visual Media
              </h3>
              <span className="text-xs text-gray-400">
                {images.length > 0 ? `${images.length} photo${images.length > 1 ? 's' : ''} registered` : 'No photos'}
              </span>
            </div>

            {images.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Primary Cover Image */}
                <div className="sm:col-span-2">
                  <VehicleImageCard
                    src={primaryCoverUrl}
                    alt={vehicle.modelName}
                    isCover={true}
                    className="h-64"
                  />
                </div>

                {/* Side Thumbnails or Info */}
                <div className="flex flex-col gap-3">
                  {images.filter((img) => img.id !== coverPhoto?.id).slice(0, 2).map((img, i) => (
                    <VehicleImageCard
                      key={img.id || i}
                      src={img.imageUrl || img.url}
                      alt={`${vehicle.modelName} thumbnail ${i + 1}`}
                      isCover={false}
                      className="h-[122px]"
                    />
                  ))}
                  {images.length <= 1 && (
                    <div className="h-full rounded-xl border border-dashed border-gray-200 dark:border-dark-border p-4 flex flex-col items-center justify-center text-center bg-gray-50/50 dark:bg-dark-elevated/30">
                      <ImageIcon className="w-8 h-8 text-gray-300 dark:text-gray-600 mb-2" />
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                        Primary Photo Only
                      </p>
                      <p className="text-[11px] text-gray-400 mt-1">
                        No additional gallery photos uploaded
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center bg-gray-50/50 dark:bg-dark-elevated/20 border border-dashed border-gray-200 dark:border-dark-border rounded-xl">
                <Camera className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  No vehicle photos uploaded
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Partner has not uploaded any photos for this vehicle yet.
                </p>
              </div>
            )}
          </div>

          {/* Rental Tariff Structure */}
          <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-500" />
              Tariff & Fee Structure
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {(vehicle.pricePerHour || 0) > 0 && (
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                  <span className="text-gray-500 text-[11px] block">Hourly Rate</span>
                  <span className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">
                    {formatCurrency(vehicle.pricePerHour)}/hr
                  </span>
                </div>
              )}

              {(vehicle.pricePer4Hours || 0) > 0 && (
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                  <span className="text-gray-500 text-[11px] block">4-Hours Tier</span>
                  <span className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">
                    {formatCurrency(vehicle.pricePer4Hours)}
                  </span>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200 dark:border-brand-900/40">
                <span className="text-brand-600 dark:text-brand-400 text-[11px] font-semibold block">Daily Base Rate</span>
                <span className="text-lg font-bold font-mono text-brand-600 dark:text-brand-400">
                  {formatCurrency(vehicle.pricePerDay || 0)}/day
                </span>
              </div>

              {vehicle.pricing?.pricePerWeek > 0 && (
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                  <span className="text-gray-500 text-[11px] block">Weekly Rate</span>
                  <span className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">
                    {formatCurrency(vehicle.pricing.pricePerWeek)}
                  </span>
                </div>
              )}

              {vehicle.pricing?.pricePerMonth > 0 && (
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                  <span className="text-gray-500 text-[11px] block">Monthly Rate</span>
                  <span className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">
                    {formatCurrency(vehicle.pricing.pricePerMonth)}
                  </span>
                </div>
              )}

              {vehicle.securityDeposit !== undefined && vehicle.securityDeposit !== null && (
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                  <span className="text-gray-500 text-[11px] block">Refundable Deposit</span>
                  <span className="text-lg font-bold font-mono text-gray-900 dark:text-gray-100">
                    {formatCurrency(vehicle.securityDeposit)}
                  </span>
                </div>
              )}

              {vehicle.extraKmCharge !== undefined && vehicle.extraKmCharge !== null && (
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                  <span className="text-gray-500 text-[11px] block">Extra KM Charge</span>
                  <span className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400">
                    ₹{vehicle.extraKmCharge}/km
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: PHOTOS ─── */}
      {activeTab === 'photos' && (
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                Vehicle Photos & Media Gallery
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Official photos of {vehicle.modelName} ({vehicle.registrationNumber || 'No plate'}) on record
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>Joined: {formatDate(vehicle.createdAt, 'dd MMM yyyy')}</span>
            </div>
          </div>

          {images.length === 0 ? (
            <div className="py-16 text-center bg-gray-50/50 dark:bg-dark-elevated/20 border border-dashed border-gray-200 dark:border-dark-border rounded-2xl p-6">
              <Camera className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                No photos uploaded
              </h4>
              <p className="text-xs text-gray-400 mt-1">
                There are no active photos registered for this vehicle.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <VehicleImageCard
                  key={img.id || idx}
                  src={img.imageUrl || img.url}
                  alt={`${vehicle.modelName} photo ${idx + 1}`}
                  isCover={img.id === coverImageId}
                  className="h-64"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 3: DOCUMENTS ─── */}
      {activeTab === 'documents' && (
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Compliance & Statutory Documents
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              RC, Insurance, PUC, Fitness and Commercial Permits for {vehicle.registrationNumber || vehicle.modelName}
            </p>
          </div>

          <DocumentList
            documents={documents}
            entityName={`${vehicle.modelName} (${vehicle.registrationNumber || 'No plate'})`}
            emptyMessage="No documents currently uploaded for this vehicle."
          />
        </div>
      )}

      {/* ─── TAB 4: BOOKING HISTORY ─── */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Rental Booking Records
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Detailed logs of customers who rented this vehicle, timeline schedules, and amounts
            </p>
          </div>

          <BookingStats stats={bookingStats} financialLabel="Total Revenue" />

          <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl overflow-hidden shadow-sm">
            <BookingHistoryTable
              bookings={bookings}
              hideVehicle={true}
              emptyMessage="No past or upcoming bookings recorded for this vehicle."
            />
          </div>
        </div>
      )}
    </div>
  );
}
