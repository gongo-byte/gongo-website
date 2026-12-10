import { apiClient } from '../app/config/api';

const mapCustomer = (c) => {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name || 'Customer User',
    email: c.email || '',
    phone: c.phone || '',
    status: (c.isActive ?? c.is_active ?? true) ? 'active' : 'suspended',
    totalBookings: c.totalBookings ?? c.total_bookings ?? 0,
    activeBookings: c.activeBookings ?? c.active_bookings ?? 0,
    totalSpent: c.totalSpent ?? c.total_spent ?? 0,
    kycStatus: (c.kycStatus || c.kyc_status || 'verified').toLowerCase(),
    city: c.city || 'Bengaluru',
    profile: c.profile || {},
    statistics: c.statistics || { totalBookings: c.total_bookings || 0, totalSpent: c.total_spent || 0 },
    recentBookings: c.recentBookings || c.recent_bookings || [],
    createdAt: c.createdAt || c.created_at || c.joinedAt || new Date().toISOString(),
  };
};

export const customersService = {
  getCustomers: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/customers', { params });
      const data = res.data || res;
      const list = data.customers || data.data || (Array.isArray(data) ? data : []);
      return list.map(mapCustomer);
    } catch (err) {
      console.error('Error fetching customers from backend:', err);
      return [];
    }
  },

  getCustomerById: async (id) => {
    try {
      const res = await apiClient.get(`/admin/customers/${id}`);
      const data = res.data || res;
      const c = data.customer || data.data || data;
      return mapCustomer(c);
    } catch (err) {
      console.error(`Error fetching customer ${id} from backend:`, err);
      return null;
    }
  },

  updateCustomerStatus: async (id, isActive, reason) => {
    const res = await apiClient.patch(`/admin/customers/${id}/status`, {
      isActive,
      reason: reason || 'Admin portal customer status update',
    });
    return res.data || res;
  },

  getCustomerBookings: async (id) => {
    try {
      const res = await apiClient.get(`/admin/customers/${id}/bookings`);
      const data = res.data || res;
      return data.bookings || data.data || (Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(`Error fetching bookings for customer ${id}:`, err);
      return [];
    }
  },

  getCustomerDocuments: async (id) => {
    try {
      const res = await apiClient.get(`/admin/customers/${id}/documents`);
      const data = res.data || res;
      return data.documents || data.data || (Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(`Error fetching documents for customer ${id}:`, err);
      return [];
    }
  },

  getCustomerStats: async (id) => {
    try {
      const res = await apiClient.get(`/admin/customers/${id}`);
      const data = res.data || res;
      return data.statistics || data.stats || (data.customer && data.customer.statistics) || { totalBookings: 0, totalSpent: 0 };
    } catch (err) {
      console.error(`Error fetching stats for customer ${id}:`, err);
      return { totalBookings: 0, totalSpent: 0 };
    }
  },
};
