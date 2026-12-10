import { apiClient } from '../app/config/api';

/**
 * Administrative Franchise Application Service
 * Manages franchise territory partner applications, review pipelines, and audit logs.
 */
export const franchiseService = {
  /**
   * Retrieves paginated list of franchise applications with optional filtering.
   *
   * @param {object} params
   * @param {number} [params.page=1]
   * @param {number} [params.limit=20]
   * @param {string} [params.search]
   * @param {string} [params.status] 'all' | 'new' | 'contacted' | 'in_review' | 'approved' | 'rejected' | 'closed'
   * @returns {Promise<{ items: Array, total: number, page: number, limit: number, totalPages: number }>}
   */
  getFranchiseApplications: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.search?.trim()) query.append('search', params.search.trim());
    if (params.status && params.status !== 'all') query.append('status', params.status);

    const queryString = query.toString();
    const endpoint = `/admin/franchise-applications${queryString ? `?${queryString}` : ''}`;
    const res = await apiClient.get(endpoint);
    return res?.data || { items: [], total: 0, page: 1, limit: 20, totalPages: 1 };
  },

  /**
   * Retrieves single franchise application detail by ID.
   *
   * @param {string} id Application UUID
   * @returns {Promise<object>}
   */
  getFranchiseApplicationById: async (id) => {
    if (!id) throw new Error('Application ID is required');
    const res = await apiClient.get(`/admin/franchise-applications/${id}`);
    return res?.data || null;
  },

  /**
   * Updates application status with admin review notes.
   *
   * @param {string} id Application UUID
   * @param {object} payload
   * @param {string} payload.status 'new' | 'contacted' | 'in_review' | 'approved' | 'rejected' | 'closed'
   * @param {string} [payload.adminNotes]
   * @returns {Promise<object>}
   */
  updateFranchiseApplicationStatus: async (id, payload) => {
    if (!id) throw new Error('Application ID is required');
    if (!payload.status) throw new Error('Status is required');
    const res = await apiClient.patch(`/admin/franchise-applications/${id}/status`, {
      status: payload.status,
      adminNotes: payload.adminNotes?.trim() || null,
    });
    return res?.data || res;
  },
};

export default franchiseService;
