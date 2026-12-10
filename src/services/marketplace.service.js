import { apiClient } from '../app/config/api';

export const marketplaceService = {
  // Coupons Management (/admin/coupons)
  getCoupons: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/coupons', { params });
      const payload = res.data?.data || res.data || res;
      return payload.coupons || (Array.isArray(payload) ? payload : []);
    } catch (err) {
      console.error('Error fetching coupons from backend:', err);
      return [];
    }
  },

  createCoupon: async (coupon) => {
    const res = await apiClient.post('/admin/coupons', coupon);
    return res.data?.data || res.data || res;
  },

  updateCoupon: async (id, updates) => {
    const res = await apiClient.patch(`/admin/coupons/${id}`, updates);
    return res.data?.data || res.data || res;
  },

  updateCouponStatus: async (id, active) => {
    const res = await apiClient.patch(`/admin/coupons/${id}`, { active });
    return res.data?.data || res.data || res;
  },

  deleteCoupon: async (id) => {
    const res = await apiClient.delete(`/admin/coupons/${id}`);
    return res.data?.data || res.data || res;
  },

  // Offers & Promotions Management (/admin/offers)
  getOffers: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/offers', { params });
      const payload = res.data?.data || res.data || res;
      return payload.offers || (Array.isArray(payload) ? payload : []);
    } catch (err) {
      console.error('Error fetching offers from backend:', err);
      return [];
    }
  },

  createOffer: async (offer) => {
    const res = await apiClient.post('/admin/offers', offer);
    return res.data?.data || res.data || res;
  },

  updateOffer: async (id, updates) => {
    const res = await apiClient.patch(`/admin/offers/${id}`, updates);
    return res.data?.data || res.data || res;
  },

  updateOfferStatus: async (id, active) => {
    const res = await apiClient.patch(`/admin/offers/${id}`, { active });
    return res.data?.data || res.data || res;
  },

  deleteOffer: async (id) => {
    const res = await apiClient.delete(`/admin/offers/${id}`);
    return res.data?.data || res.data || res;
  },

  uploadOfferAsset: async ({ fileBase64, filename, assetType = 'IMAGE' }) => {
    const res = await apiClient.post('/admin/offers/upload', {
      fileBase64,
      filename,
      assetType,
    });
    return res.data?.data || res.data || res;
  },

  reorderOffers: async (orderedIds) => {
    const res = await apiClient.put('/admin/offers/reorder', { orderedIds });
    return res.data?.data || res.data || res;
  },

  getReviews: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/reviews', { params });
      const data = res.data || res;
      const list = data.reviews || data.data || (Array.isArray(data) ? data : []);
      return list.map((r) => ({
        id: r.id,
        customerName: r.customerName || r.customer_name || (r.customer && r.customer.name) || 'Customer',
        partnerName: r.partnerName || r.partner_name || (r.partner && r.partner.businessName) || 'Partner',
        vehicleName: r.vehicleName || r.vehicle_name || (r.vehicle && `${r.vehicle.brand} ${r.vehicle.model}`) || 'Vehicle',
        rating: r.rating || 5,
        reviewText: r.reviewText || r.review_text || r.comment || '',
        status: (r.status || 'active').toLowerCase(),
        createdAt: r.createdAt || r.created_at || new Date().toISOString(),
      }));
    } catch (err) {
      console.error('Error fetching reviews from backend:', err);
      return [];
    }
  },

  moderateReview: async (id, status) => {
    const res = await apiClient.patch(`/admin/reviews/${id}/status`, { status });
    return res.data || res;
  },

  getDisputes: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/disputes', { params });
      const data = res.data || res;
      const list = data.disputes || data.data || (Array.isArray(data) ? data : []);
      return list.map((d) => ({
        id: d.id,
        disputeNumber: d.disputeNumber || d.dispute_number || `DSP-${String(d.id).slice(-4)}`,
        bookingNumber: d.bookingNumber || d.booking_number || (d.bookingId ? `GG-${String(d.bookingId).slice(-4)}` : '—'),
        raisedBy: d.raisedBy || d.raised_by || 'Platform User',
        disputeType: d.disputeType || d.dispute_type || 'Booking Dispute',
        description: d.description || '',
        evidenceCount: d.evidenceCount || d.evidence_count || (d.evidenceFiles ? d.evidenceFiles.length : 0),
        evidenceFiles: d.evidenceFiles || d.evidence_files || [],
        status: (d.status || 'under_review').toLowerCase(),
        createdAt: d.createdAt || d.created_at || new Date().toISOString(),
      }));
    } catch (err) {
      console.error('Error fetching disputes from backend:', err);
      return [];
    }
  },

  resolveDispute: async (id, resolution) => {
    const res = await apiClient.post(`/admin/disputes/${id}/resolve`, resolution);
    return res.data || res;
  },

  getTickets: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/support', { params });
      const data = res.data || res;
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.tickets)
        ? data.tickets
        : Array.isArray(data.data)
        ? data.data
        : [];
      return list.map((t) => ({
        id: t.id,
        ticketNumber: t.ticketNumber || t.ticket_number || `TCK-${String(t.id).slice(-4)}`,
        category: t.category || 'General',
        subject: t.subject || 'Support Request',
        description: t.description || '',
        senderType: t.senderType || t.raisedBy || (t.partnerId ? 'PARTNER' : t.customerId ? 'CUSTOMER' : 'UNKNOWN'),
        raisedBy: t.raisedBy || t.senderType || (t.partnerId ? 'PARTNER' : t.customerId ? 'CUSTOMER' : 'UNKNOWN'),
        submitterName: t.submitterName || t.customer?.name || t.partner?.businessName || t.partner?.ownerName || t.userName || t.user || null,
        user: t.submitterName || t.customer?.name || t.partner?.businessName || t.partner?.ownerName || t.userName || t.user || 'Unknown',
        userType: t.senderType || t.raisedBy || (t.partnerId ? 'PARTNER' : t.customerId ? 'CUSTOMER' : 'UNKNOWN'),
        priority: (t.priority || 'medium').toLowerCase(),
        status: (t.status || 'open').toLowerCase(),
        createdAt: t.createdAt || t.created_at || new Date().toISOString(),
        updatedAt: t.updatedAt || t.updated_at,
        customer: t.customer || null,
        partner: t.partner || null,
        booking: t.booking || null,
        assignedAdmin: t.assignedAdmin || null,
        messageCount: t.messageCount || 0,
        messages: t.messages || [],
      }));
    } catch (err) {
      console.error('Error fetching support tickets from backend:', err);
      return [];
    }
  },

  getTicketById: async (id) => {
    try {
      const res = await apiClient.get(`/admin/support/${id}`);
      const data = res.data || res;
      const t = data.ticket || data.data || data;
      return {
        id: t.id,
        ticketNumber: t.ticketNumber || t.ticket_number || `TCK-${String(t.id).slice(-4)}`,
        category: t.category || 'General',
        subject: t.subject || 'Support Request',
        description: t.description || '',
        senderType: t.senderType || t.raisedBy || (t.partnerId ? 'PARTNER' : t.customerId ? 'CUSTOMER' : 'UNKNOWN'),
        raisedBy: t.raisedBy || t.senderType || (t.partnerId ? 'PARTNER' : t.customerId ? 'CUSTOMER' : 'UNKNOWN'),
        submitterName: t.submitterName || t.customer?.name || t.partner?.businessName || t.partner?.ownerName || null,
        user: t.submitterName || t.customer?.name || t.partner?.businessName || t.partner?.ownerName || 'Unknown',
        userType: t.senderType || t.raisedBy || (t.partnerId ? 'PARTNER' : t.customerId ? 'CUSTOMER' : 'UNKNOWN'),
        priority: (t.priority || 'medium').toLowerCase(),
        status: (t.status || 'open').toLowerCase(),
        createdAt: t.createdAt || t.created_at || new Date().toISOString(),
        updatedAt: t.updatedAt || t.updated_at,
        customer: t.customer || null,
        partner: t.partner || null,
        booking: t.booking || null,
        assignedAdmin: t.assignedAdmin || null,
        resolvedByAdmin: t.resolvedByAdmin || null,
        resolutionNotes: t.resolutionNotes || t.resolution_notes || '',
        messageCount: t.messageCount || 0,
      };
    } catch (err) {
      console.error('Error fetching ticket details:', err);
      return null;
    }
  },

  getTicketMessages: async (id) => {
    try {
      const res = await apiClient.get(`/admin/support/${id}/messages`);
      const data = res.data || res;
      const rawList = data.messages || (Array.isArray(data) ? data : (data.data?.messages || data.data || []));
      return (Array.isArray(rawList) ? rawList : []).map((m) => ({
        id: m.id,
        ticketId: m.ticketId || m.ticket_id,
        senderType: m.senderType || m.sender_type || 'UNKNOWN',
        senderId: m.senderId || m.sender_id,
        sender: m.sender?.name || m.senderName || m.sender_name || (
          m.sender_type === 'PARTNER' ? 'Partner' :
          m.sender_type === 'CUSTOMER' ? 'Customer' :
          m.sender_type === 'ADMIN' || m.sender_type === 'SUPPORT' ? 'Support Admin' : 'User'
        ),
        senderRole: m.sender?.role || m.senderRole || m.sender_role,
        senderEmail: m.sender?.email || m.senderEmail || m.sender_email,
        text: m.message || m.text || '',
        message: m.message || m.text || '',
        attachments: Array.isArray(m.attachments) ? m.attachments : [],
        createdAt: m.createdAt || m.created_at || new Date().toISOString(),
        at: m.createdAt || m.created_at || new Date().toISOString(),
      }));
    } catch (err) {
      console.error('Error fetching ticket messages:', err);
      return [];
    }
  },

  replyTicket: async (id, text, attachments = []) => {
    const res = await apiClient.post(`/admin/support/${id}/reply`, {
      message: text,
      text,
      attachments,
    });
    return res.data?.data || res.data || res;
  },

  updateTicketStatus: async (id, status, reason = null) => {
    const res = await apiClient.patch(`/admin/support/${id}/status`, {
      status,
      reason,
    });
    return res.data?.data || res.data || res;
  },

  updateTicketPriority: async (id, priority, reason = null) => {
    const res = await apiClient.patch(`/admin/support/${id}/priority`, {
      priority,
      reason,
    });
    return res.data?.data || res.data || res;
  },

  resolveTicket: async (id, resolutionNotes = '', reason = null) => {
    const res = await apiClient.post(`/admin/support/${id}/resolve`, {
      resolutionNotes,
      reason,
    });
    return res.data?.data || res.data || res;
  },

  closeTicket: async (id, reason = null) => {
    const res = await apiClient.post(`/admin/support/${id}/close`, {
      reason,
    });
    return res.data?.data || res.data || res;
  },

  reopenTicket: async (id, reason = null) => {
    const res = await apiClient.post(`/admin/support/${id}/reopen`, {
      reason,
    });
    return res.data?.data || res.data || res;
  },
};
