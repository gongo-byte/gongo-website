import { apiClient } from '../app/config/api';

const mapPartner = (p) => {
  if (!p) return null;
  return {
    id: p.id,
    partnerCode: p.partnerCode || p.partner_code || `GONGO-P-${String(p.id).slice(-4)}`,
    businessName: p.businessName || p.business_name || p.name || 'Mobility Partner',
    businessType: p.businessType || p.business_type || 'Fleet Operator',
    contactPhone: p.contactPhone || p.user_phone || p.phone || '',
    contactEmail: p.contactEmail || p.user_email || p.email || '',
    city: p.city || 'Bengaluru',
    kycStatus: (p.kycStatus || p.kyc_status || 'pending').toLowerCase(),
    status: p.status ? String(p.status).toLowerCase() : ((p.isActive ?? p.is_active ?? true) ? 'active' : 'suspended'),
    vehicleCount: p.vehicleCount ?? p.vehicle_count ?? p.vehicles ?? 0,
    shopCount: p.shopCount ?? p.shop_count ?? 1,
    rating: p.rating !== undefined && p.rating !== null ? Number(p.rating) : null,
    reviewCount: Number(p.reviewCount ?? p.review_count ?? 0),
    commissionRate: p.commissionRate ?? p.commission_rate ?? 15.0,
    totalEarnings: p.totalEarnings ?? p.total_earnings ?? 0,
    createdAt: p.createdAt || p.created_at || new Date().toISOString(),
    description: p.description || '',
    documents: p.documents || [],
    wallet: p.wallet || { balance: 0, pending: 0 },
  };
};

const mapPartnerShop = (s) => {
  if (!s) return null;
  return {
    id: s.id,
    partnerId: s.partnerId || s.partner_id,
    name: s.shopName || s.name || 'Station',
    shopName: s.shopName || s.name || 'Station',
    area: s.area || s.city || '',
    city: s.city || 'Bengaluru',
    address: s.shopAddress || s.address || '',
    shopAddress: s.shopAddress || s.address || '',
    status: (s.isActive ?? s.is_active ?? true) ? 'active' : 'suspended',
    verificationStatus: s.verificationStatus || 'verified',
    vehicleCount: s.vehicleCount ?? s.vehicle_count ?? 0,
    phone: s.phone || s.partnerPhone || '',
    operatingInfo: s.operatingInfo || '08:00 - 22:00',
    createdAt: s.createdAt || s.created_at || new Date().toISOString(),
  };
};

export const partnersService = {
  getPartners: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/partners', { params });
      const data = res.data || res;
      const list = data.partners || data.data || (Array.isArray(data) ? data : []);
      return list.map(mapPartner);
    } catch (err) {
      console.error('Error fetching partners from backend:', err);
      return [];
    }
  },

  getPartnerById: async (id) => {
    const res = await apiClient.get(`/admin/partners/${id}`);
    const data = res.data || res;
    const p = data.partner || data.data || data;
    return mapPartner(p);
  },

  updatePartnerStatus: async (id, { isActive, partnerStatus, reason, force = false }) => {
    const res = await apiClient.patch(`/admin/partners/${id}/status`, {
      isActive,
      partnerStatus: partnerStatus || (isActive ? 'ONLINE' : 'OFFLINE'),
      reason: reason || 'Admin portal status update',
      force: Boolean(force),
    });
    return res.data || res;
  },

  suspendPartner: async (id, { reason, force = false } = {}) => {
    const res = await apiClient.patch(`/admin/partners/${id}/suspend`, {
      reason: reason || 'Suspended by admin',
      force: Boolean(force),
    });
    return res.data || res;
  },

  reactivatePartner: async (id, { reason } = {}) => {
    const res = await apiClient.patch(`/admin/partners/${id}/reactivate`, {
      reason: reason || 'Reactivated by admin',
    });
    return res.data || res;
  },

  getPartnerDocuments: async (id) => {
    try {
      const res = await apiClient.get(`/admin/partners/${id}/documents`);
      const data = res.data || res;
      return data.documents || data.data || (Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(`Error fetching documents for partner ${id}:`, err);
      return [];
    }
  },

  getPartnerShops: async (id) => {
    try {
      const res = await apiClient.get(`/admin/partners/${id}/shops`);
      const data = res.data || res;
      const list = data.shops || data.data || (Array.isArray(data) ? data : []);
      return list.map(mapPartnerShop);
    } catch (err) {
      console.error(`Error fetching shops for partner ${id}:`, err);
      return [];
    }
  },

  getPartnerBookings: async (id) => {
    try {
      const res = await apiClient.get(`/admin/partners/${id}/bookings`);
      const data = res.data || res;
      return data.bookings || data.data || (Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(`Error fetching bookings for partner ${id}:`, err);
      return [];
    }
  },

  getPartnerStats: async (id) => {
    try {
      const res = await apiClient.get(`/admin/partners/${id}`);
      const data = res.data || res;
      return (
        data.earnings ||
        data.stats ||
        (data.partner && data.partner.wallet) || { totalBookings: 0, totalRevenue: 0, activeBookings: 0 }
      );
    } catch (err) {
      console.error(`Error fetching stats for partner ${id}:`, err);
      return { totalBookings: 0, totalRevenue: 0, activeBookings: 0 };
    }
  },
};
