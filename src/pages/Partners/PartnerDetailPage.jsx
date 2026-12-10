import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { DocumentList } from '../../components/common/DocumentList';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { ROUTES } from '../../constants/routes';
import {
  Store,
  Car,
  MapPin,
  Clock,
  Phone,
  Mail,
  Search,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Percent,
  FileText,
  IndianRupee,
  TrendingUp,
  Building2,
  Loader2,
  AlertCircle,
  RefreshCw,
  UserX,
  CheckCircle,
  X,
  Star,
} from 'lucide-react';
import { partnersService } from '../../services/partners.service';

export function PartnerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('shops');
  const [searchQuery, setSearchQuery] = useState('');
  const [partner, setPartner] = useState(null);
  const [shops, setShops] = useState([]);
  const [partnerDocuments, setPartnerDocuments] = useState([]);
  const [bookingStats, setBookingStats] = useState({ total: 0, upcoming: 0, active: 0, completed: 0, cancelled: 0 });
  const [partnerRevenue, setPartnerRevenue] = useState(0);
  const [gongoEarnings, setGongoEarnings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, action: null });
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [forceOverride, setForceOverride] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');

  const handleConfirmAction = async (reason) => {
    if (!partner || !confirmDialog.action) return;
    const action = confirmDialog.action;
    setActionLoading(true);
    setActionError('');
    try {
      if (action === 'suspend') {
        await partnersService.suspendPartner(partner.id, {
          reason,
          force: forceOverride,
        });
      } else {
        await partnersService.reactivatePartner(partner.id, {
          reason,
        });
      }
      const newStatus = action === 'suspend' ? 'suspended' : 'active';
      setPartner((prev) => ({
        ...prev,
        status: newStatus,
        isActive: action !== 'suspend',
      }));
      setActionSuccessMessage(`Partner account has been successfully ${action === 'suspend' ? 'suspended' : 'reactivated'}.`);
      setConfirmDialog({ isOpen: false, action: null });
      setForceOverride(false);
    } catch (err) {
      console.error('Partner status update error:', err);
      const errMsg = err?.response?.data?.message || err?.message || 'Operation failed. Please try again.';
      setActionError(errMsg);
      if (errMsg.toLowerCase().includes('active') || errMsg.toLowerCase().includes('booking')) {
        setForceOverride(true);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const fetchPartnerData = () => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    // Fetch primary partner profile first
    partnersService.getPartnerById(id)
      .then((p) => {
        if (!isMounted) return;
        if (!p) {
          setError({ status: 404, message: 'Partner not found' });
          return;
        }
        setPartner(p);

        // Concurrently fetch non-critical secondary details
        Promise.allSettled([
          partnersService.getPartnerShops(id),
          partnersService.getPartnerDocuments(id),
          partnersService.getPartnerStats(id),
        ]).then(([shpsRes, docsRes, statsRes]) => {
          if (!isMounted) return;
          if (shpsRes.status === 'fulfilled' && Array.isArray(shpsRes.value)) {
            setShops(shpsRes.value);
          }
          if (docsRes.status === 'fulfilled' && Array.isArray(docsRes.value)) {
            setPartnerDocuments(docsRes.value);
          }
          if (statsRes.status === 'fulfilled' && statsRes.value) {
            const stats = statsRes.value;
            setBookingStats({
              total: stats.totalBookings || 0,
              upcoming: stats.upcomingBookings || 0,
              active: stats.activeBookings || 0,
              completed: stats.completedBookings || 0,
              cancelled: stats.cancelledBookings || 0,
            });
            setPartnerRevenue(stats.totalGrossRevenue || stats.revenue || 0);
            setGongoEarnings(stats.gongoCommission || stats.commission || 0);
          }
        });
      })
      .catch((err) => {
        if (!isMounted) return;
        const status = err.status || err.statusCode || 500;
        setError({
          status,
          message: err.message || 'Failed to retrieve partner profile',
        });
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  };

  useEffect(() => {
    return fetchPartnerData();
  }, [id]);

  const filteredShops = useMemo(() => {
    return shops.filter((s) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        (s.name || s.shopName || '').toLowerCase().includes(q) ||
        (s.area || '').toLowerCase().includes(q) ||
        (s.city || '').toLowerCase().includes(q) ||
        (s.address || s.shopAddress || '').toLowerCase().includes(q) ||
        (s.phone || '').includes(q)
      );
    });
  }, [shops, searchQuery]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-brand-500" />
        <p className="text-sm text-gray-500">Loading partner details...</p>
      </div>
    );
  }

  if (error || !partner) {
    const is404 = error?.status === 404 || (!partner && !error);
    const isAuth = error?.status === 401;
    const isForbidden = error?.status === 403;
    const isNetwork = error?.status === 0 || error?.status === 'network';

    let title = 'Partner Not Found';
    let description = `No partner with ID ${id} exists.`;
    if (isAuth) {
      title = 'Authentication Required';
      description = 'Your session has expired. Please log in again to view this partner.';
    } else if (isForbidden) {
      title = 'Access Denied';
      description = 'You do not have administrative permissions to view this partner.';
    } else if (isNetwork) {
      title = 'Connection Error';
      description = 'Unable to reach the server. Please check your internet connection.';
    } else if (!is404) {
      title = 'Server Error';
      description = error?.message || 'An unexpected error occurred while loading this partner.';
    }

    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        {is404 ? (
          <Building2 className="w-14 h-14 text-gray-300 dark:text-gray-600" />
        ) : (
          <AlertCircle className="w-14 h-14 text-rose-400" />
        )}
        <h2 className="text-lg font-bold text-gray-700 dark:text-gray-300">{title}</h2>
        <p className="text-sm text-gray-500 max-w-md text-center">{description}</p>
        <div className="flex items-center gap-3 mt-2">
          <Button variant="outline" icon={ArrowLeft} onClick={() => navigate(ROUTES.PARTNERS)}>
            Back to Partners
          </Button>
          {!is404 && (
            <Button variant="primary" icon={RefreshCw} onClick={fetchPartnerData}>
              Try Again
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── Page Title Bar ─── */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(ROUTES.PARTNERS)}
          className="p-2 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
          title="Back to Partners"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Partners / Detail</p>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100 leading-tight">
            {partner.businessName}
          </h1>
        </div>
      </div>

      {actionSuccessMessage && (
        <div className="p-4 rounded-xl flex items-center justify-between border bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <CheckCircle className="w-5 h-5 shrink-0" />
            <span>{actionSuccessMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccessMessage('')}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ─── Partner Profile Header Card ─── */}
      <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-dark-border">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            {/* Left: Identity */}
            <div className="flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {partner.businessName}
                </h2>
                {partner.rating !== null && partner.rating !== undefined && Number(partner.rating) > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{Number(partner.rating).toFixed(1)}</span>
                    <span className="text-gray-400 dark:text-gray-500 text-[10px]">
                      ({partner.reviewCount || 0} {partner.reviewCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20">
                    New
                  </span>
                )}
                <span className="font-mono text-xs text-brand-500 font-semibold bg-brand-500/10 px-2 py-0.5 rounded">
                  {partner.partnerCode}
                </span>
                <Badge status={partner.status} />
                <Badge status={partner.kycStatus} />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {partner.businessType} • {partner.city}
              </p>

              {partner.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 max-w-2xl">
                  {partner.description}
                </p>
              )}

              <div className="flex items-center gap-5 text-sm text-gray-600 dark:text-gray-300 mt-3 flex-wrap">
                <span className="flex items-center gap-1.5 font-mono">
                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                  {partner.contactPhone}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                  {partner.contactEmail}
                </span>
                <span className="flex items-center gap-1.5 font-semibold text-brand-600 dark:text-brand-400">
                  <Percent className="w-3.5 h-3.5" />
                  Commission: {partner.commissionRate}%
                </span>
              </div>
            </div>

            {/* Right: Actions & Since */}
            <div className="flex items-center gap-3 shrink-0 flex-wrap">
              <div className="px-4 py-2 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border text-right">
                <span className="text-[11px] text-gray-400 block">Partner Since</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {formatDate(partner.createdAt, 'dd MMM yyyy')}
                </span>
              </div>

              {partner.kycStatus !== 'verified' && partner.kycStatus !== 'approved' && (
                <Button
                  variant="primary"
                  icon={ShieldCheck}
                  onClick={() => navigate(ROUTES.VERIFY_PARTNERS)}
                >
                  Verify KYC
                </Button>
              )}

              {partner.status === 'active' ? (
                <Button
                  variant="outline"
                  icon={UserX}
                  onClick={() => {
                    setActionError('');
                    setForceOverride(false);
                    setConfirmDialog({ isOpen: true, action: 'suspend' });
                  }}
                  className="!text-rose-600 !border-rose-300 dark:!border-rose-800 hover:!bg-rose-50 dark:hover:!bg-rose-950/30"
                >
                  Suspend Partner
                </Button>
              ) : (
                <Button
                  variant="outline"
                  icon={CheckCircle}
                  onClick={() => {
                    setActionError('');
                    setForceOverride(false);
                    setConfirmDialog({ isOpen: true, action: 'reactivate' });
                  }}
                  className="!text-emerald-600 !border-emerald-300 dark:!border-emerald-800 hover:!bg-emerald-50 dark:hover:!bg-emerald-950/30"
                >
                  Reactivate Partner
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* ─── Stats + Financials Grid ─── */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Stat Cards */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {/* Shops */}
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-brand-500/10 text-brand-500">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-gray-500 block">Total Shops</span>
                <span className="text-xl font-bold text-gray-900 dark:text-gray-100">{shops.length}</span>
              </div>
            </div>

            {/* Fleet */}
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-500">
                <Car className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-gray-500 block">Fleet Count</span>
                <span className="text-xl font-bold text-gray-900 dark:text-gray-100">{partner.vehicleCount}</span>
              </div>
            </div>

            {/* Bookings */}
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center gap-3 col-span-2 sm:col-span-1">
              <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-500">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-gray-500 block">Total Bookings</span>
                <span className="text-xl font-bold text-gray-900 dark:text-gray-100">{bookingStats.total}</span>
                <span className="text-[10px] text-gray-400 block">
                  {bookingStats.completed} done • {bookingStats.active} active
                </span>
              </div>
            </div>

            {/* KYC Info row */}
            <div className="col-span-2 sm:col-span-3 p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span className="text-gray-500">KYC Status:</span>
                <Badge status={partner.kycStatus} />
              </div>
            </div>
          </div>

          {/* Financial Card */}
          <div className="bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border rounded-xl overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border flex items-center justify-between">
              <span className="text-[11px] font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-brand-500" />
                Partner Financials
              </span>
              <span className="text-[10px] text-brand-600 dark:text-brand-400 font-semibold bg-brand-500/10 px-2 py-0.5 rounded">
                Rate: {partner.commissionRate}%
              </span>
            </div>

            <div className="p-4 border-b border-gray-200 dark:border-dark-border flex-1">
              <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block">
                Partner Revenue
              </span>
              <span className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-mono mt-0.5 block">
                {formatCurrency(partnerRevenue)}
              </span>
              <span className="text-[10px] text-gray-400 block mt-0.5">Total realized booking volume</span>
            </div>

            <div className="p-4 bg-orange-50/60 dark:bg-orange-950/20">
              <span className="text-[11px] font-medium text-brand-700 dark:text-brand-300 block">
                GONGO Earnings
              </span>
              <span className="text-2xl font-bold text-brand-600 dark:text-brand-400 font-mono mt-0.5 block">
                {formatCurrency(gongoEarnings)}
              </span>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 block mt-0.5">
                Platform commission ({partner.commissionRate}%)
              </span>
            </div>
          </div>
        </div>

        {/* ─── Tabs ─── */}
        <div className="flex items-center gap-1 px-6 border-t border-gray-100 dark:border-dark-border">
          <button
            type="button"
            onClick={() => setActiveTab('shops')}
            className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'shops'
                ? 'border-brand-500 text-brand-500'
                : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <Store className="w-4 h-4" />
            Rental Shops ({shops.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('documents')}
            className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'documents'
                ? 'border-brand-500 text-brand-500'
                : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Documents ({partnerDocuments.length})
          </button>
        </div>
      </div>

      {/* ─── TAB 1: SHOPS ─── */}
      {activeTab === 'shops' && (
        <div className="space-y-4">
          {/* Search + Hint */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="w-full sm:w-80">
              <Input
                placeholder="Search shops by name, area, address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={Search}
                className="text-sm"
              />
            </div>
            <span className="text-xs text-gray-500 hidden sm:block">
              Click any shop to view its full vehicle inventory
            </span>
          </div>

          {/* Shop Cards */}
          {filteredShops.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-dark-card border border-dashed border-gray-300 dark:border-dark-border rounded-2xl">
              <Store className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">No shops found</h3>
              <p className="text-xs text-gray-500 mt-1">
                {searchQuery
                  ? 'Try a different search keyword.'
                  : 'No rental outlets are registered for this partner.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredShops.map((shop) => (
                <div
                  key={shop.id}
                  onClick={() => navigate(`/shops/${shop.id}`)}
                  className="group bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-5 shadow-sm hover:border-brand-500 hover:shadow-md transition-all cursor-pointer"
                >
                  {/* Shop Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-500 shrink-0 mt-0.5">
                        <Store className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-gray-900 dark:text-gray-100 group-hover:text-brand-500 transition-colors text-base">
                            {shop.name}
                          </h3>
                          <span className="font-mono text-[10px] text-gray-400 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded">
                            {shop.id}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge status={shop.status} />
                          <Badge status={shop.verificationStatus} />
                        </div>
                      </div>
                    </div>

                    {/* Fleet badge */}
                    <div className="shrink-0 text-right">
                      <span className="text-[10px] text-gray-400 block">Fleet</span>
                      <span className="inline-flex items-center gap-1 font-bold text-sm text-gray-900 dark:text-gray-100">
                        <Car className="w-3.5 h-3.5 text-brand-500" />
                        {shop.vehicleCount}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="mt-4 space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {shop.area}, {shop.city}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="truncate">{shop.address}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        {shop.operatingHours}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Phone className="w-3 h-3 text-gray-400" />
                        {shop.phone}
                      </span>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="mt-4 pt-3.5 border-t border-gray-100 dark:border-dark-border flex items-center justify-end">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 group-hover:text-brand-600 transition-colors">
                      View Vehicle Inventory
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 2: DOCUMENTS ─── */}
      {activeTab === 'documents' && (
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Partner Regulatory & Business Documents
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              PAN, GST Certificate, Rental Operator License, Shop Leases, and Bank Mandates for{' '}
              {partner.businessName}
            </p>
          </div>

          <DocumentList
            documents={partnerDocuments}
            entityName={partner.businessName}
            categories={['All', 'Identity', 'Business', 'Address', 'Bank']}
            emptyMessage="No partner documents found."
          />
        </div>
      )}

      {/* Confirm Suspend/Reactivate Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => {
          setConfirmDialog({ isOpen: false, action: null });
          setActionError('');
          setForceOverride(false);
        }}
        onConfirm={handleConfirmAction}
        isLoading={actionLoading}
        errorMessage={actionError}
        title={`${confirmDialog.action?.toUpperCase()} Partner Account`}
        message={`Are you sure you want to ${confirmDialog.action} ${partner.businessName}? This will prevent new vehicle additions and update operational marketplace visibility.`}
        requireReason={true}
        variant={confirmDialog.action === 'reactivate' ? 'primary' : 'danger'}
        confirmLabel={`Confirm ${confirmDialog.action}`}
        extraSlot={
          confirmDialog.action === 'suspend' ? (
            <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-gray-700 dark:text-gray-300 mt-2 p-2.5 rounded-lg bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
              <input
                type="checkbox"
                checked={forceOverride}
                onChange={(e) => setForceOverride(e.target.checked)}
                className="mt-0.5 rounded text-brand-500 focus:ring-brand-500 border-gray-300 dark:border-dark-border"
              />
              <span>
                <span className="font-semibold text-rose-600 dark:text-rose-400">Force suspension:</span> Override check if partner has active or upcoming bookings.
              </span>
            </label>
          ) : null
        }
      />
    </div>
  );
}
