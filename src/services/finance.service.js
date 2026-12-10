import { apiClient } from '../app/config/api';

export const financeService = {
  getPayments: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/payments', { params });
      const data = res.data || res;
      const list = data.payments || data.data || (Array.isArray(data) ? data : []);
      return list.map((p) => ({
        id: p.id,
        orderReference: p.orderReference || p.order_reference || null,
        paymentNumber: p.orderReference || p.order_reference || p.paymentNumber || p.payment_number || `PAY-${String(p.id).slice(-6)}`,
        bookingReference: p.bookingReference || p.booking_reference || null,
        bookingNumber: p.bookingReference || p.booking_reference || p.bookingNumber || p.booking_number || (p.bookingId ? `GG-${String(p.bookingId).slice(-4)}` : '—'),
        customerReference: p.customerReference || p.customer_reference || null,
        customerName: p.customerName || p.customer_name || (p.customer && p.customer.name) || 'Customer',
        amount: p.amount ?? p.total_amount ?? 0,
        currency: p.currency || 'INR',
        paymentMethod: (p.paymentMethod || p.payment_method || 'UPI').toLowerCase(),
        gateway: p.gateway || 'cashfree',
        gatewayOrderId: p.gatewayOrderId || p.gateway_order_id || '—',
        gatewayPaymentId: p.gatewayPaymentId || p.gateway_payment_id || '—',
        status: (p.status || 'paid').toLowerCase(),
        paidAt: p.paidAt || p.paid_at || p.transactionDate || p.createdAt || p.created_at || new Date().toISOString(),
        commission: p.commission ?? p.commission_amount ?? 0,
        partnerPayout: p.partnerPayout ?? p.partner_earnings ?? 0,
      }));
    } catch (err) {
      console.error('Error fetching payments from backend:', err);
      return [];
    }
  },

  getRefunds: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/refunds', { params });
      const data = res.data || res;
      const list = data.refunds || data.data || (Array.isArray(data) ? data : []);
      return list.map((r) => {
        const reqAmt = Number(r.requestedAmount ?? r.requested_amount ?? r.amount ?? 0);
        const rawAppr = r.approvedAmount ?? r.approved_amount;
        const appAmt = rawAppr !== null && rawAppr !== undefined && Number(rawAppr) > 0
          ? Number(rawAppr)
          : reqAmt;

        return {
          id: r.id,
          refundReference: r.refundReference || r.refund_reference || null,
          refundNumber: r.refundReference || r.refund_reference || r.refundNumber || r.refund_number || `REF-${String(r.id).slice(-4)}`,
          bookingReference: r.bookingReference || r.booking_reference || null,
          bookingNumber: r.bookingReference || r.booking_reference || r.bookingNumber || r.booking_number || (r.bookingId ? `GG-${String(r.bookingId).slice(-4)}` : '—'),
          customerName: r.customerName || r.customer_name || (r.customer && r.customer.name) || 'Customer',
          requestedAmount: reqAmt,
          approvedAmount: appAmt,
          refundedAmount: Number(r.refundedAmount ?? r.refunded_amount ?? 0),
          reason: r.reason || 'Customer cancellation refund request',
          status: (r.status || 'pending').toLowerCase(),
          upiId: r.upiId || r.upi_id || null,
          utr: r.utr || (r.payment_method === 'MANUAL' ? r.provider_refund_id : null),
          refundMethod: (r.refundMethod || r.payment_method || (r.provider === 'CASHFREE' ? 'GATEWAY' : 'MANUAL')),
          paymentMethod: (r.paymentMethod || r.payment_method || (r.provider === 'CASHFREE' ? 'GATEWAY' : 'MANUAL')),
          providerRefundId: r.providerRefundId || r.provider_refund_id || null,
          rejectionReason: r.rejectionReason || r.rejection_reason || null,
          originalPaidAmount: r.originalPaidAmount ?? r.original_paid_amount ?? null,
          refundPercentage: r.refundPercentage ?? r.refund_percentage ?? null,
          policyName: r.policyName || r.policy_name || null,
          notes: r.notes || null,
          requestedAt: r.requestedAt || r.requested_at || r.createdAt || r.created_at || new Date().toISOString(),
        };
      });
    } catch (err) {
      console.error('Error fetching refunds from backend:', err);
      return [];
    }
  },

  approveRefund: async (id, { approvedAmount, refundMethod = 'GATEWAY', utr, notes, reason }) => {
    const res = await apiClient.post(`/admin/refunds/${id}/approve`, {
      approvedAmount,
      refundMethod,
      utr,
      notes,
      reason,
    });
    return res.data || res;
  },

  rejectRefund: async (id, { reason }) => {
    const res = await apiClient.post(`/admin/refunds/${id}/reject`, {
      reason,
    });
    return res.data || res;
  },

  processRefund: async (id, { decision, approvedAmount, refundMethod, utr, notes, reason }) => {
    const res = await apiClient.post(`/admin/refunds/${id}/process`, {
      decision,
      approvedAmount,
      refundMethod,
      utr,
      notes,
      reason,
    });
    return res.data || res;
  },

  getCommissions: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/commission-rules', { params });
      const data = res.data || res;
      const list = data.rules || data.commissions || data.data || (Array.isArray(data) ? data : []);
      return list.map((r) => ({
        id: r.id,
        name: r.name,
        ruleScope: r.rule_scope || r.ruleScope || 'default',
        commissionType: r.commission_type || r.commissionType || 'percentage',
        commissionValue: Number(r.commission_value ?? r.commissionValue ?? 0),
        priority: Number(r.priority ?? 0),
        target: r.target || r.target_name || (r.rule_scope === 'default' ? 'Global Platform Default' : '—'),
        targetId: r.target_id || r.category_id || r.partner_id || r.vehicle_id || null,
        targetName: r.target_name || r.category_name || r.partner_name || r.vehicle_registration || null,
        active: Boolean(r.is_active ?? r.active ?? true),
        effectiveFrom: r.effective_from || r.effectiveFrom || r.created_at,
        effectiveUntil: r.effective_until || r.effectiveUntil || null,
        createdAt: r.created_at || r.createdAt || new Date().toISOString(),
      }));
    } catch (err) {
      console.error('Error fetching commissions from backend:', err);
      return [];
    }
  },

  getCommissionRules: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/commission-rules', { params });
      const data = res.data || res;
      const list = data.rules || data.data || (Array.isArray(data) ? data : []);
      return list.map((r) => ({
        id: r.id,
        name: r.name,
        ruleScope: r.rule_scope || r.ruleScope || 'default',
        commissionType: r.commission_type || r.commissionType || 'percentage',
        commissionValue: Number(r.commission_value ?? r.commissionValue ?? 0),
        priority: Number(r.priority ?? 0),
        target: r.target || r.target_name || (r.rule_scope === 'default' ? 'Global Platform Default' : '—'),
        targetId: r.target_id || r.category_id || r.partner_id || r.vehicle_id || null,
        targetName: r.target_name || r.category_name || r.partner_name || r.vehicle_registration || null,
        active: Boolean(r.is_active ?? r.active ?? true),
        effectiveFrom: r.effective_from || r.effectiveFrom || r.created_at,
        effectiveUntil: r.effective_until || r.effectiveUntil || null,
        createdAt: r.created_at || r.createdAt || new Date().toISOString(),
      }));
    } catch (err) {
      console.error('Error fetching commission rules:', err);
      return [];
    }
  },

  getCommissionTargets: async () => {
    try {
      const res = await apiClient.get('/admin/commission-rules/targets');
      const data = res.data || res;
      return data.data || data || { categories: [], partners: [], vehicles: [] };
    } catch (err) {
      console.error('Error fetching commission targets:', err);
      return { categories: [], partners: [], vehicles: [] };
    }
  },

  createCommissionRule: async (ruleData) => {
    const payload = {
      name: ruleData.name,
      ruleScope: ruleData.ruleScope || 'default',
      commissionType: ruleData.commissionType || 'percentage',
      commissionValue: Number(ruleData.commissionValue),
      priority: Number(ruleData.priority || 0),
      targetId: ruleData.targetId || null,
      categoryId: ruleData.categoryId || null,
      partnerId: ruleData.partnerId || null,
      vehicleId: ruleData.vehicleId || null,
      effectiveFrom: ruleData.effectiveFrom || null,
      effectiveUntil: ruleData.effectiveUntil || null,
      isActive: ruleData.active !== undefined ? ruleData.active : true,
    };
    const res = await apiClient.post('/admin/commission-rules', payload);
    return res.data || res;
  },

  updateCommissionRule: async (id, updateData) => {
    const payload = {};
    if (updateData.name !== undefined) payload.name = updateData.name;
    if (updateData.ruleScope !== undefined) payload.ruleScope = updateData.ruleScope;
    if (updateData.commissionType !== undefined) payload.commissionType = updateData.commissionType;
    if (updateData.commissionValue !== undefined) payload.commissionValue = Number(updateData.commissionValue);
    if (updateData.priority !== undefined) payload.priority = Number(updateData.priority);
    if (updateData.targetId !== undefined) payload.targetId = updateData.targetId;
    if (updateData.effectiveFrom !== undefined) payload.effectiveFrom = updateData.effectiveFrom;
    if (updateData.effectiveUntil !== undefined) payload.effectiveUntil = updateData.effectiveUntil;
    if (updateData.active !== undefined) payload.isActive = updateData.active;
    if (updateData.isActive !== undefined) payload.isActive = updateData.isActive;

    const res = await apiClient.patch(`/admin/commission-rules/${id}`, payload);
    return res.data || res;
  },

  deleteCommissionRule: async (id) => {
    const res = await apiClient.delete(`/admin/commission-rules/${id}`);
    return res.data || res;
  },

  getPayouts: async (params = {}) => {
    try {
      const res = await apiClient.get('/admin/payouts', { params });
      const raw = res?.data !== undefined ? res.data : res;
      const list =
        raw?.items ||
        raw?.payouts ||
        raw?.data?.items ||
        raw?.data?.payouts ||
        (Array.isArray(raw?.data) ? raw.data : null) ||
        (Array.isArray(raw) ? raw : null) ||
        (Array.isArray(res?.items) ? res.items : null) ||
        (Array.isArray(res) ? res : []);
      const arr = Array.isArray(list) ? list : [];
      return arr.map((p) => {
        const partnerName =
          p.partnerName ||
          p.partner?.businessName ||
          p.partner?.ownerName ||
          p.partner_business_name ||
          'Partner';
        const partnerCode =
          p.partnerCode ||
          p.partner?.partnerCode ||
          p.partner_code ||
          '';
        const availableBalance = Number(
          p.availableBalance ??
          p.wallet?.availableBalance ??
          p.wallet_available_balance ??
          0
        );
        const payoutNumber =
          p.payoutNumber ||
          p.payout_number ||
          (p.id ? `PO-${String(p.id).slice(0, 8)}` : '—');
        const status = String(p.status || 'PENDING').toUpperCase();

        return {
          ...p,
          id: p.id,
          payoutNumber,
          partnerId: p.partnerId || p.partner_id,
          partnerName,
          shopName: p.shopName || p.partner?.shopName || '',
          partnerCode,
          partner: p.partner || {
            businessName: partnerName,
            partnerCode,
          },
          wallet: p.wallet || {
            availableBalance,
          },
          availableBalance,
          amount: Number(p.amount ?? 0),
          status,
          rawStatus: p.rawStatus || p.status,
          bankAccount: p.bankAccount || p.bank_account || {},
          paymentReference: p.paymentReference || p.providerTransferId || p.payment_reference || null,
          requestedAt: p.requestedAt || p.requested_at || p.createdAt || p.created_at,
          createdAt: p.createdAt || p.created_at,
          processedAt: p.processedAt || p.processed_at || null,
        };
      });
    } catch (err) {
      console.error('Error fetching payouts from backend:', err);
      return [];
    }
  },

  getPayoutById: async (id) => {
    try {
      const res = await apiClient.get(`/admin/payouts/${id}`);
      const raw = res?.data !== undefined ? res.data : res;
      const p = raw?.payout || (raw?.data && !Array.isArray(raw.data) ? raw.data : raw);
      if (!p || typeof p !== 'object') return null;

      const partnerName =
        p.partnerName ||
        p.partner?.businessName ||
        p.partner?.ownerName ||
        p.partner_business_name ||
        'Partner';
      const partnerCode =
        p.partnerCode ||
        p.partner?.partnerCode ||
        p.partner_code ||
        '';
      const availableBalance = Number(
        p.availableBalance ??
        p.wallet?.availableBalance ??
        p.wallet_available_balance ??
        0
      );
      const payoutNumber =
        p.payoutNumber ||
        p.payout_number ||
        (p.id ? `PO-${String(p.id).slice(0, 8)}` : '—');
      const status = String(p.status || 'PENDING').toUpperCase();

      return {
        ...p,
        id: p.id,
        payoutNumber,
        partnerId: p.partnerId || p.partner_id,
        partnerName,
        shopName: p.shopName || p.partner?.shopName || '',
        partnerCode,
        partner: p.partner || {
          businessName: partnerName,
          partnerCode,
        },
        wallet: p.wallet || {
          availableBalance,
        },
        availableBalance,
        amount: Number(p.amount ?? 0),
        status,
        rawStatus: p.rawStatus || p.status,
        bankAccount: p.bankAccount || p.bank_account || {},
        requestedAt: p.requestedAt || p.requested_at || p.createdAt || p.created_at,
      };
    } catch (err) {
      console.error('Error fetching payout detail:', err);
      throw err;
    }
  },

  markPayoutPaid: async (id, { paymentMethod, paymentReference, utr, notes }) => {
    const res = await apiClient.post(`/admin/payouts/${id}/mark-paid`, {
      paymentMethod,
      paymentReference: paymentReference || utr,
      utr: paymentReference || utr,
      notes,
    });
    return res.data || res;
  },

  rejectPayout: async (id, { reason }) => {
    const res = await apiClient.post(`/admin/payouts/${id}/reject`, { reason });
    return res.data || res;
  },
};
