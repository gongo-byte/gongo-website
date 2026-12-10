import { apiClient } from '../app/config/api';

const mapShop = (s) => {
  if (!s) return null;
  return {
    id: s.id,
    partnerId: s.partner_id || s.partnerId,
    partnerName: s.business_name || s.partnerName || s.partner_name || (s.partner && (s.partner.businessName || s.partner.name)) || 'Mobility Partner',
    name: s.shop_name || s.name || 'Station',
    city: s.city || 'Bengaluru',
    area: s.area || s.city || '',
    address: s.address || s.shop_address || '',
    status: (s.isActive ?? s.is_active ?? true) ? 'active' : 'suspended',
    verificationStatus: s.verificationStatus || s.verification_status || 'verified',
    vehicleCount: s.vehicleCount ?? s.vehicle_count ?? 0,
    rating: s.rating !== undefined && s.rating !== null ? Number(s.rating) : null,
    reviewCount: Number(s.reviewCount ?? s.review_count ?? 0),
    operatingHours: s.operatingHours || s.operating_hours || (s.operating_info?.workingHours) || '08:00 - 22:00',
    contactPhone: s.phone || s.contactPhone || s.partner_phone || '',
    phone: s.phone || s.contactPhone || s.partner_phone || '',
    createdAt: s.createdAt || s.created_at || new Date().toISOString(),
  };
};

export const shopsService = {
  getShops: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/shops', { params });
      const rawData = res.data || res;
      const list = Array.isArray(rawData) ? rawData : (rawData.shops || rawData.data || []);
      const meta = res.meta || rawData.meta || rawData.pagination || {};
      const mappedList = list.map(mapShop);

      const page = Number(params.page || meta.page || 1);
      const limit = Number(params.limit || params.pageSize || meta.limit || meta.pageSize || 10);
      const total = Number(meta.total !== undefined ? meta.total : mappedList.length);
      const totalPages = Number(meta.totalPages || Math.ceil(total / limit) || 1);

      mappedList.pagination = {
        page,
        limit,
        pageSize: limit,
        total,
        totalPages,
      };
      mappedList.total = total;
      mappedList.shops = mappedList;

      return mappedList;
    } catch (err) {
      console.error('Error fetching shops from backend:', err);
      const empty = [];
      empty.pagination = { page: 1, limit: 10, total: 0, totalPages: 1 };
      empty.total = 0;
      empty.shops = [];
      return empty;
    }
  },

  getShopById: async (id) => {
    const res = await apiClient.get(`/admin/shops/${id}`);
    const data = res.data || res;
    const s = data.shop || data.data || data;
    return mapShop(s);
  },

  updateShopStatus: async (id, isActive) => {
    const res = await apiClient.patch(`/admin/shops/${id}/status`, { isActive });
    return res.data || res;
  },

  getShopVehicles: async (id) => {
    try {
      const res = await apiClient.get(`/admin/shops/${id}/vehicles`);
      const data = res.data || res;
      const list = data.vehicles || data.data || (Array.isArray(data) ? data : []);
      return list.map((v) => ({
        ...v,
        coverImageUrl: v.coverImageUrl || v.cover_image_url || null,
        createdAt: v.createdAt || v.created_at || new Date().toISOString(),
      }));
    } catch (err) {
      console.error(`Error fetching vehicles for shop ${id}:`, err);
      return [];
    }
  },
};
