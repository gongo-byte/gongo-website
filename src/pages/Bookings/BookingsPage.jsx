import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { Eye, Ban, Gauge, Fuel, Copy, Star } from 'lucide-react';
import { bookingsService } from '../../services/bookings.service';
import { VehicleThumbnail } from '../../components/common/VehicleThumbnail';

export function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [cancelModalState, setCancelModalState] = useState({
    isOpen: false,
    booking: null,
    isLoading: false,
    error: '',
  });

  useEffect(() => {
    let isMounted = true;
    bookingsService.getBookings({ limit: 100 })
      .then((data) => {
        if (isMounted) setBookings(data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const handleConfirmCancel = async (reason) => {
    const { booking } = cancelModalState;
    if (!booking) return;

    try {
      setCancelModalState((prev) => ({ ...prev, isLoading: true, error: '' }));
      await bookingsService.cancelBooking(booking.id, reason);

      setBookings((prev) =>
        prev.map((b) => {
          if (b.id === booking.id) {
            return {
              ...b,
              bookingStatus: 'CANCELLED',
              status: 'cancelled',
              timeline: [
                ...(b.timeline || []),
                { status: `Cancelled by Admin: ${reason}`, at: new Date().toISOString() },
              ],
            };
          }
          return b;
        })
      );

      setCancelModalState({ isOpen: false, booking: null, isLoading: false, error: '' });
      setSelectedBooking(null);
    } catch (err) {
      console.error('Failed to cancel booking:', err);
      setCancelModalState((prev) => ({
        ...prev,
        isLoading: false,
        error: err.message || 'Failed to cancel booking. Please try again.',
      }));
    }
  };

  // Enrich bookings with names from payload attributes
  const enrichedBookings = useMemo(() => {
    return bookings.map((b) => {
      const rawStatus = (b.bookingStatus || b.status || 'confirmed').toLowerCase();
      return {
        ...b,
        customerName: b.customer?.name || b.customerName || b.user?.name || (b.customerId ? `Customer (${b.customerId.slice(-4)})` : 'Customer'),
        customerPhone: b.customer?.phone || b.customerPhone || b.user?.phone || '—',
        vehicleName: b.vehicle?.modelName || b.vehicle?.model || (b.vehicle?.brand ? `${b.vehicle.brand} ${b.vehicle.model || ''}`.trim() : null) || b.vehicleName || 'Vehicle',
        vehicleReg: b.vehicle?.registrationNumber || b.vehicle?.plate || b.vehicleReg || '—',
        vehicleImage: b.vehicleImage || b.coverImageUrl || b.vehicle?.coverImageUrl || b.vehicle?.primaryImage || null,
        vehicleImages: b.vehicleImages || b.vehicle?.images || [],
        partnerName: b.partner?.businessName || b.partner?.name || b.partnerName || 'Partner',
        shopName: b.shop?.name || b.shopName || 'Shop',
        totalAmount: b.amount || b.totalAmount || b.pricing?.finalAmount || 0,
        status: rawStatus,
      };
    });
  }, [bookings]);

  const filtered = useMemo(() => {
    return enrichedBookings.filter((b) => {
      const st = (b.status || '').toLowerCase();
      // Status filter matching
      if (statusFilter !== 'all') {
        if (statusFilter === 'in_progress' || statusFilter === 'active') {
          if (!['active', 'in_progress', 'vehicle_picked'].includes(st)) return false;
        } else if (
          statusFilter === 'confirmed' ||
          statusFilter === 'booked' ||
          statusFilter === 'pickup_scheduled' ||
          statusFilter === 'upcoming' ||
          statusFilter === 'confirmed_upcoming'
        ) {
          if (!['confirmed', 'booked', 'payment_completed', 'pickup_scheduled', 'upcoming'].includes(st)) return false;
        } else if (statusFilter === 'completed') {
          if (!['completed', 'returned'].includes(st)) return false;
        } else if (statusFilter === 'cancelled') {
          if (!['cancelled', 'refunded'].includes(st)) return false;
        } else {
          if (st !== statusFilter.toLowerCase()) return false;
        }
      }

      // Realtime search
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        b.id?.toLowerCase().includes(q) ||
        b.bookingNumber?.toLowerCase().includes(q) ||
        b.customerName?.toLowerCase().includes(q) ||
        b.customerPhone?.includes(q) ||
        b.partnerName?.toLowerCase().includes(q) ||
        b.partnerId?.toLowerCase().includes(q) ||
        b.vehicleName?.toLowerCase().includes(q) ||
        b.vehicleReg?.toLowerCase().includes(q) ||
        b.shopName?.toLowerCase().includes(q)
      );
    });
  }, [enrichedBookings, statusFilter, searchQuery]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const columns = [
    {
      header: 'Vehicle & Partner',
      accessor: 'vehicleName',
      sortable: true,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <VehicleThumbnail
            src={row.vehicleImage || row.coverImageUrl || row.vehicle?.coverImageUrl || row.vehicle?.primaryImage}
            alt={row.vehicleName}
            className="w-12 h-12 rounded-xl shrink-0"
          />
          <div className="text-xs min-w-0">
            <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{row.vehicleName}</p>
            <span className="font-mono text-[10px] text-gray-500 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded border border-gray-200 dark:border-dark-border inline-block mt-0.5">
              {row.vehicleReg}
            </span>
            <p className="text-[10px] text-brand-500 font-medium truncate mt-0.5">
              {row.partnerName} ({row.shopName})
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Customer',
      accessor: 'customerName',
      sortable: true,
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-semibold text-gray-900 dark:text-gray-100">{row.customerName}</p>
          <p className="font-mono text-gray-500">{row.customerPhone}</p>
        </div>
      ),
    },
    {
      header: 'Schedule & Duration',
      accessor: 'pickupDate',
      cell: ({ row }) => (
        <div className="text-xs space-y-0.5">
          <p className="text-gray-700 dark:text-gray-300 font-medium">
            {formatDate(row.pickupDate, 'dd MMM yyyy')} ({row.pickupTime || '10:00 AM'})
          </p>
          <p className="text-gray-400 text-[11px]">
            to {formatDate(row.returnDate, 'dd MMM yyyy')} ({row.returnTime || '06:00 PM'})
          </p>
          {row.duration && (
            <span className="inline-block text-[10px] font-mono text-gray-500">
              {row.duration}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Total Paid',
      accessor: 'totalAmount',
      align: 'right',
      sortable: true,
      cell: ({ value }) => (
        <span className="font-bold text-gray-900 dark:text-gray-100 text-xs font-mono">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: 'Rating',
      accessor: 'rating',
      cell: ({ row }) => {
        const rating = row.rating || row.review?.rating;
        if (rating !== null && rating !== undefined && Number(rating) > 0) {
          return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/40 text-xs font-semibold text-amber-700 dark:text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{rating}/5</span>
            </span>
          );
        }
        return (
          <span className="text-xs text-gray-400 dark:text-gray-500 italic">
            Not rated
          </span>
        );
      },
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Action',
      key: 'action',
      align: 'right',
      cell: ({ row }) => {
        const isCancelled =
          String(row.status || '').toLowerCase() === 'cancelled' ||
          String(row.bookingStatus || '').toLowerCase() === 'cancelled';

        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedBooking(row);
              }}
              icon={Eye}
              className="text-xs"
            >
              Details
            </Button>
            {!isCancelled && (
              <Button
                size="sm"
                variant="danger"
                onClick={(e) => {
                  e.stopPropagation();
                  setCancelModalState({
                    isOpen: true,
                    booking: row,
                    isLoading: false,
                    error: '',
                  });
                }}
                icon={Ban}
                className="text-xs"
                title="Cancel Booking"
              >
                Cancel
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Booking Operations"
        description="Monitor end-to-end booking life-cycles, handover status, price breakdowns, and operational exceptions."
      />

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-4 border-b border-gray-200 dark:border-dark-border select-none">
        {[
          { key: 'all', label: 'All Bookings' },
          { key: 'in_progress', label: 'Active / In Progress' },
          { key: 'confirmed', label: 'Upcoming / Confirmed' },
          { key: 'completed', label: 'Completed' },
          { key: 'cancelled', label: 'Cancelled' },
        ].map((tab) => {
          const isActive = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setStatusFilter(tab.key);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-brand-500 text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-dark-elevated'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <DataTable
        columns={columns}
        data={paginatedData}
        total={filtered.length}
        page={currentPage}
        limit={pageSize}
        onPageChange={(p) => setCurrentPage(p)}
        onLimitChange={(newPageSize) => {
          setPageSize(newPageSize);
          setCurrentPage(1);
        }}
        loading={loading}
        searchValue={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        onRowClick={(row) => setSelectedBooking(row)}
        searchPlaceholder="Search by Customer, Partner, Vehicle..."
        filterSlot={
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200"
          >
            <option value="all">All Statuses</option>
            <option value="in_progress">Active / In Progress</option>
            <option value="confirmed">Upcoming Booking</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        }
      />

      {/* Booking Details Modal with Timeline and Price Breakdown */}
      {selectedBooking && (
        <Modal
          isOpen={!!selectedBooking}
          onClose={() => setSelectedBooking(null)}
          title="Booking Details"
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            {/* Status & Overview */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
              <div>
                <p className="text-xs font-medium text-gray-500">Rental Overview</p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Booked on {formatDate(selectedBooking.createdAt, 'dd MMM yyyy, hh:mm a')}
                </p>
              </div>
              <div className="text-right">
                <Badge status={selectedBooking.status} />
                <p className="text-xs text-gray-500 mt-1">
                  Payment:{' '}
                  <span className="font-semibold text-emerald-500 uppercase">
                    {selectedBooking.paymentStatus}
                  </span>
                </p>
              </div>
            </div>

            {/* Parties: Customer & Vehicle/Partner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card space-y-2">
                <div>
                  <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">
                    Customer Name
                  </p>
                  <p className="font-bold text-sm text-gray-900 dark:text-gray-100">
                    {selectedBooking.customerName}
                  </p>
                </div>

                {/* Booking Reference and UUID placed professionally directly below Customer Name */}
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
                <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-2.5">
                  Fleet Details
                </p>
                <div className="flex items-start gap-3">
                  <VehicleThumbnail
                    src={selectedBooking.vehicleImage || selectedBooking.coverImageUrl || selectedBooking.vehicle?.coverImageUrl || selectedBooking.vehicle?.primaryImage}
                    alt={selectedBooking.vehicleName}
                    className="w-16 h-16 rounded-xl shrink-0"
                    iconClassName="w-7 h-7 text-gray-400"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-gray-900 dark:text-gray-100 truncate">
                      {selectedBooking.vehicleName}
                    </p>
                    <span className="font-mono text-[10px] text-gray-500 bg-gray-100 dark:bg-dark-elevated px-1.5 py-0.5 rounded border border-gray-200 dark:border-dark-border inline-block mt-1">
                      {selectedBooking.vehicleReg}
                    </span>
                    <p className="text-brand-500 font-medium text-[11px] mt-1 truncate">
                      {selectedBooking.partnerName} ({selectedBooking.shopName})
                    </p>
                  </div>
                </div>

                {/* Gallery images if multiple uploaded */}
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

            {/* Handover Data if in progress */}
            {selectedBooking.pickupDetails && (
              <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 text-xs">
                <p className="font-bold text-blue-900 dark:text-blue-200 mb-2">Handover Telemetry</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-blue-500" />
                    <span>Pickup Odometer: <b>{selectedBooking.pickupDetails.odometer} km</b></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Fuel className="w-4 h-4 text-blue-500" />
                    <span>Fuel Level: <b>{selectedBooking.pickupDetails.fuelLevel}</b></span>
                  </div>
                </div>
              </div>
            )}

            {/* Financial Breakdown */}
            <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50/50 dark:bg-dark-elevated/50 text-xs space-y-2">
              <p className="font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider text-[10px]">
                Price Breakdown (INR)
              </p>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Base Rental Amount</span>
                <span>{formatCurrency(selectedBooking.baseAmount || selectedBooking.totalAmount - 600)}</span>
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
                <span>Total Amount Paid</span>
                <span className="text-brand-500">{formatCurrency(selectedBooking.totalAmount)}</span>
              </div>
            </div>

            {/* Lifecycle Timeline */}
            {selectedBooking.timeline && selectedBooking.timeline.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                  Status Transition Timeline
                </p>
                <div className="space-y-3 pl-2 border-l-2 border-brand-500/40 ml-2">
                  {selectedBooking.timeline.map((step, idx) => (
                    <div key={idx} className="relative pl-4">
                      <span className="absolute -left-[17px] top-1 w-2.5 h-2.5 rounded-full bg-brand-500 ring-4 ring-white dark:ring-dark-card" />
                      <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">{step.status}</p>
                      <p className="text-[10px] text-gray-400">{formatDate(step.at)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions: Cancel Booking */}
            {String(selectedBooking.status || '').toLowerCase() !== 'cancelled' &&
              String(selectedBooking.bookingStatus || '').toLowerCase() !== 'cancelled' && (
              <div className="pt-4 border-t border-gray-200 dark:border-dark-border flex justify-end">
                <Button
                  variant="danger"
                  icon={Ban}
                  onClick={() =>
                    setCancelModalState({
                      isOpen: true,
                      booking: selectedBooking,
                      isLoading: false,
                      error: '',
                    })
                  }
                >
                  Admin Cancel Booking
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={cancelModalState.isOpen}
        onClose={() => setCancelModalState({ isOpen: false, booking: null, isLoading: false, error: '' })}
        onConfirm={handleConfirmCancel}
        title="Cancel Marketplace Booking"
        message={`Are you sure you want to cancel booking ${cancelModalState.booking?.id}? This will update the booking status, release the vehicle, and record an immutable audit trail.`}
        requireReason={true}
        reasonPlaceholder="e.g. Payment issue, vehicle breakdown, customer requested cancellation..."
        variant="danger"
        confirmLabel="Confirm Cancellation"
        isLoading={cancelModalState.isLoading}
        errorMessage={cancelModalState.error}
      />
    </div>
  );
}
