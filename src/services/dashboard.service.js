import { apiClient } from '../app/config/api';

export const dashboardService = {
  getOverviewStats: async () => {
    const res = await apiClient.get('/admin/dashboard');
    return res.data || res;
  },

  getDomainStats: async () => {
    const res = await apiClient.get('/admin/dashboard/stats');
    return res.data || res;
  },

  getRevenueMetrics: async (timeRange = 'weekly') => {
    let preset = '7d';
    if (timeRange === 'today') preset = 'today';
    else if (timeRange === 'monthly') preset = 'month';
    else if (timeRange === 'year') preset = '30d';
    const res = await apiClient.get(`/admin/dashboard/revenue?preset=${preset}`);
    return res.data || res;
  },

  getBookingsMetrics: async () => {
    const res = await apiClient.get('/admin/dashboard/bookings');
    return res.data || res;
  },

  getCategoryDistribution: async () => {
    const res = await apiClient.get('/admin/dashboard/category-distribution');
    const data = res.data || res;
    return data.distribution || (Array.isArray(data) ? data : []);
  },

  getUrgentAlerts: async () => {
    const res = await apiClient.get('/admin/dashboard/urgent-alerts');
    const data = res.data || res;
    const pendingKyc = data.pendingPartnerKyc ?? data.pendingKYC ?? data.pendingKycCount ?? 0;
    const pendingDocs = data.pendingVehicleDocs ?? data.pendingDocuments ?? 0;
    const pendingVehicles = data.pendingVehicleCount ?? (data.pendingVehicleDocs ?? 0);
    const openDisputes = data.openDisputes ?? data.openDisputesCount ?? 0;
    return {
      ...data,
      pendingPartnerKyc: pendingKyc,
      pendingVehicleDocs: pendingDocs,
      pendingKYC: pendingKyc,
      pendingKycCount: pendingKyc,
      pendingDocuments: pendingDocs,
      pendingVehicleCount: pendingVehicles,
      openDisputes,
      openDisputesCount: openDisputes,
    };
  },
};
