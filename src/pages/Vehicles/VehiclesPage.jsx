import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  ShieldCheck,
  ShieldAlert,
  Eye,
  Store,
  Gauge,
  Shield,
  FileCheck,
  X,
  Car,
  ChevronRight,
  Calendar,
  Star,
} from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { vehiclesService } from '../../services/vehicles.service';

export function VehiclesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageFromUrl = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
  const typeParam = searchParams.get('type') || searchParams.get('category') || searchParams.get('vehicleType');
  const cityParam = searchParams.get('city') || searchParams.get('location');
  const dateParam = searchParams.get('date') || searchParams.get('pickupDate');

  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(cityParam || searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState(typeParam ? typeParam.toLowerCase() : 'all');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const navigate = useNavigate();

  const shopParam = searchParams.get('shop');
  const shopIdParam = searchParams.get('shopId');

  // Synchronize state when URL page parameter changes
  useEffect(() => {
    const p = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
    if (p !== currentPage) {
      setCurrentPage(p);
    }
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const queryParams = {
      page: currentPage,
      limit: pageSize,
    };
    if (searchQuery.trim()) queryParams.search = searchQuery.trim();
    if (categoryFilter !== 'all') queryParams.category = categoryFilter;
    if (verificationFilter !== 'all') queryParams.verificationStatus = verificationFilter;
    if (shopIdParam) queryParams.shopId = shopIdParam;

    vehiclesService.getVehicles(queryParams)
      .then((data) => {
        if (!isMounted) return;
        setVehicles(data);
        const total = data.pagination?.total !== undefined
          ? data.pagination.total
          : (data.total !== undefined ? data.total : (Array.isArray(data) ? data.length : 0));
        setTotalCount(total);
      })
      .catch((err) => {
        console.error('Failed to load vehicles:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [currentPage, pageSize, searchQuery, categoryFilter, verificationFilter, shopIdParam]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    const nextParams = new URLSearchParams(searchParams);
    if (newPage > 1) {
      nextParams.set('page', String(newPage));
    } else {
      nextParams.delete('page');
    }
    setSearchParams(nextParams);
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    if (currentPage !== 1) {
      setCurrentPage(1);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('page');
      setSearchParams(nextParams);
    }
  };

  const handleCategoryChange = (val) => {
    setCategoryFilter(val);
    if (currentPage !== 1) {
      setCurrentPage(1);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('page');
      setSearchParams(nextParams);
    }
  };

  const handleVerificationChange = (val) => {
    setVerificationFilter(val);
    if (currentPage !== 1) {
      setCurrentPage(1);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('page');
      setSearchParams(nextParams);
    }
  };

  const handleClearShopFilter = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('shop');
    nextParams.delete('shopId');
    nextParams.delete('page');
    setCurrentPage(1);
    setSearchParams(nextParams);
  };

  const handleClearSearchFilter = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('type');
    nextParams.delete('category');
    nextParams.delete('vehicleType');
    nextParams.delete('city');
    nextParams.delete('location');
    nextParams.delete('date');
    nextParams.delete('pickupDate');
    nextParams.delete('page');
    setCurrentPage(1);
    setSearchParams(nextParams);
    setSearchQuery('');
    setCategoryFilter('all');
  };

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    vehicle: null,
    action: null, // 'activate' | 'deactivate'
  });
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const handleAction = (vehicle, action) => {
    setConfirmState({
      isOpen: true,
      vehicle,
      action,
    });
  };

  const handleConfirmAction = async (reason) => {
    const { vehicle, action } = confirmState;
    if (!vehicle) return;

    const isDeactivate = action === 'deactivate';
    setActionLoadingId(vehicle.id);
    try {
      if (isDeactivate) {
        await vehiclesService.deactivateVehicle(vehicle.id, reason || 'Deactivated by Admin');
      } else {
        await vehiclesService.activateVehicle(vehicle.id, reason || 'Activated by Admin');
      }

      setVehicles((prev) =>
        prev.map((v) => {
          if (v.id === vehicle.id) {
            return {
              ...v,
              manualStatus: isDeactivate ? 'offline' : 'online',
              status: isDeactivate ? 'deactivated' : (v.rentalStatus || 'available'),
              isAvailable: !isDeactivate,
              offlineReason: isDeactivate ? reason : '',
            };
          }
          return v;
        })
      );

      setConfirmState({ isOpen: false, vehicle: null, action: null });
    } catch (err) {
      console.error('Failed to update vehicle status:', err);
      alert(err?.response?.data?.message || err?.message || 'Failed to update vehicle status');
    } finally {
      setActionLoadingId(null);
    }
  };

  const columns = [
    {
      header: 'Vehicle & Photo',
      accessor: 'modelName',
      sortable: true,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border overflow-hidden shrink-0 shadow-xs relative flex items-center justify-center">
            {row.coverImageUrl ? (
              <img
                src={row.coverImageUrl}
                alt={row.modelName}
                className="w-full h-full object-cover group-hover/cell:scale-105 transition-transform duration-200"
                onError={(e) => {
                  e.target.style.display = 'none';
                  if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className={`w-full h-full flex items-center justify-center text-gray-400 ${
                row.coverImageUrl ? 'hidden' : 'flex'
              }`}
            >
              <Car className="w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div className="group/cell min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="font-semibold text-gray-900 dark:text-gray-100 group-hover/cell:text-brand-500 transition-colors truncate">
                {row.modelName}
              </p>
              {row.rating !== null && row.rating !== undefined && Number(row.rating) > 0 ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/40 text-[11px] font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{Number(row.rating).toFixed(1)}</span>
                  <span className="text-[10px] text-amber-600/80 dark:text-amber-500 font-normal">
                    ({row.reviewCount || 0})
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-dark-elevated text-[10px] font-medium text-gray-500 dark:text-gray-400 shrink-0">
                  New
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
              <span className="font-medium text-brand-500">{row.category}</span>
              <span>•</span>
              <span>{row.brand}</span>
              <span>•</span>
              <span>{row.manufactureYear}</span>
            </div>
            <span className="font-mono text-[10px] text-gray-400">{row.id}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Registration',
      accessor: 'registrationNumber',
      cell: ({ row }) => (
        <div className="text-xs">
          <span className="font-mono font-bold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-dark-elevated px-2 py-0.5 rounded border border-gray-300 dark:border-dark-border">
            {row.registrationNumber}
          </span>
          <p className="text-[11px] text-gray-500 mt-1">{row.color} • {row.engineCapacity}</p>
        </div>
      ),
    },
    {
      header: 'Tariff / Price',
      accessor: 'pricePerDay',
      sortable: true,
      cell: ({ row }) => {
        const hasDaily = (row.pricePerDay || 0) > 0;
        const hasHourly = (row.pricePerHour || 0) > 0;
        return (
          <div className="text-xs">
            <div className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
              {hasDaily ? (
                <>
                  {formatCurrency(row.pricePerDay)}
                  <span className="text-[10px] text-gray-500 font-normal"> /day</span>
                </>
              ) : hasHourly ? (
                <>
                  {formatCurrency(row.pricePerHour)}
                  <span className="text-[10px] text-gray-500 font-normal"> /hr</span>
                </>
              ) : (
                <span className="text-gray-400 font-sans">₹0.00</span>
              )}
            </div>
            {hasHourly && hasDaily ? (
              <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                {formatCurrency(row.pricePerHour)}/hr
              </p>
            ) : null}
            {row.securityDeposit > 0 ? (
              <p className="text-[10px] text-gray-400 mt-0.5">
                Dep: {formatCurrency(row.securityDeposit)}
              </p>
            ) : null}
          </div>
        );
      },
    },
    {
      header: 'Date of Joining',
      accessor: 'createdAt',
      sortable: true,
      cell: ({ value }) => (
        <div className="text-xs">
          <div className="inline-flex items-center gap-1.5 font-medium text-gray-900 dark:text-gray-100">
            <Calendar className="w-3.5 h-3.5 text-brand-500" />
            <span>{formatDate(value, 'dd MMM yyyy')}</span>
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">{formatDate(value, 'hh:mm a')}</p>
        </div>
      ),
    },
    {
      header: 'Odometer & Helmets',
      accessor: 'currentOdometer',
      sortable: true,
      cell: ({ row }) => (
        <div className="text-xs">
          <div className="flex items-center gap-1 text-gray-700 dark:text-gray-300 font-mono">
            <Gauge className="w-3.5 h-3.5 text-gray-400" />
            <span>{row.currentOdometer?.toLocaleString()} km</span>
          </div>
          <p className="text-[11px] text-gray-500">
            {row.helmetIncluded ? 'Helmet Included' : 'No Helmet'}
          </p>
        </div>
      ),
    },
    {
      header: 'Shop & Partner',
      accessor: 'shopName',
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-medium text-gray-900 dark:text-gray-100">{row.shopName}</p>
          <p className="text-gray-500 text-[11px]">{row.partnerName}</p>
        </div>
      ),
    },
    {
      header: 'Verification',
      accessor: 'verificationStatus',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Fleet Status',
      accessor: 'status',
      cell: ({ row }) => {
        const isDeactivated = row.manualStatus === 'offline' || row.status === 'blocked' || row.status === 'deactivated';
        if (isDeactivated) {
          return (
            <div className="space-y-1">
              <Badge status="deactivated" label="Deactivated" />
              <div className="text-[10px] text-rose-500 font-medium">
                {row.offlineReason ? `Offline: ${row.offlineReason}` : 'Deactivated by Admin'}
              </div>
            </div>
          );
        }

        const isOngoing = row.status === 'active' || row.rentalStatus === 'active' || row.activeBooking?.isOngoing;
        const isBooked = row.isBooked || row.status === 'booked' || row.rentalStatus === 'booked' || !!row.activeBooking;

        return (
          <div className="space-y-1">
            <Badge status={isOngoing ? 'active' : isBooked ? 'booked' : 'active'} label={isOngoing ? 'On Trip' : isBooked ? 'Booked' : 'Active'} />
            <div className="text-[10px]">
              {isOngoing ? (
                <span className="text-blue-500 font-medium">On Active Trip</span>
              ) : isBooked ? (
                <span className="text-cyan-600 dark:text-cyan-400 font-medium">Booked / Reserved</span>
              ) : row.isAvailable ? (
                <span className="text-emerald-500 font-medium">Available in Search</span>
              ) : (
                <span className="text-gray-400">Not available</span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => {
        const isDeactivated = row.manualStatus === 'offline' || row.status === 'blocked' || row.status === 'deactivated';
        const isLoadingRow = actionLoadingId === row.id;

        return (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/vehicles/${row.id}`);
              }}
              title="View Full Vehicle Details, Documents & History"
              className="p-1.5 rounded-lg text-brand-500 hover:bg-brand-500/10 transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>

            {row.verificationStatus === 'under_review' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(ROUTES.VERIFY_VEHICLES);
                }}
                className="px-2.5 py-1 text-xs rounded-md bg-brand-500/10 text-brand-500 hover:bg-brand-500 hover:text-white font-medium transition-colors"
              >
                Verify Docs
              </button>
            )}

            {!isDeactivated ? (
              <button
                type="button"
                disabled={isLoadingRow || Boolean(actionLoadingId)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(row, 'deactivate');
                }}
                title="Deactivate Vehicle from Marketplace"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoadingRow ? (
                  <div className="w-3.5 h-3.5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5" />
                )}
                <span>Deactivate</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isLoadingRow || Boolean(actionLoadingId)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAction(row, 'activate');
                }}
                title="Activate Vehicle for Marketplace"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoadingRow ? (
                  <div className="w-3.5 h-3.5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                <span>Activate</span>
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Vehicle Inventory"
        description="Comprehensive marketplace fleet inventory. Every vehicle belongs to a partner and rental shop. Click any vehicle to view full technical specs, documents, and booking history."
      />

      {/* Active Shop Filter Banner */}
      {(shopParam || shopIdParam) && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-xs">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-brand-500" />
            <span className="font-medium text-gray-700 dark:text-gray-200">
              Showing vehicles assigned to shop:
            </span>
            <span className="font-bold text-brand-600 dark:text-brand-400">
              {shopParam || shopIdParam}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearShopFilter}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 transition-colors"
          >
            <X className="w-3 h-3" />
            <span>Clear Filter</span>
          </button>
        </div>
      )}

      {/* Quick Vehicle Finder Filter Banner */}
      {(typeParam || cityParam || dateParam) && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-primary-container/10 border border-primary-container/20 text-xs">
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-primary-container" />
            <span className="font-medium text-gray-700 dark:text-gray-200">
              Quick Finder filter applied:
            </span>
            <span className="font-bold text-primary-container">
              {[typeParam && `Type: ${typeParam}`, cityParam && `City: ${cityParam}`, dateParam && `Date: ${dateParam}`].filter(Boolean).join(' · ')}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearSearchFilter}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
            <span>Clear Filter</span>
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={vehicles}
        total={totalCount}
        page={currentPage}
        limit={pageSize}
        onPageChange={handlePageChange}
        onLimitChange={(newLimit) => {
          setPageSize(newLimit);
          setCurrentPage(1);
        }}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        isLoading={loading}
        onRowClick={(row) => navigate(`/vehicles/${row.id}`)}
        searchPlaceholder="Search by vehicle, registration number or shop..."
        filterSlot={
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200"
            >
              <option value="all">All Categories</option>
              <option value="bike">Bike</option>
              <option value="car">Car</option>
              <option value="scooter">Scooter</option>
              <option value="motorcycle">Motorcycle</option>
              <option value="scooty">Scooty</option>
              <option value="ev">EV</option>
            </select>

            <select
              value={verificationFilter}
              onChange={(e) => handleVerificationChange(e.target.value)}
              className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200"
            >
              <option value="all">All Verifications</option>
              <option value="verified">Verified Only</option>
              <option value="under_review">Under Review</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        }
      />

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, vehicle: null, action: null })}
        onConfirm={handleConfirmAction}
        title={`${confirmState.action === 'deactivate' ? 'Deactivate' : 'Activate'} Vehicle`}
        message={
          confirmState.action === 'deactivate'
            ? `Are you sure you want to deactivate ${confirmState.vehicle?.modelName} (${confirmState.vehicle?.registrationNumber})? It will immediately stop appearing in customer search results, but existing confirmed bookings will remain intact.`
            : `Are you sure you want to activate ${confirmState.vehicle?.modelName} (${confirmState.vehicle?.registrationNumber})? It will become eligible for customer search and booking discovery.`
        }
        requireReason={confirmState.action === 'deactivate'}
        variant={confirmState.action === 'deactivate' ? 'danger' : 'primary'}
        confirmLabel={confirmState.action === 'deactivate' ? 'Deactivate Vehicle' : 'Activate Vehicle'}
      />
    </div>
  );
}
