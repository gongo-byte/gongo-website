import React, { useState, useMemo } from 'react';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { DocumentList } from '../../components/common/DocumentList';
import { BookingStats } from '../../components/bookings/BookingStats';
import { BookingHistoryTable } from '../../components/bookings/BookingHistoryTable';
import {
  Car,
  Store,
  Calendar,
  Gauge,
  Fuel,
  IndianRupee,
  FileText,
  Clock,
  ArrowLeft,
  CheckCircle2,
  Shield,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  Info,
  MapPin,
  Settings2,
  Layers,
} from 'lucide-react';
import { vehiclesService } from '../../services/vehicles.service';

export function VehicleDetailModal({
  isOpen,
  onClose,
  vehicle,
  onBack,
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'documents' | 'bookings'
  const [documents, setDocuments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingStats, setBookingStats] = useState({ total: 0, upcoming: 0, active: 0, completed: 0, cancelled: 0, revenue: 0 });

  // Reset tab and load real data when vehicle changes
  React.useEffect(() => {
    setActiveTab('overview');
    if (!vehicle?.id) {
      setDocuments([]);
      setBookings([]);
      return;
    }

    let isMounted = true;
    Promise.all([
      vehiclesService.getVehicleDocuments(vehicle.id),
      vehiclesService.getVehicleBookings(vehicle.id),
      vehiclesService.getVehicleStats(vehicle.id),
    ]).then(([docs, bks, stats]) => {
      if (!isMounted) return;
      setDocuments(Array.isArray(docs) ? docs : []);
      setBookings(Array.isArray(bks) ? bks : []);
      if (stats) setBookingStats(stats);
    }).catch(err => {
      console.error('Error fetching vehicle modal data:', err);
    });

    return () => { isMounted = false; };
  }, [vehicle?.id]);

  if (!vehicle) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-5xl"
      className="max-h-[92vh] flex flex-col"
    >
      <div className="-m-6 flex flex-col max-h-[92vh]">
        {/* Header with Back button, Titles & Status */}
        <div className="p-6 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-elevated/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="mt-1 p-1.5 rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-elevated hover:bg-gray-100 dark:hover:bg-dark-hover text-gray-700 dark:text-gray-200 transition-colors"
                  title="Back to Previous View"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}

              {/* Bike Photo Thumbnail */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border overflow-hidden shrink-0 shadow-xs flex items-center justify-center">
                {vehicle.coverImageUrl ? (
                  <img
                    src={vehicle.coverImageUrl}
                    alt={vehicle.modelName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className={`w-full h-full flex items-center justify-center text-brand-500 bg-brand-500/10 ${
                    vehicle.coverImageUrl ? 'hidden' : 'flex'
                  }`}
                >
                  <Car className="w-6 h-6" />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {vehicle.modelName}
                  </h2>
                  <span className="font-mono text-xs font-bold bg-gray-200 dark:bg-dark-elevated px-2 py-0.5 rounded border border-gray-300 dark:border-dark-border text-gray-800 dark:text-gray-200">
                    {vehicle.registrationNumber}
                  </span>
                  <Badge status={vehicle.status} />
                  <Badge status={vehicle.verificationStatus} />
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-2 flex-wrap">
                  <span className="font-medium text-brand-500">
                    {vehicle.category} • {vehicle.brand} ({vehicle.manufactureYear})
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-medium text-gray-700 dark:text-gray-300">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    <span>Joined {formatDate(vehicle.createdAt, 'dd MMM yyyy')}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Store className="w-3.5 h-3.5 text-gray-400" />
                    {vehicle.shopName}
                  </span>
                  <span>•</span>
                  <span>Partner: <b className="text-gray-700 dark:text-gray-200">{vehicle.partnerName}</b></span>
                  <span>•</span>
                  <span className="font-mono text-[11px] text-gray-400">ID: {vehicle.id}</span>
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[11px] text-gray-400 block">Daily Rental Base</span>
              <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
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

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 border-b border-gray-200 dark:border-dark-border -mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'border-brand-500 text-brand-500'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <Car className="w-4 h-4" />
              <span>Overview & Specifications</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('documents')}
              className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'documents'
                  ? 'border-brand-500 text-brand-500'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Vehicle Documents ({documents.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'bookings'
                  ? 'border-brand-500 text-brand-500'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Booking History ({bookings.length})</span>
            </button>
          </div>
        </div>

        {/* Scrollable Tab Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-gray-50/30 dark:bg-dark-bg/40">
          {/* TAB 1: OVERVIEW & SPECIFICATIONS */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top Booking Stats Summary on Overview */}
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  Fleet Operational Performance
                </h4>
                <BookingStats stats={bookingStats} financialLabel="Lifetime Revenue" />
              </div>

              {/* Technical Specifications Card */}
              <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-brand-500" />
                  Vehicle Technical Details
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-gray-400 block text-[11px]">Fuel / Power Type</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {vehicle.fuelType || 'Petrol'}
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Transmission</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {vehicle.transmission || 'Manual'}
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Engine / Battery</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {vehicle.engineCapacity}
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Seating Capacity</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {vehicle.seats || 2} Seater
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Current Odometer</span>
                    <span className="font-mono font-bold text-gray-900 dark:text-gray-100">
                      {vehicle.currentOdometer?.toLocaleString()} km
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Mileage / Range</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {vehicle.mileage || '35 km/l'}
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Color Scheme</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {vehicle.color}
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Helmet Provided</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {vehicle.helmetIncluded ? 'Yes (Included)' : 'Not Included'}
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-400 block text-[11px]">Date of Joining</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {formatDate(vehicle.createdAt, 'dd MMM yyyy')}
                    </span>
                  </div>
                </div>

                {vehicle.description && (
                  <div className="pt-3 border-t border-gray-100 dark:border-dark-border text-xs text-gray-600 dark:text-gray-400">
                    <span className="font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                      Listing Description:
                    </span>
                    <p>{vehicle.description}</p>
                  </div>
                )}
              </div>

              {/* Rental Pricing Structure Card */}
              <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-emerald-500" />
                  Tariff & Fee Structure
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                    <span className="text-gray-500 text-[11px] block">Hourly Rate (1h)</span>
                    <span className="text-base font-bold text-gray-900 dark:text-gray-100 font-mono">
                      {formatCurrency(vehicle.pricePerHour || 0)}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                    <span className="text-gray-500 text-[11px] block">4-Hours Tier</span>
                    <span className="text-base font-bold text-gray-900 dark:text-gray-100 font-mono">
                      {formatCurrency(vehicle.pricePer4Hours || (vehicle.pricePerHour ? vehicle.pricePerHour * 4 : 0))}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                    <span className="text-gray-500 text-[11px] block">Daily Rate (24h)</span>
                    <span className="text-base font-bold text-brand-500 font-mono">
                      {formatCurrency(vehicle.pricePerDay || 0)}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
                    <span className="text-gray-500 text-[11px] block">Weekly Est. (7d)</span>
                    <span className="text-base font-bold text-gray-900 dark:text-gray-100 font-mono">
                      {formatCurrency(vehicle.pricePerWeek || (vehicle.pricePerDay ? vehicle.pricePerDay * 7 : 0))}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 dark:border-dark-border">
                    <span className="text-gray-500">Refundable Deposit</span>
                    <span className="font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(vehicle.securityDeposit || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 dark:border-dark-border">
                    <span className="text-gray-500">Extra KM Charge</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      ₹{vehicle.extraKmCharge || 0}/km
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-lg border border-gray-200 dark:border-dark-border">
                    <span className="text-gray-500">Late Return Fee</span>
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {formatCurrency(vehicle.lateFee || (vehicle.pricePerHour ? Math.round(vehicle.pricePerHour * 1.5) : 0))}/hr
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VEHICLE DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    Compliance & Statutory Documents
                  </h4>
                  <p className="text-xs text-gray-500">
                    RC, Insurance, PUC, Fitness and Commercial Permits for {vehicle.registrationNumber}
                  </p>
                </div>
              </div>

              <DocumentList
                documents={documents}
                entityName={`${vehicle.modelName} (${vehicle.registrationNumber})`}
                emptyMessage="No documents currently uploaded for this vehicle."
              />
            </div>
          )}

          {/* TAB 3: BOOKING HISTORY */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  Rental Booking Records
                </h4>
                <p className="text-xs text-gray-500">
                  Detailed logs of customers who rented this vehicle, timeline schedules, and amounts
                </p>
              </div>

              <BookingStats stats={bookingStats} financialLabel="Total Revenue" />

              <BookingHistoryTable
                bookings={bookings}
                hideVehicle={true}
                emptyMessage="No past or upcoming bookings recorded for this vehicle."
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-card flex items-center justify-between text-xs text-gray-500">
          <span>Vehicle Registration: <b className="font-mono">{vehicle.registrationNumber}</b></span>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
