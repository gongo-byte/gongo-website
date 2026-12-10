import React, { useState, useMemo } from 'react';
import { Badge } from '../common/Badge';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { formatDate, formatCurrency } from '../../utils/formatters';
import {
  Search,
  Calendar,
  Clock,
  Car,
  User,
  Store,
  MapPin,
  Eye,
  CheckCircle2,
  XCircle,
  Filter,
  Copy,
  Star,
} from 'lucide-react';
import { VehicleThumbnail } from '../common/VehicleThumbnail';

export function BookingHistoryTable({
  bookings = [],
  hideCustomer = false,
  hideVehicle = false,
  emptyMessage = 'No bookings recorded for this entity.',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Enrich bookings with payload entities
  const enrichedBookings = useMemo(() => {
    return bookings.map((b) => {
      return {
        ...b,
        customerName: b.customer?.name || b.customerName || b.user?.name || (b.customerId ? `Customer (${b.customerId.slice(-4)})` : 'Customer'),
        customerPhone: b.customer?.phone || b.customerPhone || b.user?.phone || '—',
        vehicleName: b.vehicle?.modelName || b.vehicle?.model || b.vehicleName || 'Vehicle',
        vehicleReg: b.vehicle?.registrationNumber || b.vehicle?.plate || b.vehicleReg || '—',
        partnerName: b.partner?.businessName || b.partner?.name || b.partnerName || 'Partner',
        shopName: b.shop?.name || b.shopName || 'Shop',
      };
    });
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return enrichedBookings.filter((b) => {
      // Status filter
      if (statusFilter !== 'all') {
        if (b.bookingStatus !== statusFilter) return false;
      }

      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        b.id?.toLowerCase().includes(q) ||
        b.customerName?.toLowerCase().includes(q) ||
        b.customerPhone?.includes(q) ||
        b.vehicleName?.toLowerCase().includes(q) ||
        b.vehicleReg?.toLowerCase().includes(q) ||
        b.partnerName?.toLowerCase().includes(q) ||
        b.shopName?.toLowerCase().includes(q)
      );
    });
  }, [enrichedBookings, statusFilter, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Search and Status Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <Input
            placeholder="Search by Booking ID, customer, vehicle, partner..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={Search}
            className="text-xs py-1.5 bg-gray-50 dark:bg-dark-elevated"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-1.5 text-gray-700 dark:text-gray-200"
          >
            <option value="all">All Booking Statuses</option>
            <option value="in_progress">Active / In Progress</option>
            <option value="pickup_scheduled">Upcoming Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="w-full bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-600 dark:text-gray-300">
            <thead className="bg-gray-100/70 dark:bg-dark-elevated/70 text-[11px] uppercase font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-dark-border select-none">
              <tr>
                {!hideVehicle && <th className="px-4 py-3">Vehicle</th>}
                {!hideCustomer && <th className="px-4 py-3">Customer</th>}
                <th className="px-4 py-3">Partner & Shop</th>
                <th className="px-4 py-3">Rental Schedule</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="font-semibold text-gray-700 dark:text-gray-200">
                      No bookings found
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {searchQuery || statusFilter !== 'all'
                        ? 'Try changing search terms or filter.'
                        : emptyMessage}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => setSelectedBooking(b)}
                    className="hover:bg-gray-50/70 dark:hover:bg-dark-hover/40 transition-colors cursor-pointer"
                  >
                    {/* Vehicle */}
                    {!hideVehicle && (
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <VehicleThumbnail
                            src={b.vehicleImage || b.coverImageUrl || b.vehicle?.coverImageUrl || b.vehicle?.primaryImage}
                            alt={b.vehicleName}
                            className="w-10 h-10 rounded-lg shrink-0"
                            iconClassName="w-4 h-4 text-gray-400"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                              {b.vehicleName}
                            </p>
                            <span className="font-mono text-[10px] text-gray-500 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded border border-gray-200 dark:border-dark-border inline-block mt-0.5">
                              {b.vehicleReg}
                            </span>
                          </div>
                        </div>
                      </td>
                    )}

                    {/* Customer */}
                    {!hideCustomer && (
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {b.customerName}
                        </p>
                        <p className="font-mono text-gray-500 text-[11px]">
                          {b.customerPhone}
                        </p>
                      </td>
                    )}

                    {/* Partner & Shop */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {b.shopName}
                      </p>
                      <p className="text-[11px] text-brand-500 font-medium">
                        {b.partnerName}
                      </p>
                    </td>

                    {/* Rental Schedule */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="space-y-0.5">
                        <p className="font-medium text-gray-800 dark:text-gray-200">
                          {formatDate(b.pickupDate, 'dd MMM yyyy')} ({b.pickupTime || '10:00 AM'})
                        </p>
                        <p className="text-gray-400 text-[11px]">
                          to {formatDate(b.returnDate, 'dd MMM yyyy')} ({b.returnTime || '06:00 PM'})
                        </p>
                        {b.duration && (
                          <span className="inline-block text-[10px] font-mono text-gray-500">
                            Duration: {b.duration}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <span className="font-bold text-gray-900 dark:text-gray-100">
                        {formatCurrency(b.amount)}
                      </span>
                    </td>

                    {/* Payment Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold uppercase text-[10px] px-2 py-0.5 rounded-full border ${
                          b.paymentStatus === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                            : b.paymentStatus === 'refunded'
                            ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                            : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                        }`}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>

                    {/* Rating */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {b.rating || b.review?.rating ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/40 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{b.rating || b.review?.rating}/5</span>
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                          Not rated
                        </span>
                      )}
                    </td>

                    {/* Booking Status */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Badge status={b.bookingStatus} />
                    </td>

                    {/* Action */}
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Eye}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBooking(b);
                        }}
                        className="text-[11px] py-1 px-2.5"
                      >
                        Details
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="p-3 border-t border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-card/50 flex items-center justify-between text-xs text-gray-500">
          <span>Showing {filteredBookings.length} of {bookings.length} bookings</span>
          <span className="text-[11px] text-gray-400">Click any booking row to view full telemetry</span>
        </div>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <Modal
          isOpen={!!selectedBooking}
          onClose={() => setSelectedBooking(null)}
          title="Booking Details"
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            {/* Header Status */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
              <div>
                <p className="text-xs font-medium text-gray-500">Rental Overview</p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Placed on {formatDate(selectedBooking.createdAt, 'dd MMM yyyy, hh:mm a')}
                </p>
              </div>
              <div className="text-right">
                <Badge status={selectedBooking.bookingStatus} />
                <p className="text-xs text-gray-500 mt-1">
                  Payment:{' '}
                  <span className="font-semibold text-emerald-500 uppercase">
                    {selectedBooking.paymentStatus}
                  </span>
                </p>
              </div>
            </div>

            {/* Entity Parties Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card space-y-2">
                <div>
                  <span className="font-bold text-gray-400 uppercase tracking-wider text-[10px] block mb-1">
                    Customer Name
                  </span>
                  <p className="font-bold text-sm text-gray-900 dark:text-gray-100">
                    {selectedBooking.customerName}
                  </p>
                </div>

                {/* Booking Reference and UUID directly below Customer Name */}
                <div className="pt-2 border-t border-gray-100 dark:border-dark-border/60">
                  <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider block">
                    Public Booking Reference
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono text-xs text-gray-900 dark:text-gray-100 font-bold select-all">
                      {selectedBooking.bookingReference || selectedBooking.bookingNumber || selectedBooking.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(selectedBooking.bookingReference || selectedBooking.bookingNumber || selectedBooking.id)}
                      title="Copy Public Reference"
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-0.5 rounded cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {selectedBooking.id && selectedBooking.id !== selectedBooking.bookingReference && (
                    <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-400 font-mono">
                      <span className="truncate" title={selectedBooking.id}>UUID: {selectedBooking.id}</span>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(selectedBooking.id)}
                        title="Copy Internal UUID"
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-0.5 rounded cursor-pointer shrink-0"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-dark-border/60 text-gray-500">
                  <p className="font-mono text-[11px]">{selectedBooking.customerPhone}</p>
                  {(selectedBooking.customerReference || selectedBooking.customerId) && (
                    <p className="text-gray-400 text-[10px] mt-0.5">
                      Customer Ref: {selectedBooking.customerReference || selectedBooking.customerId}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card">
                <span className="font-bold text-gray-400 uppercase tracking-wider text-[10px] block mb-2.5">
                  Vehicle & Location
                </span>
                <div className="flex items-start gap-3">
                  <VehicleThumbnail
                    src={selectedBooking.vehicleImage || selectedBooking.coverImageUrl || selectedBooking.vehicle?.coverImageUrl || selectedBooking.vehicle?.primaryImage}
                    alt={selectedBooking.vehicleName}
                    className="w-14 h-14 rounded-xl shrink-0"
                    iconClassName="w-6 h-6 text-gray-400"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">
                      {selectedBooking.vehicleName}
                    </p>
                    <span className="font-mono text-[10px] text-gray-500 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded border border-gray-200 dark:border-dark-border inline-block mt-1">
                      {selectedBooking.vehicleReg}
                    </span>
                    <p className="text-brand-500 font-medium text-[11px] mt-1 truncate">
                      {selectedBooking.partnerName} • {selectedBooking.shopName}
                    </p>
                  </div>
                </div>

                {/* Vehicle gallery if available */}
                {Array.isArray(selectedBooking.vehicle?.images) && selectedBooking.vehicle.images.length > 1 && (
                  <div className="mt-3 pt-2 border-t border-gray-100 dark:border-dark-border/60">
                    <p className="text-[10px] text-gray-400 uppercase font-semibold mb-1">
                      Photos ({selectedBooking.vehicle.images.length})
                    </p>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {selectedBooking.vehicle.images.map((img, idx) => (
                        <VehicleThumbnail
                          key={img.id || idx}
                          src={img.imageUrl || img.image_url || img.storageKey || img.storage_key}
                          alt={`${selectedBooking.vehicleName} photo ${idx + 1}`}
                          className="w-9 h-9 rounded-lg shrink-0"
                          iconClassName="w-3.5 h-3.5 text-gray-400"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Customer Rating & Review Section */}
            <div className="p-3.5 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card space-y-2">
              <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">
                Customer Rating & Review
              </p>
              {selectedBooking.rating || selectedBooking.review?.rating ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/40 text-amber-700 dark:text-amber-400 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{selectedBooking.rating || selectedBooking.review?.rating} / 5</span>
                    </span>
                  </div>
                  {(selectedBooking.review?.comment || selectedBooking.reviewComment || selectedBooking.review) && (
                    <p className="text-xs text-gray-600 dark:text-gray-300 italic bg-gray-50 dark:bg-dark-elevated p-2 rounded-lg border border-gray-100 dark:border-dark-border">
                      "{selectedBooking.review?.comment || selectedBooking.reviewComment || (typeof selectedBooking.review === 'string' ? selectedBooking.review : '')}"
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-gray-400 dark:text-gray-500 italic">
                  Not rated
                </p>
              )}
            </div>

            {/* Schedule & Duration */}
            <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-elevated/40 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-gray-400 block text-[11px]">Pickup Date & Time</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {formatDate(selectedBooking.pickupDate, 'dd MMM yyyy')}, {selectedBooking.pickupTime || '10:00 AM'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[11px]">Return Date & Time</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {formatDate(selectedBooking.returnDate, 'dd MMM yyyy')}, {selectedBooking.returnTime || '06:00 PM'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[11px]">Rental Duration</span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {selectedBooking.duration || '2 Days'}
                  </span>
                </div>
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-elevated/50 text-xs space-y-2">
              <p className="font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-[10px]">
                Price Breakdown (INR)
              </p>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Base Rental Amount</span>
                <span>{formatCurrency(selectedBooking.baseAmount || selectedBooking.amount - 600)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Platform Convenience Fee</span>
                <span>{formatCurrency(selectedBooking.platformFee || 150)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Applicable GST / Tax</span>
                <span>{formatCurrency(selectedBooking.taxAmount || 450)}</span>
              </div>
              <div className="pt-2 border-t border-gray-200 dark:border-dark-border flex justify-between font-bold text-sm text-gray-900 dark:text-gray-100">
                <span>Total Booking Amount</span>
                <span className="text-brand-500">{formatCurrency(selectedBooking.amount)}</span>
              </div>
            </div>

            {/* Close Button */}
            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelectedBooking(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
