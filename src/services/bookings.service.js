import { apiClient } from '../app/config/api';

const mapBooking = (b) => {
  if (!b) return null;
  return {
    id: b.id,
    bookingReference: b.bookingReference || b.booking_reference || null,
    bookingNumber: b.bookingReference || b.booking_reference || b.bookingNumber || b.booking_number || b.id,
    customerReference: b.customerReference || b.customer_reference || null,
    partnerReference: b.partnerReference || b.partner_reference || null,
    vehicleReference: b.vehicleReference || b.vehicle_reference || null,
    customerId: b.customerId || b.customer_id,
    customerName: b.customerName || b.customer_name || (b.customer && b.customer.name) || 'Customer',
    customerPhone: b.customerPhone || b.customer_phone || (b.customer && b.customer.phone) || '—',
    customer: b.customer || { name: b.customerName || 'Customer', phone: b.customerPhone || '' },
    partnerId: b.partnerId || b.partner_id,
    partnerName: b.partnerName || b.partner_name || (b.partner && (b.partner.businessName || b.partner.name)) || 'Partner',
    partner: b.partner || { businessName: b.partnerName || 'Partner', city: 'Bengaluru' },
    vehicleId: b.vehicleId || b.vehicle_id,
    vehicleName: b.vehicleName || b.vehicle_name || (b.vehicle && `${b.vehicle.brand || ''} ${b.vehicle.model || ''}`.trim()) || 'Vehicle',
    vehicleReg: b.registrationNumber || b.registration_number || (b.vehicle && (b.vehicle.registrationNumber || b.vehicle.registration_number)) || '—',
    vehicleImage: b.vehicleImage || b.coverImageUrl || (b.vehicle && (b.vehicle.coverImageUrl || b.vehicle.primaryImage || b.vehicle.primaryImageUrl)) || null,
    coverImageUrl: b.coverImageUrl || b.vehicleImage || (b.vehicle && (b.vehicle.coverImageUrl || b.vehicle.primaryImage || b.vehicle.primaryImageUrl)) || null,
    vehicle: {
      ...(b.vehicle || {}),
      brand: (b.vehicle && b.vehicle.brand) || 'Vehicle',
      model: (b.vehicle && b.vehicle.model) || '',
      registrationNumber: (b.vehicle && (b.vehicle.registrationNumber || b.vehicle.registration_number)) || b.registrationNumber || b.registration_number || '—',
      coverImageUrl: (b.vehicle && (b.vehicle.coverImageUrl || b.vehicle.primaryImage || b.vehicle.primaryImageUrl)) || b.coverImageUrl || b.vehicleImage || null,
      primaryImage: (b.vehicle && (b.vehicle.primaryImage || b.vehicle.coverImageUrl || b.vehicle.primaryImageUrl)) || b.coverImageUrl || b.vehicleImage || null,
      images: (b.vehicle && Array.isArray(b.vehicle.images)) ? b.vehicle.images : (b.vehicleImages || []),
    },
    shopId: b.shopId || b.shop_id,
    shopName: b.shopName || b.shop_name || 'Central Hub',
    pickupDate: b.pickupDate || b.startDate || b.start_date || b.startAt || b.start_at || new Date().toISOString(),
    returnDate: b.returnDate || b.endDate || b.end_date || b.expectedReturnAt || b.expected_return_at || new Date().toISOString(),
    startDate: b.startDate || b.start_date || b.startAt || b.start_at || new Date().toISOString(),
    startAt: b.startDate || b.start_date || b.startAt || b.start_at || new Date().toISOString(),
    endDate: b.endDate || b.end_date || b.expectedReturnAt || b.expected_return_at || new Date().toISOString(),
    expectedReturnAt: b.endDate || b.end_date || b.expectedReturnAt || b.expected_return_at || new Date().toISOString(),
    status: (b.bookingStatus || b.status || b.booking_status || 'confirmed').toLowerCase(),
    bookingStatus: (b.bookingStatus || b.status || b.booking_status || 'CONFIRMED').toUpperCase(),
    rawStatus: b.status,
    rawBookingStatus: b.bookingStatus || b.booking_status,
    paymentStatus: (b.paymentStatus || b.payment_status || 'paid').toLowerCase(),
    totalAmount: b.totalAmount ?? b.total_amount ?? b.amount ?? 0,
    amount: b.totalAmount ?? b.total_amount ?? b.amount ?? 0,
    commissionAmount: b.commissionAmount ?? b.commission_amount ?? 0,
    partnerEarnings: b.partnerEarnings ?? b.partner_earnings ?? 0,
    securityDeposit: b.securityDeposit ?? b.security_deposit ?? 0,
    pickupLocation: b.pickupLocation || b.pickup_location || 'Central Station',
    dropoffLocation: b.dropoffLocation || b.dropoff_location || 'Central Station',
    rating: b.rating !== undefined && b.rating !== null ? Number(b.rating) : (b.review?.rating !== undefined && b.review?.rating !== null ? Number(b.review.rating) : null),
    review: b.review || null,
    reviewComment: b.reviewComment || b.review_comment || b.review?.comment || b.reviewText || b.review_text || '',
    createdAt: b.createdAt || b.created_at || new Date().toISOString(),
  };
};

export const bookingsService = {
  getBookings: async (params = {}) => {
    try {
      const queryParams = { limit: 50, ...params };
      const res = await apiClient.get('/admin/bookings', { params: queryParams });
      const data = res.data || res;
      const list = data.bookings || data.data || (Array.isArray(data) ? data : []);
      const meta = data.pagination || data.meta || res.meta || {};
      const mappedList = list.map(mapBooking);
      mappedList.pagination = {
        total: meta.total !== undefined ? meta.total : mappedList.length,
        limit: meta.limit || queryParams.limit || 50,
        offset: meta.offset || 0,
        page: meta.page || Math.floor((meta.offset || 0) / (meta.limit || 50)) + 1,
        pages: meta.pages || Math.ceil((meta.total || mappedList.length) / (meta.limit || 50)) || 1,
      };
      return mappedList;
    } catch (err) {
      console.error('Error fetching bookings from backend:', err);
      const empty = [];
      empty.pagination = { total: 0, limit: 50, offset: 0, page: 1, pages: 1 };
      return empty;
    }
  },

  getBookingById: async (id) => {
    try {
      const res = await apiClient.get(`/admin/bookings/${id}`);
      const data = res.data || res;
      const b = data.booking || data.data || data;
      return mapBooking(b);
    } catch (err) {
      console.error(`Error fetching booking ${id} from backend:`, err);
      return null;
    }
  },

  updateBookingStatus: async (id, bookingStatus, reason) => {
    const statusUpper = String(bookingStatus).toUpperCase();
    if (statusUpper === 'CANCELLED') {
      return bookingsService.cancelBooking(id, reason);
    }
    const res = await apiClient.patch(`/admin/bookings/${id}/status`, {
      bookingStatus: statusUpper,
      status: statusUpper,
      reason: reason || 'Admin portal status update',
      force: true,
    });
    return res.data || res;
  },

  cancelBooking: async (id, reason) => {
    try {
      const res = await apiClient.post(`/admin/bookings/${id}/cancel`, {
        reason: reason || 'Cancelled by admin',
        force: true,
      });
      return res.data || res;
    } catch {
      // Fallback to status update endpoint if cancel endpoint has network/contract mismatch
      const fallback = await apiClient.patch(`/admin/bookings/${id}/status`, {
        bookingStatus: 'CANCELLED',
        status: 'CANCELLED',
        reason: reason || 'Cancelled by admin',
        force: true,
      });
      return fallback.data || fallback;
    }
  },
};
