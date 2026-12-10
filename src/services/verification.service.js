import { apiClient } from '../app/config/api';

export const verificationService = {
  getPartnerVerifications: async (params = {}) => {
    try {
      const queryParams = { unverifiedOnly: true, ...params };
      const res = await apiClient.get('/admin/verifications/partners', { params: queryParams });
      const data = res.data || res;
      const list = data.partners || data.data || (Array.isArray(data) ? data : []);
      const mapped = list.map((p) => ({
        id: p.id,
        partnerId: p.partnerId || p.id,
        partnerReference: p.partnerReference || p.partner_reference || p.partnerCode || p.partner_code || null,
        partnerCode: p.partnerCode || p.partner_code || p.partnerReference || p.partner_reference || null,
        businessName: p.businessName || p.business_name || (p.owner && p.owner.name) || 'Partner',
        legalName: p.legalName || p.legal_name || (p.owner && p.owner.name) || p.businessName || 'Partner Representative',
        businessType: p.businessType || p.business_type || 'Fleet Operator',
        city: p.city || 'Bengaluru',
        panNumber: p.panNumber || p.pan_number || '—',
        aadhaarReference: p.aadhaarReference || p.aadhaar_number || '—',
        gstNumber: p.gstNumber || p.gst_number || '—',
        kycStatus: (p.kycStatus || p.kyc_status || 'pending').toLowerCase(),
        status: p.status ? String(p.status).toLowerCase() : ((p.isActive ?? p.is_active ?? true) ? 'active' : 'suspended'),
        partnerAccountStatus: p.status ? String(p.status).toLowerCase() : ((p.isActive ?? p.is_active ?? true) ? 'active' : 'suspended'),
        partnerStatus: p.partnerStatus || p.partner_status || 'OFFLINE',
        verificationStatus: (p.verificationStatus || p.verification_status || p.kycStatus || p.kyc_status || 'pending').toLowerCase(),
        owner: p.owner || { name: p.businessName || 'Owner', email: p.email || '', phone: p.phone || '' },
        documentCounts: p.documentCounts || { total: 0, verified: 0, pending: 0, rejected: 0 },
        documents: p.documents || [],
        bankAccount: (p.bankAccount || p.bank_account) ? {
          bankName: p.bankAccount?.bankName || p.bankAccount?.bank_name || p.bank_account?.bank_name || p.bank_account?.bankName || '',
          accountNumber: p.bankAccount?.accountNumber || p.bankAccount?.account_number || p.bankAccount?.accountNumberMasked || p.bank_account?.account_number_masked || p.bank_account?.account_number || '',
          ifsc: p.bankAccount?.ifsc || p.bankAccount?.ifscCode || p.bank_account?.ifsc_code || '',
          accountHolder: p.bankAccount?.accountHolder || p.bankAccount?.account_holder_name || p.bank_account?.account_holder_name || '',
        } : null,
        submittedAt: p.submittedAt || p.created_at || p.createdAt || new Date().toISOString(),
        createdAt: p.createdAt || p.created_at || new Date().toISOString(),
      }));

      if (queryParams.unverifiedOnly !== false && queryParams.kycStatus !== 'VERIFIED') {
        return mapped.filter(
          (p) =>
            p.kycStatus !== 'verified' ||
            p.verificationStatus !== 'verified' ||
            p.documentCounts?.pending > 0
        );
      }
      return mapped;
    } catch (err) {
      console.error('Error fetching partner verifications from backend:', err);
      return [];
    }
  },

  getPartnerVerificationById: async (id) => {
    try {
      const res = await apiClient.get(`/admin/verifications/partners/${id}`);
      const data = res.data || res;
      return data.partner || data.data || data;
    } catch (err) {
      console.error(`Error fetching partner verification ${id}:`, err);
      return null;
    }
  },

  approvePartner: async (id, notes = 'Verified by administrator') => {
    const res = await apiClient.post(`/admin/verifications/partners/${id}/approve`, {
      notes: notes || 'Verified by administrator',
      reason: notes || 'Verified by administrator',
    });
    return res.data || res;
  },

  rejectPartner: async (id, reason = 'Document verification failed', notes = '') => {
    const res = await apiClient.post(`/admin/verifications/partners/${id}/reject`, {
      reason: reason || notes || 'Document verification failed',
      notes: notes || reason || 'Document verification failed',
    });
    return res.data || res;
  },

  updatePartnerKycStatus: async (id, { kycStatus, reason, notes }) => {
    const status = String(kycStatus).toUpperCase();
    if (status === 'VERIFIED' || status === 'APPROVED') {
      return verificationService.approvePartner(id, reason || notes || 'Verified by administrator');
    }
    return verificationService.rejectPartner(id, reason || notes || 'Document verification failed');
  },

  getVehicleVerifications: async (params = {}) => {
    try {
      const queryParams = { unverifiedOnly: true, ...params };
      const res = await apiClient.get('/admin/verifications/vehicles', { params: queryParams });
      const data = res.data || res;
      const list = data.vehicles || data.data || (Array.isArray(data) ? data : []);
      const mapped = list.map((v) => ({
        id: v.id,
        vehicleId: v.vehicleId || v.id,
        brand: v.brand || '',
        model: v.model || '',
        modelName: `${v.brand || ''} ${v.model || ''}`.trim() || 'Vehicle',
        variant: v.variant || '',
        category: v.category || 'BIKE',
        registrationNumber: v.registrationNumber || v.registration_number || '',
        chassisNumber: v.chassisNumber || v.chassis_number || '—',
        engineNumber: v.engineNumber || v.engine_number || '—',
        color: v.color || 'Standard',
        manufactureYear: v.year || v.manufactureYear || new Date().getFullYear(),
        partnerName: (v.partner && (v.partner.ownerName || v.partner.name || v.partner.businessName)) || v.partnerName || (v.partner && v.partner.owner && v.partner.owner.name) || 'Partner',
        shopName: (v.shop && (v.shop.name || v.shop.shopName)) || v.shopName || 'Main Station',
        verificationStatus: (v.verificationStatus || v.verification_status || 'pending').toLowerCase(),
        status: (v.verificationStatus || v.verification_status || 'pending').toLowerCase(),
        partner: v.partner || { name: v.partnerName || 'Partner', businessName: v.partnerName || 'Partner', city: 'Bengaluru' },
        shop: v.shop || { name: v.shopName || 'Main Station' },
        documentCounts: v.documentCounts || { total: 0, verified: 0, pending: 0, rejected: 0 },
        documents: v.documents || [],
        submittedAt: v.submittedAt || v.created_at || v.createdAt || new Date().toISOString(),
        createdAt: v.createdAt || v.created_at || new Date().toISOString(),
      }));

      if (queryParams.unverifiedOnly !== false && queryParams.verificationStatus !== 'VERIFIED') {
        return mapped.filter(
          (v) =>
            v.verificationStatus !== 'verified' ||
            v.status !== 'verified' ||
            v.documentCounts?.pending > 0
        );
      }
      return mapped;
    } catch (err) {
      console.error('Error fetching vehicle verifications from backend:', err);
      return [];
    }
  },

  getVehicleVerificationById: async (id) => {
    try {
      const res = await apiClient.get(`/admin/verifications/vehicles/${id}`);
      const data = res.data || res;
      return data.vehicle || data.data || data;
    } catch (err) {
      console.error(`Error fetching vehicle verification ${id}:`, err);
      return null;
    }
  },

  approveVehicle: async (id, notes = 'Vehicle verified by administrator') => {
    const res = await apiClient.post(`/admin/verifications/vehicles/${id}/approve`, { notes });
    return res.data || res;
  },

  rejectVehicle: async (id, reason = 'Vehicle verification rejected', notes = '') => {
    const res = await apiClient.post(`/admin/verifications/vehicles/${id}/reject`, { reason, notes });
    return res.data || res;
  },

  updateVehicleVerificationStatus: async (id, { verificationStatus, reason }) => {
    const status = String(verificationStatus).toUpperCase();
    if (status === 'VERIFIED' || status === 'APPROVED') {
      return verificationService.approveVehicle(id, reason);
    }
    return verificationService.rejectVehicle(id, reason);
  },

  updateDocumentStatus: async (id, { verificationStatus, rejectionReason }) => {
    const status = String(verificationStatus).toUpperCase();
    if (status === 'VERIFIED' || status === 'APPROVED') {
      const res = await apiClient.post(`/admin/verifications/documents/${id}/approve`, {});
      return res.data || res;
    }
    const res = await apiClient.post(`/admin/verifications/documents/${id}/reject`, {
      reason: rejectionReason || 'Document rejected',
    });
    return res.data || res;
  },

  getVehicleImageSignedUrl: async (imageId) => {
    const res = await apiClient.get(`/admin/verifications/vehicle-images/${imageId}/url`);
    return res.data || res;
  },

  approveVehicleImage: async (imageId, reason = 'Vehicle photo verified by administrator') => {
    const res = await apiClient.post(`/admin/verifications/vehicle-images/${imageId}/approve`, { reason });
    return res.data || res;
  },

  rejectVehicleImage: async (imageId, reason) => {
    const res = await apiClient.post(`/admin/verifications/vehicle-images/${imageId}/reject`, { reason });
    return res.data || res;
  },
};
