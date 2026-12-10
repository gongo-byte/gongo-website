import { apiClient } from '../app/config/api';

const mapVehicle = (v) => {
  if (!v) return null;
  const brand = (v.brand || '').trim();
  const model = (v.model || v.variant || '').trim();
  const fullName = brand && model
    ? (model.toLowerCase().startsWith(brand.toLowerCase()) ? model : `${brand} ${model}`)
    : (brand || model || 'Vehicle');

  return {
    id: v.id,
    partnerId: v.partnerId || v.partner_id || (v.partner && v.partner.id) || null,
    partnerName: v.partnerName || v.partner_name || (v.partner && (v.partner.businessName || v.partner.name)) || 'Not assigned',
    partnerCity: v.partnerCity || v.partner_city || (v.partner && v.partner.city) || '—',
    partner: v.partner || null,
    shopId: v.shopId || v.shop_id || (v.shop && v.shop.id) || null,
    shopName: v.shopName || v.shop_name || (v.shop && (v.shop.name || v.shop.shopName)) || 'Not assigned',
    shop: v.shop || null,
    brand: brand || 'Vehicle',
    model: model || '',
    modelName: fullName,
    variant: v.variant || '',
    year: v.year || v.manufactureYear || v.manufacture_year || '',
    manufactureYear: v.manufactureYear || v.manufacture_year || v.year || '',
    registrationNumber: v.registrationNumber || v.registration_number || '',
    color: v.color || '',
    engineCapacity: v.engineCapacity || v.engine_capacity || '',
    currentOdometer: v.currentOdometer !== undefined ? v.currentOdometer : (v.current_odometer !== undefined ? v.current_odometer : 0),
    helmetIncluded: v.helmetIncluded !== undefined ? v.helmetIncluded : (v.helmet_included !== undefined ? v.helmet_included : false),
    isBooked: v.isBooked !== undefined ? v.isBooked : (v.is_booked !== undefined ? v.is_booked : false),
    activeBooking: v.activeBooking || v.active_booking || null,
    isAvailable: String(v.manualStatus || v.manual_status || '').toUpperCase() === 'OFFLINE'
      ? false
      : (v.isAvailable !== undefined ? v.isAvailable : (v.is_available !== undefined ? v.is_available : true)),
    category: v.category || 'BIKE',
    fuelType: v.fuelType || v.fuel_type || 'Petrol',
    transmission: v.transmission || 'Manual',
    seats: v.seats || 2,
    rentalStatus: (v.rentalStatus || v.rental_status || 'available').toLowerCase(),
    manualStatus: (v.manualStatus || v.manual_status || 'online').toLowerCase(),
    status: (String(v.manualStatus || v.manual_status || '').toUpperCase() === 'OFFLINE'
      ? 'blocked'
      : (v.rentalStatus || v.rental_status || 'available')).toLowerCase(),
    offlineReason: v.offlineReason || v.offline_reason || v.rejection_reason || '',
    verificationStatus: (v.verificationStatus || v.verification_status || 'verified').toLowerCase(),
    pricePerDay: Number(v.pricePerDay ?? v.price_per_day ?? v.dailyRate ?? 0),
    pricePerHour: Number(v.pricePerHour ?? v.price_per_hour ?? 0),
    pricePer4Hours: Number(v.pricePer4Hours ?? v.price_per_4_hours ?? 0),
    securityDeposit: Number(v.securityDeposit ?? v.security_deposit ?? 0),
    extraKmCharge: Number(v.extraKmCharge ?? v.extra_km_charge ?? 0),
    currency: v.currency || 'INR',
    bookingCount: v.bookingCount || v.booking_count || v.totalBookings || 0,
    rating: v.rating !== undefined && v.rating !== null ? Number(v.rating) : (v.rating_avg !== undefined && v.rating_avg !== null ? Number(v.rating_avg) : null),
    reviewCount: Number(v.reviewCount ?? v.review_count ?? v.ratingCount ?? v.rating_count ?? 0),
    coverImageUrl: v.coverImageUrl || v.cover_image_url || v.primaryImage || v.primaryImageUrl || null,
    description: v.description || '',
    createdAt: v.createdAt || v.created_at || new Date().toISOString(),
    images: Array.isArray(v.images) ? v.images : [],
    documents: Array.isArray(v.documents) ? v.documents : [],
    bookingStats: v.bookingStats || v.bookingSummary || null,
    pricing: v.pricing || null,
  };
};

export const vehiclesService = {
  getVehicles: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/vehicles', { params });
      const rawData = res.data || res;
      const list = rawData.vehicles || rawData.data || (Array.isArray(rawData) ? rawData : []);
      const meta = res.meta || rawData.meta || rawData.pagination || {};
      const mappedList = list.map(mapVehicle);

      const page = Number(params.page || meta.page || 1);
      const limit = Number(params.limit || params.pageSize || meta.limit || meta.pageSize || 10);
      const total = Number(meta.total !== undefined ? meta.total : mappedList.length);
      const totalPages = Number(meta.totalPages || meta.pages || Math.ceil(total / limit) || 1);

      mappedList.pagination = {
        page,
        limit,
        pageSize: limit,
        total,
        totalPages,
      };
      mappedList.total = total;
      mappedList.vehicles = mappedList;

      return mappedList;
    } catch (err) {
      console.error('Error fetching vehicles from backend:', err);
      const empty = [];
      empty.pagination = { page: 1, limit: 10, total: 0, totalPages: 1 };
      empty.total = 0;
      empty.vehicles = [];
      return empty;
    }
  },

  getVehicleById: async (id) => {
    try {
      const res = await apiClient.get(`/admin/vehicles/${id}`);
      const data = res.data || res;
      const v = data.vehicle || data.data || data;
      const mapped = mapVehicle(v);

      if (mapped) {
        if (data.pricing) {
          mapped.pricing = data.pricing;
          if (data.pricing.pricePerDay !== undefined && data.pricing.pricePerDay !== null) {
            mapped.pricePerDay = Number(data.pricing.pricePerDay);
          }
          if (data.pricing.pricePerHour !== undefined && data.pricing.pricePerHour !== null) {
            mapped.pricePerHour = Number(data.pricing.pricePerHour);
          }
          if (data.pricing.pricePer4Hours !== undefined && data.pricing.pricePer4Hours !== null) {
            mapped.pricePer4Hours = Number(data.pricing.pricePer4Hours);
          }
          if (data.pricing.securityDeposit !== undefined && data.pricing.securityDeposit !== null) {
            mapped.securityDeposit = Number(data.pricing.securityDeposit);
          }
          if (data.pricing.extraKmCharge !== undefined && data.pricing.extraKmCharge !== null) {
            mapped.extraKmCharge = Number(data.pricing.extraKmCharge);
          }
        }

        if (Array.isArray(data.images) && data.images.length > 0) {
          mapped.images = data.images.map((img) => ({
            id: img.id,
            vehicleId: img.vehicleId || img.vehicle_id,
            imageUrl: img.imageUrl || img.image_url || img.fileUrl || img.file_url,
            url: img.imageUrl || img.image_url || img.fileUrl || img.file_url,
            isCover: Boolean(img.isCover || img.is_cover),
            sortOrder: img.sortOrder ?? img.sort_order ?? 0,
            createdAt: img.createdAt || img.created_at,
          }));
        }

        if (Array.isArray(data.documents) && data.documents.length > 0) {
          mapped.documents = data.documents.map((d) => {
            const fileUrl = d.documentUrl || d.downloadUrl || d.fileUrl || d.file_url || null;
            return {
              id: d.id,
              vehicleId: d.vehicleId || d.vehicle_id || id,
              documentType: d.documentType || d.document_type || 'Document',
              documentName: d.documentName || d.document_name || d.documentType || 'Document',
              documentNumber: d.documentNumber || d.document_number || '—',
              verificationStatus: (d.verificationStatus || d.verification_status || d.status || 'verified').toLowerCase(),
              status: (d.verificationStatus || d.verification_status || d.status || 'verified').toLowerCase(),
              uploadedAt: d.uploadedAt || d.uploaded_at || d.createdAt || d.created_at,
              expiresAt: d.validTill || d.valid_till || d.expiresAt || d.expires_at || null,
              validTill: d.validTill || d.valid_till || d.expiresAt || d.expires_at || null,
              fileUrl,
              downloadUrl: fileUrl,
              documentUrl: fileUrl,
              storageKey: d.storageKey || d.storage_key || null,
              fileName: d.fileName || d.file_name || d.documentName || (d.storageKey ? d.storageKey.split('/').pop() : null),
              mimeType: d.mimeType || d.mime_type || null,
              fileType: d.fileType || d.file_type || null,
              rejectionReason: d.rejectionReason || d.rejection_reason || '',
              category: d.category || 'Vehicle Document',
            };
          });
        }

        if (data.bookingSummary || data.bookingStats) {
          const bs = data.bookingSummary || data.bookingStats;
          mapped.bookingStats = {
            total: Number(bs.total || 0),
            upcoming: Number(bs.upcoming || 0),
            active: Number(bs.active || 0),
            completed: Number(bs.completed || 0),
            cancelled: Number(bs.cancelled || 0),
            revenue: Number(bs.revenue || 0),
          };
        }
      }

      return mapped;
    } catch (err) {
      console.error(`Error fetching vehicle ${id} from backend:`, err);
      throw err;
    }
  },

  updateVehicleStatus: async (id, updates) => {
    const res = await apiClient.patch(`/admin/vehicles/${id}/status`, updates);
    return res.data || res;
  },

  activateVehicle: async (id, reason = 'Activated by Admin') => {
    const res = await apiClient.patch(`/admin/vehicles/${id}/activate`, { reason });
    return res.data || res;
  },

  deactivateVehicle: async (id, reason = 'Deactivated by Admin') => {
    const res = await apiClient.patch(`/admin/vehicles/${id}/deactivate`, { reason });
    return res.data || res;
  },

  updateVehicleVerification: async (id, verificationStatus) => {
    const res = await apiClient.patch(`/admin/vehicles/${id}/verification`, {
      verificationStatus: verificationStatus.toUpperCase(),
    });
    return res.data || res;
  },

  getVehicleDocuments: async (id) => {
    try {
      const res = await apiClient.get(`/admin/vehicles/${id}/documents`);
      const data = res.data || res;
      const list = data.documents || data.data || (Array.isArray(data) ? data : []);
      return list.map((d) => {
        const fileUrl = d.documentUrl || d.downloadUrl || d.fileUrl || d.file_url || null;
        return {
          id: d.id,
          vehicleId: d.vehicleId || d.vehicle_id || id,
          documentType: d.documentType || d.document_type || 'Document',
          documentName: d.documentName || d.document_name || d.documentType || 'Document',
          documentNumber: d.documentNumber || d.document_number || '—',
          verificationStatus: (d.verificationStatus || d.verification_status || d.status || 'verified').toLowerCase(),
          status: (d.verificationStatus || d.verification_status || d.status || 'verified').toLowerCase(),
          uploadedAt: d.uploadedAt || d.uploaded_at || d.createdAt || d.created_at,
          expiresAt: d.validTill || d.valid_till || d.expiresAt || d.expires_at || null,
          validTill: d.validTill || d.valid_till || d.expiresAt || d.expires_at || null,
          fileUrl,
          downloadUrl: fileUrl,
          documentUrl: fileUrl,
          storageKey: d.storageKey || d.storage_key || null,
          fileName: d.fileName || d.file_name || d.documentName || (d.storageKey ? d.storageKey.split('/').pop() : null),
          mimeType: d.mimeType || d.mime_type || null,
          fileType: d.fileType || d.file_type || null,
          rejectionReason: d.rejectionReason || d.rejection_reason || '',
          category: d.category || 'Vehicle Document',
        };
      });
    } catch (err) {
      console.error(`Error fetching documents for vehicle ${id}:`, err);
      return [];
    }
  },

  getVehicleDocumentDetail: async (vehicleId, documentId) => {
    try {
      const res = await apiClient.get(`/admin/vehicles/${vehicleId}/documents/${documentId}`);
      const data = res.data || res;
      const d = data.document || data.data || data;
      const fileUrl = d.documentUrl || d.downloadUrl || d.fileUrl || d.file_url || null;
      return {
        id: d.id,
        vehicleId: d.vehicleId || d.vehicle_id || vehicleId,
        documentType: d.documentType || d.document_type || 'Document',
        documentName: d.documentName || d.document_name || d.documentType || 'Document',
        documentNumber: d.documentNumber || d.document_number || '—',
        verificationStatus: (d.verificationStatus || d.verification_status || d.status || 'verified').toLowerCase(),
        status: (d.verificationStatus || d.verification_status || d.status || 'verified').toLowerCase(),
        uploadedAt: d.uploadedAt || d.uploaded_at || d.createdAt || d.created_at,
        expiresAt: d.validTill || d.valid_till || d.expiresAt || d.expires_at || null,
        validTill: d.validTill || d.valid_till || d.expiresAt || d.expires_at || null,
        fileUrl,
        downloadUrl: fileUrl,
        documentUrl: fileUrl,
        storageKey: d.storageKey || d.storage_key || null,
        fileName: d.fileName || d.file_name || d.documentName || (d.storageKey ? d.storageKey.split('/').pop() : null),
        mimeType: d.mimeType || d.mime_type || null,
        fileType: d.fileType || d.file_type || null,
        rejectionReason: d.rejectionReason || d.rejection_reason || '',
        category: d.category || 'Vehicle Document',
      };
    } catch (err) {
      console.error(`Error fetching document ${documentId} for vehicle ${vehicleId}:`, err);
      throw err;
    }
  },

  getVehicleBookings: async (id, params = {}) => {
    try {
      const res = await apiClient.get(`/admin/vehicles/${id}/bookings`, { params });
      const data = res.data || res;
      const list = data.bookings || data.data || (Array.isArray(data) ? data : []);
      return list.map((b) => ({
        id: b.id,
        bookingNumber: b.bookingNumber || b.booking_number || b.id,
        customerId: b.customerId || b.customer_id,
        customerName: b.customerName || b.customer?.name || 'Customer',
        customerPhone: b.customerPhone || b.customer?.phone || '—',
        partnerName: b.partnerName || b.partner?.businessName || b.partner?.name || '—',
        shopName: b.shopName || b.shop?.name || '—',
        vehicleName: b.vehicle?.modelName || `${b.vehicle?.brand || ''} ${b.vehicle?.model || ''}`.trim() || 'Vehicle',
        vehicleReg: b.vehicle?.registrationNumber || b.vehicleRegistrationNumber || '—',
        pickupDate: b.pickupDate || b.startAt || b.start_at,
        returnDate: b.returnDate || b.expectedReturnAt || b.expected_return_at,
        bookingStatus: (b.bookingStatus || b.status || 'confirmed').toLowerCase(),
        status: b.status,
        paymentStatus: (b.paymentStatus || b.payment_status || 'pending').toLowerCase(),
        amount: Number(b.amount ?? b.totalAmount ?? b.total_amount ?? 0),
        totalAmount: Number(b.totalAmount ?? b.amount ?? b.total_amount ?? 0),
        rating: b.rating !== undefined && b.rating !== null ? Number(b.rating) : (b.review?.rating ? Number(b.review.rating) : null),
        reviewComment: b.reviewComment || b.review_comment || b.review?.comment || null,
        review: b.review || (b.rating ? { rating: Number(b.rating), comment: b.reviewComment || b.review_comment } : null),
        createdAt: b.createdAt || b.created_at,
      }));
    } catch (err) {
      console.error(`Error fetching bookings for vehicle ${id}:`, err);
      return [];
    }
  },

  getVehicleImages: async (id) => {
    try {
      const res = await apiClient.get(`/admin/vehicles/${id}/images`);
      const data = res.data || res;
      const list = data.images || data.data || (Array.isArray(data) ? data : []);
      return list.map((img) => ({
        id: img.id,
        vehicleId: img.vehicleId || img.vehicle_id,
        imageUrl: img.imageUrl || img.image_url || img.fileUrl || img.file_url,
        url: img.imageUrl || img.image_url || img.fileUrl || img.file_url,
        isCover: Boolean(img.isCover || img.is_cover),
        sortOrder: img.sortOrder ?? img.sort_order ?? 0,
        createdAt: img.createdAt || img.created_at,
      }));
    } catch (err) {
      console.error(`Error fetching images for vehicle ${id}:`, err);
      return [];
    }
  },

  getVehicleStats: async (id) => {
    try {
      const res = await apiClient.get(`/admin/vehicles/${id}`);
      const data = res.data || res;
      const stats = data.bookingSummary || data.bookingStats || data.stats || {};
      return {
        total: Number(stats.total || 0),
        upcoming: Number(stats.upcoming || 0),
        active: Number(stats.active || 0),
        completed: Number(stats.completed || 0),
        cancelled: Number(stats.cancelled || 0),
        revenue: Number(stats.revenue || 0),
      };
    } catch (err) {
      console.error(`Error fetching stats for vehicle ${id}:`, err);
      return { total: 0, upcoming: 0, active: 0, completed: 0, cancelled: 0, revenue: 0 };
    }
  },
};
