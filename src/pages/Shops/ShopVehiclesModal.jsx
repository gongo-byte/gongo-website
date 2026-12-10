import React, { useState, useMemo } from 'react';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import {
  Car,
  Store,
  MapPin,
  Clock,
  Phone,
  Search,
  ArrowLeft,
  Gauge,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Wrench,
  ChevronRight,
  Info,
  Loader2,
  Calendar,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';
import { ROUTES } from '../../constants/routes';
import { shopsService } from '../../services/shops.service';
import { VehicleDetailModal } from '../Vehicles/VehicleDetailModal';

export function ShopVehiclesModal({
  isOpen,
  onClose,
  shop,
  onBack,
  partnerName,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedVehicleForDetails, setSelectedVehicleForDetails] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Reset filter and load vehicles when shop changes
  React.useEffect(() => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedVehicleForDetails(null);

    if (shop?.id && isOpen) {
      setLoading(true);
      shopsService.getShopVehicles(shop.id)
        .then((data) => {
          const list = Array.isArray(data) ? data : (data?.vehicles || []);
          setVehicles(list.map((v) => ({
            ...v,
            modelName: v.modelName || v.model || 'Vehicle',
            registrationNumber: v.registrationNumber || v.plateNumber || '—',
            brand: v.brand || '—',
            category: v.category || 'Vehicle',
            manufactureYear: v.manufactureYear || v.year || '2024',
            dailyRate: v.dailyRate || v.pricePerDay || 0,
            totalTrips: v.totalTrips || v.tripsCount || 0,
            currentOdometer: v.currentOdometer || v.odometer || 0,
            verificationStatus: v.verificationStatus || 'verified',
            status: v.status || 'available',
            coverImageUrl: v.coverImageUrl || v.cover_image_url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=500',
            createdAt: v.createdAt || v.created_at,
          })));
        })
        .catch(() => setVehicles([]))
        .finally(() => setLoading(false));
    } else {
      setVehicles([]);
    }
  }, [shop?.id, isOpen]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const matchSearch =
        !searchQuery ||
        v.modelName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.registrationNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.category?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory =
        selectedCategory === 'all' ||
        v.category?.toLowerCase() === selectedCategory.toLowerCase();

      return matchSearch && matchCategory;
    });
  }, [vehicles, searchQuery, selectedCategory]);

  const stats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter((v) => v.isAvailable || v.status === 'available' || v.status === 'active').length;
    const booked = vehicles.filter((v) => v.status === 'booked' || v.status === 'rented').length;
    const maintenance = vehicles.filter((v) => v.status === 'maintenance').length;
    return { total, available, booked, maintenance };
  }, [vehicles]);

  if (!shop) return null;

  const categories = ['all', 'Bike', 'Car', 'EV', 'Scooty'];

  return (
    <>
      <Modal
        isOpen={isOpen && !selectedVehicleForDetails}
        onClose={onClose}
        maxWidth="max-w-4xl"
        className="max-h-[90vh] flex flex-col"
      >
        <div className="-m-6 flex flex-col max-h-[90vh]">
          {/* Modal Header */}
          <div className="p-6 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-elevated/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="mt-1 p-1.5 rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-elevated hover:bg-gray-100 dark:hover:bg-dark-hover text-gray-700 dark:text-gray-200 transition-colors"
                    title="Back to Partner Shops"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                      {shop.name}
                    </h2>
                    <Badge status={shop.status} />
                    <Badge status={shop.verificationStatus} />
                  </div>
                  <p className="text-xs text-brand-500 font-medium mt-0.5">
                    Partner: {partnerName || shop.partnerName}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-2 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      {shop.address}, {shop.area}, {shop.city}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {shop.operatingHours}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      {shop.phone}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                icon={ExternalLink}
                onClick={() => {
                  onClose();
                  navigate(`${ROUTES.VEHICLES}?shop=${encodeURIComponent(shop.name)}`);
                }}
                className="text-xs shrink-0 self-start sm:self-auto"
              >
                Open in Vehicles Page
              </Button>
            </div>

            {/* Quick Fleet Metrics Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              <div className="px-3 py-2 rounded-lg bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border">
                <span className="text-[11px] text-gray-500 block">Total Vehicles</span>
                <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  {stats.total}
                </span>
              </div>
              <div className="px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block">Available</span>
                <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                  {stats.available}
                </span>
              </div>
              <div className="px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
                <span className="text-[11px] text-blue-600 dark:text-blue-400 block">Booked / Out</span>
                <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                  {stats.booked}
                </span>
              </div>
              <div className="px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <span className="text-[11px] text-amber-600 dark:text-amber-400 block">Maintenance</span>
                <span className="text-lg font-bold text-amber-700 dark:text-amber-300">
                  {stats.maintenance}
                </span>
              </div>
            </div>
          </div>

          {/* Filter / Search Bar */}
          <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full sm:w-72">
              <Input
                placeholder="Search vehicles, reg no, brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={Search}
                className="text-xs py-1.5 bg-gray-50 dark:bg-dark-elevated"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors whitespace-nowrap ${
                    selectedCategory.toLowerCase() === cat.toLowerCase()
                      ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/20'
                      : 'bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-hover'
                  }`}
                >
                  {cat === 'all' ? 'All Types' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Vehicle List */}
          <div className="p-6 overflow-y-auto space-y-3 flex-1 bg-gray-50/30 dark:bg-dark-bg/40">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-brand-500 mb-2" />
                <p className="text-xs text-gray-500">Loading vehicles for this shop...</p>
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-dark-card border border-dashed border-gray-300 dark:border-dark-border rounded-xl p-8">
                <Car className="w-10 h-10 text-gray-400 mx-auto mb-2 opacity-50" />
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  No vehicles found
                </h4>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  {searchQuery || selectedCategory !== 'all'
                    ? 'Try clearing or changing your search filters to find vehicles.'
                    : 'No vehicles are currently assigned to this shop location.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredVehicles.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVehicleForDetails(v)}
                    className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-4 shadow-sm hover:border-brand-500/80 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                          {v.coverImageUrl ? (
                            <img
                              src={v.coverImageUrl}
                              alt={v.modelName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className={`w-full h-full flex items-center justify-center text-gray-400 ${
                              v.coverImageUrl ? 'hidden' : 'flex'
                            }`}
                          >
                            <Car className="w-5 h-5 text-gray-400" />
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

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-dark-border/60 text-xs">
                      <div>
                        <span className="font-mono font-bold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-dark-elevated px-2 py-0.5 rounded border border-gray-300 dark:border-dark-border">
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

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-card flex items-center justify-between text-xs text-gray-500">
            <span>Showing {filteredVehicles.length} of {vehicles.length} vehicles</span>
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Vehicle Detail Drill-Down Modal */}
      {selectedVehicleForDetails && (
        <VehicleDetailModal
          isOpen={!!selectedVehicleForDetails}
          onClose={() => {
            setSelectedVehicleForDetails(null);
            onClose();
          }}
          onBack={() => setSelectedVehicleForDetails(null)}
          vehicle={selectedVehicleForDetails}
        />
      )}
    </>
  );
}
