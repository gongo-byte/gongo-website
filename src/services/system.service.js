import { apiClient } from '../app/config/api';

export const systemService = {
  getUsers: async () => {
    try {
      const res = await apiClient.get('/admin/users');
      const data = res.data || res;
      return data.users || data.data || (Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching admin users from backend:', err);
      return [];
    }
  },

  createUser: async (user) => {
    const res = await apiClient.post('/admin/users', user);
    return res.data || res;
  },

  updateUserStatus: async (id, isActive) => {
    const res = await apiClient.patch(`/admin/users/${id}/status`, { isActive });
    return res.data || res;
  },

  getAuditLogs: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/audit-logs', { params });
      const data = res.data || res;
      const logs = data.logs || data.data || data.activity || (Array.isArray(data) ? data : []);
      return {
        logs: logs.map((l) => ({
          id: l.id || `aud-${Date.now()}`,
          actorName: l.actorName || l.actor || (l.actorId ? `Admin (${l.actorId})` : 'System Admin'),
          action: l.action || 'ACTION_LOGGED',
          entityType: l.targetResource || l.entityType || 'SYSTEM',
          entityId: l.targetResourceId || l.entityId || '—',
          reason: l.reason || l.changes?.reason || 'Administrative action recorded',
          ipAddress: l.ipAddress || l.ip_address || '—',
          userAgent: l.userAgent || l.user_agent || '—',
          createdAt: l.createdAt || l.created_at || l.timestamp || new Date().toISOString(),
          details: l.changes || l.details || {},
        })),
        total: data.pagination?.total || logs.length,
      };
    } catch (err) {
      console.error('Error fetching audit logs from backend:', err);
      return { logs: [], total: 0 };
    }
  },

  getSettings: async () => {
    try {
      const res = await apiClient.get('/admin/settings');
      const data = res.data || res;
      return data.settings || data.data || data || {
        cancellationWindow1: 12,
        cancellationRefund1: 100,
        cancellationWindow2: 6,
        cancellationRefund2: 50,
        maxBookingDays: 30,
        autoApproveVerifiedPartnerVehicles: false,
      };
    } catch (err) {
      console.error('Error fetching settings from backend:', err);
      return {
        cancellationWindow1: 12,
        cancellationRefund1: 100,
        cancellationWindow2: 6,
        cancellationRefund2: 50,
        maxBookingDays: 30,
        autoApproveVerifiedPartnerVehicles: false,
      };
    }
  },

  updateSettings: async (settings) => {
    const res = await apiClient.patch('/admin/settings', settings);
    return res.data || res;
  },

  getPlatformFees: async (vehicleType = null) => {
    try {
      const params = vehicleType && vehicleType !== 'all' ? { vehicleType } : {};
      const res = await apiClient.get('/admin/platform-fee', { params });
      const payload = res.data?.data || res.data || res;
      return {
        serviceCharge: Number(payload?.serviceCharge?.value ?? (vehicleType === 'car' ? 5.00 : 2.50)),
        convenienceFee: Number(payload?.convenienceFee?.value ?? (vehicleType === 'car' ? 3.00 : 2.00)),
        gst: Number(payload?.gst?.value ?? 18.00),
        bike: payload?.bike ? {
          serviceCharge: Number(payload.bike.serviceCharge?.value ?? 2.50),
          convenienceFee: Number(payload.bike.convenienceFee?.value ?? 2.00),
          gst: Number(payload.bike.gst?.value ?? 18.00),
        } : null,
        car: payload?.car ? {
          serviceCharge: Number(payload.car.serviceCharge?.value ?? 5.00),
          convenienceFee: Number(payload.car.convenienceFee?.value ?? 3.00),
          gst: Number(payload.car.gst?.value ?? 18.00),
        } : null,
      };
    } catch (err) {
      console.error('Error fetching platform fees from backend:', err);
      return {
        serviceCharge: vehicleType === 'car' ? 5.00 : 2.50,
        convenienceFee: vehicleType === 'car' ? 3.00 : 2.00,
        gst: 18.00,
        bike: { serviceCharge: 2.50, convenienceFee: 2.00, gst: 18.00 },
        car: { serviceCharge: 5.00, convenienceFee: 3.00, gst: 18.00 },
      };
    }
  },

  updatePlatformFees: async (fees, vehicleType = 'bike') => {
    const payload = {
      serviceCharge: Number(fees.serviceCharge),
      convenienceFee: Number(fees.convenienceFee),
      gst: Number(fees.gst),
      vehicleType,
    };
    const res = await apiClient.put(`/admin/platform-fee/${vehicleType}`, payload);
    return res.data || res;
  },

  getCancellationRules: async (vehicleType = null) => {
    try {
      const params = vehicleType && vehicleType !== 'all' ? { vehicleType } : {};
      const res = await apiClient.get('/admin/cancellation-rules', { params });
      const payload = res.data?.data || res.data || res;
      return payload || { bike: [], car: [] };
    } catch (err) {
      console.error('Error fetching cancellation rules from backend:', err);
      return {
        bike: [
          { tier: 1, noticeHours: 6, refundPercentage: 0 },
          { tier: 2, noticeHours: 12, refundPercentage: 50 },
          { tier: 3, noticeHours: 24, refundPercentage: 100 },
        ],
        car: [
          { tier: 1, noticeHours: 12, refundPercentage: 0 },
          { tier: 2, noticeHours: 24, refundPercentage: 50 },
          { tier: 3, noticeHours: 24, refundPercentage: 100 },
        ],
      };
    }
  },

  updateCancellationRules: async (payload) => {
    const res = await apiClient.put('/admin/cancellation-rules', payload);
    return res.data || res;
  },
};

