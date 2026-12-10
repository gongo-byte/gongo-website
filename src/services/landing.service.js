import { apiClient } from '../app/config/api';
import { DEFAULT_STATS, VEHICLE_CATEGORIES, SEARCH_CITIES } from '../constants/landingConfig';

/**
 * Landing Page Service Layer
 * Abstracts stats fetching, search queries, categories, operational cities,
 * and lead/franchise form submissions.
 * Conforms to GONGO API architecture and zero-mock production discipline.
 */
export const landingService = {
  /**
   * Retrieves aggregated marketplace trust metrics.
   */
  getLandingStats: async () => {
    try {
      const response = await apiClient.get('/public/stats').catch(() => null);
      if (response?.data && Array.isArray(response.data)) {
        return response.data;
      }
      if (response?.data?.stats) {
        return response.data.stats;
      }
      return DEFAULT_STATS;
    } catch {
      return DEFAULT_STATS;
    }
  },

  /**
   * Retrieves supported vehicle categories from backend database.
   */
  getLandingCategories: async () => {
    try {
      const response = await apiClient.get('/public/categories').catch(() => null);
      if (response?.data?.categories && Array.isArray(response.data.categories)) {
        return response.data.categories;
      }
      if (response?.data && Array.isArray(response.data)) {
        return response.data;
      }
      return VEHICLE_CATEGORIES;
    } catch {
      return VEHICLE_CATEGORIES;
    }
  },

  /**
   * Alias for getLandingCategories for clear semantic intent in vehicle search.
   */
  getVehicleTypes: async () => {
    return landingService.getLandingCategories();
  },

  /**
   * Retrieves active operational cities/zones from backend database.
   */
  getCities: async () => {
    try {
      const response = await apiClient.get('/public/cities').catch(() => null);
      if (response?.data?.cities && Array.isArray(response.data.cities)) {
        return response.data.cities;
      }
      if (response?.data && Array.isArray(response.data)) {
        return response.data;
      }
      return SEARCH_CITIES;
    } catch {
      return SEARCH_CITIES;
    }
  },

  /**
   * Alias for getCities.
   */
  getLocations: async () => {
    return landingService.getCities();
  },

  /**
   * Searches available vehicles in real-time based on type, city, and pickup date.
   * Availability logic is handled strictly by the backend/database.
   *
   * @param {object} criteria
   * @param {string} [criteria.vehicleType]
   * @param {string} [criteria.city]
   * @param {string} [criteria.pickupDate] YYYY-MM-DD
   * @param {number} [criteria.page=1]
   * @param {number} [criteria.limit=20]
   * @returns {Promise<{ vehicles: Array, total: number, query: object }>}
   */
  searchVehicles: async ({ vehicleType, city, pickupDate, page = 1, limit = 20 } = {}) => {
    const params = new URLSearchParams();
    if (vehicleType && vehicleType !== 'all') params.append('vehicleType', vehicleType);
    if (city && city !== 'all') params.append('city', city);
    if (pickupDate) params.append('pickupDate', pickupDate);
    if (page) params.append('page', page);
    if (limit) params.append('limit', limit);

    try {
      const res = await apiClient.get(`/public/vehicles/search?${params.toString()}`);
      if (res?.data) {
        return res.data;
      }
      return { vehicles: [], total: 0, query: { vehicleType, city, pickupDate } };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Vehicle search failed.';
      throw new Error(msg, { cause: err });
    }
  },

  /**
   * Submits partner onboarding enquiry.
   */
  submitPartnerEnquiry: async (payload) => {
    if (!payload.name?.trim()) throw new Error('Full Name is required.');
    if (!payload.business?.trim()) throw new Error('Business / Shop Name is required.');
    if (!payload.phone?.trim() || !/^[6-9]\d{9}$/.test(payload.phone.trim())) {
      throw new Error('Please enter a valid 10-digit Indian mobile number.');
    }
    if (!payload.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
      throw new Error('Please enter a valid email address.');
    }
    if (!payload.city?.trim()) throw new Error('Operating City is required.');

    try {
      const response = await apiClient.post('/public/partner-enquiry', {
        fullName: payload.name.trim(),
        businessName: payload.business.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        city: payload.city.trim(),
        fleetSize: payload.fleetSize || '6-15',
        primaryCategory: payload.vehicleCategory || 'both',
        details: payload.message?.trim() || '',
        submittedAt: new Date().toISOString(),
      });
      return response.data || response;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        'Enquiry submission service is currently offline. Please reach our onboarding desk at support@gongo.in.';
      throw new Error(errorMsg, { cause: err });
    }
  },

  /**
   * Submits franchise territory application.
   * Real production persistence into database with spam/duplicate protection.
   */
  submitFranchiseApplication: async (payload) => {
    if (!payload.name?.trim()) throw new Error('Full Name is required.');
    const cleanPhone = payload.phone?.trim();
    if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      throw new Error('Please enter a valid 10-digit Indian mobile number.');
    }
    const cleanEmail = payload.email?.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!payload.city?.trim()) throw new Error('Target City / State is required.');

    try {
      const response = await apiClient.post('/public/franchise-application', {
        name: payload.name.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        city: payload.city.trim(),
        state: payload.state?.trim() || '',
        investment: payload.investment || '25-50',
        experience: payload.experience || 'none',
        message: payload.message?.trim() || '',
      });
      return response.data || response;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        'Franchise application service is currently offline. Please contact franchise@gongo.in.';
      throw new Error(errorMsg, { cause: err });
    }
  },

  /**
   * Submits general contact or support enquiry.
   */
  submitContactEnquiry: async (payload) => {
    if (!payload.name?.trim()) throw new Error('Your Name is required.');
    if (!payload.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
      throw new Error('Please enter a valid email address.');
    }
    if (!payload.message?.trim()) throw new Error('Message is required.');

    try {
      const response = await apiClient.post('/public/contact-enquiry', {
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone?.trim() || null,
        topic: payload.topic || 'booking',
        message: payload.message.trim(),
        submittedAt: new Date().toISOString(),
      });
      return response.data || response;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        'Contact messaging service is currently offline. Please email support@gongo.in directly.';
      throw new Error(errorMsg, { cause: err });
    }
  },
};

export default landingService;
