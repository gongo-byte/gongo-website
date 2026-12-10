import { apiClient } from '../app/config/api';

export const bannerService = {
  /**
   * Lists all banners with optional filtering.
   */
  listBanners: async (params = {}) => {
    const res = await apiClient.get('/admin/banners', { params });
    return res.data || res;
  },

  /**
   * Retrieves single banner by ID.
   */
  getBanner: async (id) => {
    const res = await apiClient.get(`/admin/banners/${id}`);
    return res.data || res;
  },

  /**
   * Uploads an asset file directly to the backend for validation and storage.
   */
  uploadAsset: async ({ fileBase64, filename, assetType }) => {
    const res = await apiClient.post('/admin/banners/upload', {
      fileBase64,
      filename,
      assetType,
    });
    return res.data || res;
  },

  /**
   * Creates a new banner record.
   */
  createBanner: async (data) => {
    const res = await apiClient.post('/admin/banners', data);
    return res.data || res;
  },

  /**
   * Creates multiple banner records in a single batch.
   */
  createBulk: async (banners) => {
    const res = await apiClient.post('/admin/banners/bulk', { banners });
    return res.data || res;
  },

  /**
   * Updates banner metadata or replaces its asset.
   */
  updateBanner: async (id, data) => {
    const res = await apiClient.patch(`/admin/banners/${id}`, data);
    return res.data || res;
  },

  /**
   * Toggles active / inactive status of a banner.
   */
  updateStatus: async (id, isActive) => {
    const res = await apiClient.patch(`/admin/banners/${id}/status`, { isActive });
    return res.data || res;
  },

  /**
   * Deletes a banner safely.
   */
  deleteBanner: async (id) => {
    const res = await apiClient.delete(`/admin/banners/${id}`);
    return res.data || res;
  },

  /**
   * Updates the display order of multiple banners.
   */
  reorderBanners: async (orderedIds) => {
    const res = await apiClient.put('/admin/banners/reorder', { orderedIds });
    return res.data || res;
  },
};
