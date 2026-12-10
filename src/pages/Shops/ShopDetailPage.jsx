import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ROUTES } from '../../constants/routes';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Car,
  Store,
  MapPin,
  Clock,
  Phone,
  Search,
  ArrowLeft,
  Gauge,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Wrench,
  Loader2,
  RefreshCw,
  Calendar,
  Star,
} from 'lucide-react';
import { shopsService } from '../../services/shops.service';

export function ShopDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [shop, setShop] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState(null);

  const fetchShopData = () => {
    let isMounted = true;
    setLoading(true);
    setErrorState(null);

    // Fetch primary shop profile first
    shopsService.getShopById(id)
      .then((shopData) => {
        if (!isMounted) return;
        if (!shopData) {
          setErrorState({ status: 404, message: 'Shop not found' });
          return;
        }
        setShop(shopData);

        // Fetch vehicle fleet secondary
        shopsService.getShopVehicles(id)
          .then((vehiclesData) => {
            if (!isMounted) return;
            setVehicles(Array.isArray(vehiclesData) ? vehiclesData : (vehiclesData?.vehicles || []));
          })
          .catch((vErr) => {
            console.error('Failed to load shop vehicles:', vErr);
          });
      })
      .catch((err) => {
        if (!isMounted) return;
        const status = err.status || err.statusCode || 500;
        setErrorState({
          status,
          message: err.message || 'Failed to retrieve shop details',
        });
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  };

  useEffect(() => {
    return fetchShopData();
  }, [id]);

  const filteredVehicles = useMemo(() => {
    return vehicles.map((v) => ({
      ...v,
      modelName: v.modelName || v.model || 'Vehicle',
      registrationNumber: v.registrationNumber || v.plateNumber || '—',
      brand: v.brand || '—',
      category: v.category || 'Vehicle',
      manufactureYear: v.manufactureYear || v.year || '2024',
      dailyRate: v.dailyRate || v.pricePerDay || 0,
      totalTrips: v.totalTrips || v.tripsCount || 0,
      currentOdometer: v.currentOdometer || v.odometer || 0,
      coverImageUrl: v.coverImageUrl || v.cover_image_url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=500',
      createdAt: v.createdAt || v.created_at,
    })).filter((v) => {
      const matchSearch =
        !searchQuery.trim() ||
        v.modelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory =
        selectedCategory === 'all' ||
        v.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchSearch && matchCategory;
    });
  }, [vehicles, searchQuery, selectedCategory]);

  const stats = useMemo(() => ({
    total: vehicles.length,
    available: vehicles.filter((v) => v.isAvailable || v.status === 'active' || v.status === 'available').length,
    booked: vehicles.filter((v) => v.status === 'booked' || v.status === 'rented').length,
    maintenance: vehicles.filter((v) => v.status === 'maintenance').length,
  }), [vehicles]);

  const categories = ['all', 'Bike', 'Car', 'EV', 'Scooty'];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-brand-500" />
        <p className="text-sm text-gray-500">Loading shop profile and fleet...</p>
      </div>
    );
  }

  if (errorState || !shop) {
    const is404 = errorState?.status === 404 || (!shop && !errorState);
    const isAuth = errorState?.status === 401;
    const isForbidden = errorState?.status === 403;
    const isNetwork = errorState?.status === 0 || errorState?.status === 'network';

    let title = 'Shop Not Found';
    let description = `No shop with ID ${id} exists.`;
    if (isAuth) {
      title = 'Authentication Required';
      description = 'Your session has expired. Please log in again to view this shop.';
    } else if (isForbidden) {
      title = 'Access Denied';
      description = 'You do not have administrative permissions to view this shop.';
    } else if (isNetwork) {
      title = 'Connection Error';
      description = 'Unable to reach the server. Please check your internet connection.';
    } else if (!is404) {
      title = 'Server Error';
      description = errorState?.message || 'An unexpected error occurred while loading this shop.';
    }

    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        {is404 ? (
          <Store className="w-14 h-14 text-gray-300 dark:text-gray-600" />
        ) : (
          <AlertCircle className="w-14 h-14 text-rose-400" />
        )}
        <h2 className="text-lg font-bold text-gray-700 dark:text-gray-300">{title}</h2>
        <p className="text-sm text-gray-500 max-w-md text-center">{description}</p>
        <div className="flex items-center gap-3 mt-2">
          <Button variant="outline" icon={ArrowLeft} onClick={() => navigate(ROUTES.SHOPS)}>
            Back to Shops
          </Button>
          {!is404 && (
            <Button variant="primary" icon={RefreshCw} onClick={fetchShopData}>
              Try Again
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── Breadcrumb back button ─── */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
          title="Go Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Partners / {shop.partnerName} / Shops
          </p>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100 leading-tight">
            {shop.name}
          </h1>
        </div>
      </div>

      {/* ─── Shop Profile Card ─── */}
      <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-brand-500/10 text-brand-500 shrink-0">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {shop.name}
                  </h2>
                  {shop.rating !== null && shop.rating !== undefined && Number(shop.rating) > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{Number(shop.rating).toFixed(1)}</span>
                      <span className="text-gray-400 dark:text-gray-500 text-[10px]">
                        ({shop.reviewCount || 0} {shop.reviewCount === 1 ? 'review' : 'reviews'})
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-gray-500/10 text-gray-400 border border-gray-500/20">
                      New
                    </span>
                  )}
                  <span className="font-mono text-[10px] text-gray-400 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded border border-gray-200 dark:border-dark-border">
                    {shop.id}
                  </span>
                  <Badge status={shop.status} />
                  <Badge status={shop.verificationStatus} />
                </div>

                <p className="text-sm text-brand-500 font-medium mt-0.5">
                  Partner: {shop.partnerName}
                </p>

                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-2 flex-wrap">
                  <span className="flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-300">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    <span>Joined {formatDate(shop.createdAt, 'dd MMM yyyy')}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {shop.address}, {shop.area}, {shop.city}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {shop.operatingHours}
                  </span>
                  <span className="flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {shop.phone}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Fleet Stats ─── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 border-t border-gray-100 dark:border-dark-border divide-x divide-gray-100 dark:divide-dark-border">
          <div className="p-4 text-center">
            <span className="text-[11px] text-gray-500 block">Total Vehicles</span>
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.total}</span>
          </div>
          <div className="p-4 text-center bg-emerald-50/50 dark:bg-emerald-950/20">
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block">Available</span>
            <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{stats.available}</span>
          </div>
          <div className="p-4 text-center bg-blue-50/50 dark:bg-blue-950/20">
            <span className="text-[11px] text-blue-600 dark:text-blue-400 block">Booked / Out</span>
            <span className="text-2xl font-bold text-blue-700 dark:text-blue-300">{stats.booked}</span>
          </div>
          <div className="p-4 text-center bg-amber-50/50 dark:bg-amber-950/20">
            <span className="text-[11px] text-amber-600 dark:text-amber-400 block">Maintenance</span>
            <span className="text-2xl font-bold text-amber-700 dark:text-amber-300">{stats.maintenance}</span>
          </div>
        </div>
      </div>

      {/* ─── Vehicle Inventory Section ─── */}
      <div className="space-y-4">
        {/* Title + Filters row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between">
          <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
            Vehicle Inventory
          </h2>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            {/* Search */}
            <div className="w-full sm:w-64">
              <Input
                placeholder="Search vehicles, reg no, brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={Search}
                className="text-sm"
              />
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors whitespace-nowrap ${
                    selectedCategory.toLowerCase() === cat.toLowerCase()
                      ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/20'
                      : 'bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-elevated'
                  }`}
                >
                  {cat === 'all' ? 'All Types' : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Showing count */}
        <p className="text-xs text-gray-500">
          Showing {filteredVehicles.length} of {vehicles.length} vehicles
        </p>

        {/* Vehicle Cards Grid */}
        {filteredVehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-dark-card border border-dashed border-gray-300 dark:border-dark-border rounded-2xl">
            <Car className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">No vehicles found</h3>
            <p className="text-xs text-gray-500 mt-1">
              {searchQuery || selectedCategory !== 'all'
                ? 'Try clearing or changing your search filters.'
                : 'No vehicles are assigned to this shop yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVehicles.map((v) => (
              <div
                key={v.id}
                onClick={() => navigate(`/vehicles/${v.id}`)}
                className="group bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl p-4 shadow-sm hover:border-brand-500/80 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                      {v.coverImageUrl ? (
                        <img
                          src={v.coverImageUrl}
                          alt={v.modelName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-full h-full flex items-center justify-center text-gray-400 ${
                          v.coverImageUrl ? 'hidden' : 'flex'
                        }`}
                      >
                        <Car className="w-6 h-6 text-gray-400" />
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm group-hover:text-brand-500 transition-colors truncate">
                        {v.modelName}
                      </h4>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                        <span className="font-medium text-brand-500">{v.category}</span>
                        <span>•</span>
                        <span>{v.brand}</span>
                        <span>•</span>
                        <span>{v.manufactureYear}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-1">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span>Joined: {formatDate(v.createdAt, 'dd MMM yyyy')}</span>
                      </div>
                    </div>
                  </div>
                  <Badge status={v.verificationStatus} />
                </div>

                {/* Bottom row */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 dark:border-dark-border/60 text-xs">
                  <div>
                    <span className="font-mono font-bold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-dark-elevated px-2 py-0.5 rounded border border-gray-300 dark:border-dark-border text-[11px]">
                      {v.registrationNumber}
                    </span>
                    <p className="text-[11px] text-gray-400 mt-1">
                      {v.color} • {v.engineCapacity}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="flex items-center justify-end gap-1 text-gray-600 dark:text-gray-300 font-mono text-[11px]">
                      <Gauge className="w-3 h-3 text-gray-400" />
                      <span>{v.currentOdometer?.toLocaleString()} km</span>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      {v.isAvailable ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" /> Available
                        </span>
                      ) : v.status === 'booked' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                          <Clock className="w-3 h-3" /> Booked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                          <Wrench className="w-3 h-3" /> Maintenance
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
