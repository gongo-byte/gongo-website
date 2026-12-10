import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { ShieldCheck, UserX, Store, Car, CheckCircle, ChevronRight, AlertCircle, X, Star } from 'lucide-react';
import { partnersService } from '../../services/partners.service';
import { PartnerShopsModal } from './PartnerShopsModal';

export function PartnersPage() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kycFilter, setKycFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [forceOverride, setForceOverride] = useState(false);
  const [alertBanner, setAlertBanner] = useState(null);
  const [selectedPartnerForShops, setSelectedPartnerForShops] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    partnersService.getPartners()
      .then((data) => {
        if (isMounted) setPartners(data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    partner: null,
    action: null,
  });

  const handleAction = (partner, action) => {
    setActionError('');
    setForceOverride(false);
    setConfirmState({
      isOpen: true,
      partner,
      action,
    });
  };

  const handleConfirmAction = async (reason) => {
    const { partner, action } = confirmState;
    if (!partner) return;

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
      setPartners((prev) =>
        prev.map((p) => {
          if (p.id === partner.id) {
            return {
              ...p,
              status: newStatus,
              isActive: action !== 'suspend',
            };
          }
          return p;
        })
      );

      setAlertBanner({
        type: 'success',
        message: `Partner "${partner.businessName}" has been successfully ${action === 'suspend' ? 'suspended' : 'reactivated'}.`,
      });

      setConfirmState({ isOpen: false, partner: null, action: null });
      setForceOverride(false);
    } catch (err) {
      console.error('Partner status update error:', err);
      const errMsg = err?.response?.data?.message || err?.message || 'Operation failed. Please try again.';
      setActionError(errMsg);
      // Auto-enable force option if active bookings detected
      if (errMsg.toLowerCase().includes('active') || errMsg.toLowerCase().includes('booking')) {
        setForceOverride(true);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return partners.filter((p) => {
      const matchKyc = kycFilter === 'all' ? true : p.kycStatus === kycFilter;
      if (!matchKyc) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        p.businessName?.toLowerCase().includes(q) ||
        p.partnerCode?.toLowerCase().includes(q) ||
        p.city?.toLowerCase().includes(q) ||
        p.businessType?.toLowerCase().includes(q) ||
        p.contactPhone?.includes(q) ||
        p.contactEmail?.toLowerCase().includes(q)
      );
    });
  }, [partners, kycFilter, searchQuery]);

  const columns = [
    {
      header: 'Partner Business',
      accessor: 'businessName',
      sortable: true,
      cell: ({ row }) => (
        <div className="group/cell">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="font-semibold text-gray-900 dark:text-gray-100 group-hover/cell:text-brand-500 transition-colors">
              {row.businessName}
            </p>
            {row.rating !== null && row.rating !== undefined && Number(row.rating) > 0 ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/40 text-[11px] font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>{Number(row.rating).toFixed(1)}</span>
                <span className="text-[10px] text-amber-600/80 dark:text-amber-500 font-normal">
                  ({row.reviewCount || 0} reviews)
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-dark-elevated text-[10px] font-medium text-gray-500 dark:text-gray-400 shrink-0">
                New
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{row.businessType} • {row.city}</p>
          <span className="font-mono text-[10px] text-brand-500 font-semibold">{row.partnerCode}</span>
        </div>
      ),
    },
    {
      header: 'Contact Info',
      accessor: 'contactPhone',
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-mono text-gray-900 dark:text-gray-100">{row.contactPhone}</p>
          <p className="text-gray-500 truncate max-w-[180px]">{row.contactEmail}</p>
        </div>
      ),
    },
    {
      header: 'Shops & Fleet',
      key: 'fleet',
      cell: ({ row }) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPartnerForShops(row);
          }}
          title="Click to view all shops and vehicles of this partner"
          className="group inline-flex items-center gap-3 text-xs px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-elevated hover:border-brand-500 hover:bg-brand-500/5 transition-all text-left"
        >
          <span className="inline-flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300 group-hover:text-brand-500">
            <Store className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-500" />
            <span className="font-semibold">{row.shopCount}</span> {row.shopCount === 1 ? 'Shop' : 'Shops'}
          </span>
          <span className="text-gray-300 dark:text-gray-600">•</span>
          <span className="inline-flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300 group-hover:text-brand-500">
            <Car className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-500" />
            <span className="font-semibold">{row.vehicleCount}</span> Fleet
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-500 transition-transform group-hover:translate-x-0.5" />
        </button>
      ),
    },
    {
      header: 'Total Bookings',
      key: 'totalBookings',
      cell: ({ row }) => {
        const total = row.totalBookings ?? 0;
        return (
          <div className="text-xs">
            <span className="font-bold text-gray-900 dark:text-gray-100">
              {total} {total === 1 ? 'Booking' : 'Bookings'}
            </span>
            <p className="text-[10px] text-gray-500">
              {row.vehicleCount || 0} vehicles • {row.city || 'Verified'}
            </p>
          </div>
        );
      },
    },
    {
      header: 'KYC Status',
      accessor: 'kycStatus',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Account Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/partners/${row.id}`); }}
            title="View Partner Shops & Fleet"
            className="p-1.5 rounded-lg text-brand-500 hover:bg-brand-500/10 transition-colors"
          >
            <Store className="w-4 h-4" />
          </button>

          {row.kycStatus !== 'verified' && row.kycStatus !== 'approved' && (
            <button
              onClick={(e) => { e.stopPropagation(); navigate(ROUTES.VERIFY_PARTNERS); }}
              className="px-2.5 py-1 text-xs rounded-md bg-brand-500/10 text-brand-500 hover:bg-brand-500 hover:text-white font-medium transition-colors"
            >
              Verify KYC
            </button>
          )}

          {row.status === 'active' ? (
            <button
              onClick={(e) => { e.stopPropagation(); handleAction(row, 'suspend'); }}
              title="Suspend Partner"
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
            >
              <UserX className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); handleAction(row, 'restore'); }}
              title="Reactivate Partner"
              className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/10 transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Partner Management"
        description="Administer marketplace vehicle partners, verify business credentials, and monitor fleet allocations. Click any partner to view all their shops and vehicles."
      />

      {alertBanner && (
        <div
          className={`mb-4 p-4 rounded-xl flex items-center justify-between border ${
            alertBanner.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-400'
          }`}
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {alertBanner.type === 'success' ? (
              <CheckCircle className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span>{alertBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setAlertBanner(null)}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={filtered}
        total={filtered.length}
        page={1}
        limit={10}
        loading={loading}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search by business name, partner code, city, phone..."
        onRowClick={(partner) => navigate(`/partners/${partner.id}`)}
        filterSlot={
          <select
            value={kycFilter}
            onChange={(e) => setKycFilter(e.target.value)}
            className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200"
          >
            <option value="all">All KYC Statuses</option>
            <option value="verified">Verified Only</option>
            <option value="under_review">Under Review</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        }
      />

      {/* Confirm Suspend/Restore Dialog */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={() => {
          setConfirmState({ isOpen: false, partner: null, action: null });
          setActionError('');
          setForceOverride(false);
        }}
        onConfirm={handleConfirmAction}
        isLoading={actionLoading}
        errorMessage={actionError}
        title={`${confirmState.action?.toUpperCase()} Partner Account`}
        message={`Are you sure you want to ${confirmState.action} ${confirmState.partner?.businessName}? This will prevent new vehicle additions and require administrative reinstatement.`}
        requireReason={true}
        variant={confirmState.action === 'restore' ? 'primary' : 'danger'}
        confirmLabel={`Confirm ${confirmState.action}`}
        extraSlot={
          confirmState.action === 'suspend' ? (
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

      <PartnerShopsModal
        isOpen={Boolean(selectedPartnerForShops)}
        onClose={() => setSelectedPartnerForShops(null)}
        partner={selectedPartnerForShops}
      />
    </div>
  );
}
