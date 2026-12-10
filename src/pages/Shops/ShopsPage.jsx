import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MapPin, Phone, Clock, Store, Car, ChevronRight, X, Calendar, Star } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { shopsService } from '../../services/shops.service';
import { ShopVehiclesModal } from './ShopVehiclesModal';

export function ShopsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const pageFromUrl = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const [totalCount, setTotalCount] = useState(0);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedShopForVehicles, setSelectedShopForVehicles] = useState(null);
  const navigate = useNavigate();

  const pageSize = 10;
  const partnerIdParam = searchParams.get('partnerId');
  const partnerNameParam = searchParams.get('partner');

  // Synchronize state when URL page parameter changes (e.g. forward/back buttons or refresh)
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
    if (statusFilter !== 'all') queryParams.status = statusFilter;
    if (partnerIdParam) queryParams.partnerId = partnerIdParam;

    shopsService.getShops(queryParams)
      .then((data) => {
        if (!isMounted) return;
        setShops(data);
        const total = data.pagination?.total !== undefined ? data.pagination.total : (data.total !== undefined ? data.total : (Array.isArray(data) ? data.length : 0));
        setTotalCount(total);
      })
      .catch((err) => {
        console.error('Failed to load shops:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [currentPage, searchQuery, statusFilter, partnerIdParam]);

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

  const handleStatusFilterChange = (val) => {
    setStatusFilter(val);
    if (currentPage !== 1) {
      setCurrentPage(1);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('page');
      setSearchParams(nextParams);
    }
  };

  const handleClearPartnerFilter = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('partnerId');
    nextParams.delete('partner');
    nextParams.delete('page');
    setCurrentPage(1);
    setSearchParams(nextParams);
  };

  const columns = [
    {
      header: 'Shop Details',
      accessor: 'name',
      sortable: true,
      cell: ({ row }) => (
        <div className="group/cell">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-900 dark:text-gray-100 group-hover/cell:text-brand-500 transition-colors">
              {row.name}
            </span>
            {row.rating !== null && row.rating !== undefined && Number(row.rating) > 0 ? (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20 shrink-0">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                <span>{Number(row.rating).toFixed(1)}</span>
                <span className="text-gray-400 dark:text-gray-500 text-[10px]">
                  ({row.reviewCount || 0} {row.reviewCount === 1 ? 'review' : 'reviews'})
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20 shrink-0">
                New
              </span>
            )}
          </div>
          <p className="text-xs text-brand-500 font-medium">{row.partnerName}</p>
          <span className="font-mono text-[10px] text-gray-400">{row.id}</span>
        </div>
      ),
    },
    {
      header: 'Location',
      accessor: 'city',
      cell: ({ row }) => (
        <div className="text-xs">
          <div className="inline-flex items-center gap-1 font-semibold text-gray-900 dark:text-gray-100">
            <MapPin className="w-3.5 h-3.5 text-gray-400" />
            {row.area}, {row.city}
          </div>
          <p className="text-gray-500 text-[11px] truncate max-w-[200px]">{row.address}</p>
        </div>
      ),
    },
    {
      header: 'Hours & Contact',
      accessor: 'phone',
      cell: ({ row }) => (
        <div className="text-xs space-y-0.5">
          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
            <Clock className="w-3 h-3 text-gray-400" />
            <span>{row.operatingHours}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500 font-mono">
            <Phone className="w-3 h-3 text-gray-400" />
            <span>{row.phone}</span>
          </div>
        </div>
      ),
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
      header: 'Assigned Vehicles',
      accessor: 'vehicleCount',
      sortable: true,
      cell: ({ row, value }) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedShopForVehicles(row);
          }}
          title="Click to view vehicles of this shop"
          className="group inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-elevated hover:border-brand-500 hover:bg-brand-500/5 transition-all"
        >
          <Car className="w-3.5 h-3.5 text-brand-500" />
          <span className="font-bold text-xs text-gray-900 dark:text-gray-100 group-hover:text-brand-500">
            {value} vehicles
          </span>
          <ChevronRight className="w-3 h-3 text-gray-400 group-hover:text-brand-500 transition-transform group-hover:translate-x-0.5" />
        </button>
      ),
    },
    {
      header: 'Verification',
      accessor: 'verificationStatus',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/shops/${row.id}`);
          }}
          title="View Shop Vehicles"
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-brand-500/10 text-brand-500 hover:bg-brand-500 hover:text-white transition-colors"
        >
          <Car className="w-3.5 h-3.5" />
          <span>Vehicles</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Rental Shops"
        description="Locations where customers pick up and return vehicles. Every shop belongs to a verified partner. Click any shop to view its vehicle inventory."
      />

      {/* Active Partner Filter Banner if arrived with ?partnerId or ?partner */}
      {(partnerIdParam || partnerNameParam) && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-xs">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-brand-500" />
            <span className="font-medium text-gray-700 dark:text-gray-200">
              Showing shops belonging to partner:
            </span>
            <span className="font-bold text-brand-600 dark:text-brand-400">
              {partnerNameParam || partnerIdParam}
            </span>
          </div>
          <button
            onClick={handleClearPartnerFilter}
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 transition-colors"
          >
            <X className="w-3 h-3" />
            <span>Clear Filter</span>
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={shops}
        total={totalCount}
        page={currentPage}
        limit={pageSize}
        loading={loading}
        onPageChange={handlePageChange}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by shop name, partner, area, city or phone..."
        onRowClick={(shop) => navigate(`/shops/${shop.id}`)}
        filterSlot={
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value)}
            className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200"
          >
            <option value="all">All Statuses</option>
            <option value="verified">Verified Only</option>
            <option value="under_review">Under Review</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended</option>
          </select>
        }
      />

      <ShopVehiclesModal
        isOpen={Boolean(selectedShopForVehicles)}
        onClose={() => setSelectedShopForVehicles(null)}
        shop={selectedShopForVehicles}
      />
    </div>
  );
}
