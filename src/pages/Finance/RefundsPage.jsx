import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatDate, formatCurrency } from '../../utils/formatters';
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  AlertCircle,
  CreditCard,
  Building,
  FileText,
  Copy,
  Check,
} from 'lucide-react';
import { financeService } from '../../services/finance.service';

export function RefundsPage() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [copiedUtr, setCopiedUtr] = useState('');

  // Dialog State
  const [dialogState, setDialogState] = useState({
    isOpen: false,
    type: null, // 'approve' | 'reject' | 'view'
    refund: null,
  });

  // Approve Form State
  const [approveForm, setApproveForm] = useState({
    approvedAmount: '',
    refundMethod: 'GATEWAY', // 'GATEWAY' | 'MANUAL'
    utr: '',
    notes: '',
  });

  // Reject Form State
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchRefunds = () => {
    setLoading(true);
    financeService
      .getRefunds()
      .then((data) => {
        setRefunds(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error('Failed to load refunds:', err);
        setRefunds([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRefunds();
  }, []);

  // Filter tabs
  const filterTabs = [
    { label: 'All', value: 'ALL' },
    { label: 'Requested', value: 'REQUESTED' },
    { label: 'Under Review', value: 'UNDER_REVIEW' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Rejected', value: 'REJECTED' },
  ];

  const counts = useMemo(() => {
    const map = { ALL: refunds.length, REQUESTED: 0, UNDER_REVIEW: 0, COMPLETED: 0, REJECTED: 0 };
    refunds.forEach((r) => {
      const s = String(r.status || '').toUpperCase();
      if (s === 'REQUESTED') map.REQUESTED += 1;
      else if (s === 'UNDER_REVIEW') map.UNDER_REVIEW += 1;
      else if (s === 'COMPLETED' || s === 'PAID') map.COMPLETED += 1;
      else if (s === 'REJECTED') map.REJECTED += 1;
    });
    return map;
  }, [refunds]);

  const filteredRefunds = useMemo(() => {
    if (statusFilter === 'ALL') return refunds;
    return refunds.filter((r) => {
      const s = String(r.status || '').toUpperCase();
      if (statusFilter === 'COMPLETED') return s === 'COMPLETED' || s === 'PAID';
      return s === statusFilter;
    });
  }, [refunds, statusFilter]);

  // Open Approve Modal
  const handleOpenApprove = (refund) => {
    setErrorMessage('');
    const defaultAmount =
      refund.approvedAmount !== null && refund.approvedAmount !== undefined && Number(refund.approvedAmount) > 0
        ? Number(refund.approvedAmount)
        : Number(refund.requestedAmount || 0);

    setApproveForm({
      approvedAmount: defaultAmount > 0 ? String(defaultAmount) : '',
      refundMethod: 'GATEWAY',
      utr: '',
      notes: '',
    });
    setDialogState({
      isOpen: true,
      type: 'approve',
      refund,
    });
  };

  // Open Reject Modal
  const handleOpenReject = (refund) => {
    setErrorMessage('');
    setRejectionReason('');
    setDialogState({
      isOpen: true,
      type: 'reject',
      refund,
    });
  };

  // Open View Details Modal
  const handleOpenView = (refund) => {
    setDialogState({
      isOpen: true,
      type: 'view',
      refund,
    });
  };

  // Submit Approval
  const handleSubmitApprove = async (e) => {
    e?.preventDefault();
    const { refund } = dialogState;
    if (!refund) return;

    setErrorMessage('');
    const numAmount = parseFloat(approveForm.approvedAmount);

    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMessage('Approved amount must be greater than zero. No payable refund for this request.');
      return;
    }

    if (numAmount > refund.requestedAmount) {
      setErrorMessage(`Approved amount cannot exceed the requested refundable amount of ${formatCurrency(refund.requestedAmount)}.`);
      return;
    }

    if (approveForm.refundMethod === 'MANUAL') {
      const trimmedUtr = (approveForm.utr || '').trim();
      if (!trimmedUtr || trimmedUtr.length < 3) {
        setErrorMessage('UTR / Transaction reference is mandatory for manual bank transfer and must be at least 3 characters.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        approvedAmount: numAmount,
        refundMethod: approveForm.refundMethod,
        utr: approveForm.refundMethod === 'MANUAL' ? approveForm.utr.trim() : undefined,
        notes: approveForm.notes.trim() || undefined,
      };

      const result = await financeService.approveRefund(refund.id, payload);
      const updatedData = result?.data || result;

      // Update local state
      setRefunds((prev) =>
        prev.map((r) => {
          if (r.id === refund.id) {
            return {
              ...r,
              status: 'completed',
              approvedAmount: numAmount,
              refundedAmount: numAmount,
              refundMethod: approveForm.refundMethod,
              paymentMethod: approveForm.refundMethod,
              utr: approveForm.refundMethod === 'MANUAL' ? approveForm.utr.trim() : r.utr,
              providerRefundId: updatedData.provider_refund_id || (approveForm.refundMethod === 'MANUAL' ? approveForm.utr.trim() : r.providerRefundId),
              notes: approveForm.notes.trim() || r.notes,
            };
          }
          return r;
        })
      );

      setDialogState({ isOpen: false, type: null, refund: null });
    } catch (err) {
      console.error('Approve refund failed:', err);
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Failed to authorize refund';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Rejection
  const handleSubmitReject = async (e) => {
    e?.preventDefault();
    const { refund } = dialogState;
    if (!refund) return;

    setErrorMessage('');
    const trimmedReason = rejectionReason.trim();
    if (!trimmedReason || trimmedReason.length < 3) {
      setErrorMessage('Rejection reason is mandatory and must be at least 3 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await financeService.rejectRefund(refund.id, { reason: trimmedReason });

      // Update local state
      setRefunds((prev) =>
        prev.map((r) => {
          if (r.id === refund.id) {
            return {
              ...r,
              status: 'rejected',
              rejectionReason: trimmedReason,
              refundedAmount: 0,
            };
          }
          return r;
        })
      );

      setDialogState({ isOpen: false, type: null, refund: null });
    } catch (err) {
      console.error('Reject refund failed:', err);
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Failed to reject refund claim';
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyUtr = (text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedUtr(text);
    setTimeout(() => setCopiedUtr(''), 2000);
  };

  // Table Columns
  const columns = [
    {
      header: 'Refund Reference',
      accessor: 'refundNumber',
      cell: ({ row }) => (
        <div>
          <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{row.refundNumber}</span>
          <p className="text-[11px] font-mono text-gray-400">Booking: {row.bookingNumber}</p>
        </div>
      ),
    },
    {
      header: 'Customer',
      accessor: 'customerName',
      cell: ({ row }) => (
        <div>
          <span className="font-medium text-xs text-gray-900 dark:text-gray-100">{row.customerName}</span>
          {row.upiId && <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">UPI: {row.upiId}</p>}
        </div>
      ),
    },
    {
      header: 'Amounts & Policy',
      accessor: 'requestedAmount',
      align: 'right',
      cell: ({ row }) => (
        <div className="text-xs text-right">
          <p className={`font-bold ${row.requestedAmount > 0 ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400'}`}>
            {formatCurrency(row.requestedAmount)}
          </p>
          {row.originalPaidAmount !== null && (
            <p className="text-[11px] text-gray-500">
              Paid: {formatCurrency(row.originalPaidAmount)} ({row.refundPercentage}%)
            </p>
          )}
          {row.requestedAmount === 0 && (
            <span className="inline-block mt-0.5 text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-500">
              0% Non-refundable
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Settlement / Reference',
      key: 'settlement',
      cell: ({ row }) => {
        const isCompleted = row.status === 'completed' || row.status === 'paid';
        const isRejected = row.status === 'rejected';

        if (isCompleted) {
          const isManual = row.refundMethod === 'MANUAL' || row.paymentMethod === 'MANUAL' || Boolean(row.utr);
          return (
            <div className="text-xs">
              <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                {isManual ? <Building className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
                <span>{isManual ? 'Manual Bank / UPI' : 'Payment Gateway'}</span>
              </div>
              {row.utr ? (
                <div className="flex items-center gap-1 font-mono text-[11px] text-gray-700 dark:text-gray-300 mt-0.5">
                  <span>UTR: {row.utr}</span>
                  <button
                    onClick={() => handleCopyUtr(row.utr)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    title="Copy UTR"
                  >
                    {copiedUtr === row.utr ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              ) : row.providerRefundId ? (
                <p className="font-mono text-[11px] text-gray-500 truncate max-w-[160px]" title={row.providerRefundId}>
                  Ref: {row.providerRefundId}
                </p>
              ) : null}
            </div>
          );
        }

        if (isRejected) {
          return (
            <p className="text-xs text-rose-600 dark:text-rose-400 max-w-[200px] truncate" title={row.rejectionReason}>
              Declined: {row.rejectionReason || 'Policy terms not met'}
            </p>
          );
        }

        return <span className="text-xs text-gray-400">—</span>;
      },
    },
    {
      header: 'Requested At',
      accessor: 'requestedAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy, hh:mm a'),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => {
        const isActionable = row.status === 'under_review' || row.status === 'requested';
        const isZeroRefund = Number(row.requestedAmount || 0) <= 0;

        return (
          <div className="flex items-center justify-end gap-1.5">
            {isActionable && (
              <>
                {!isZeroRefund ? (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={CheckCircle2}
                    className="text-xs text-emerald-600 hover:text-emerald-700 border-emerald-500/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                    onClick={() => handleOpenApprove(row)}
                  >
                    Authorize
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={XCircle}
                    className="text-xs text-amber-600 hover:text-amber-700 border-amber-500/30 hover:bg-amber-50 dark:hover:bg-amber-950/20"
                    onClick={() => handleOpenReject(row)}
                  >
                    Decline / Close
                  </Button>
                )}

                {!isZeroRefund && (
                  <Button
                    size="sm"
                    variant="outline"
                    icon={XCircle}
                    className="text-xs text-rose-600 hover:text-rose-700 border-rose-500/30 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                    onClick={() => handleOpenReject(row)}
                  >
                    Reject
                  </Button>
                )}
              </>
            )}

            <Button
              size="sm"
              variant="ghost"
              icon={Eye}
              className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              onClick={() => handleOpenView(row)}
              title="View refund details"
            >
              Details
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Refund Processing"
        description="Review customer refund claims and cancellation refunds. Support automated payment gateway reversal and manual bank transfer (UTR)."
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1">
        {filterTabs.map((tab) => {
          const isActive = statusFilter === tab.value;
          const count = counts[tab.value] || 0;
          return (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                isActive
                  ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                  : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-400 border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-elevated'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-dark-elevated text-gray-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <DataTable
        columns={columns}
        data={filteredRefunds}
        total={filteredRefunds.length}
        page={1}
        limit={15}
        loading={loading}
        searchPlaceholder="Search by refund reference, booking, customer or UTR..."
      />

      {/* ── APPROVE MODAL ──────────────────────────────────────────────────────── */}
      <Modal
        isOpen={dialogState.isOpen && dialogState.type === 'approve'}
        onClose={() => !submitting && setDialogState({ isOpen: false, type: null, refund: null })}
        title="Authorize Customer Refund"
        maxWidth="max-w-lg"
      >
        {dialogState.refund && (
          <form onSubmit={handleSubmitApprove} className="space-y-4">
            {/* Refund Overview Card */}
            <div className="bg-gray-50 dark:bg-dark-elevated p-4 rounded-xl border border-gray-200 dark:border-dark-border text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Booking Number</span>
                <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{dialogState.refund.bookingNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Customer</span>
                <span className="font-medium text-gray-900 dark:text-gray-100">{dialogState.refund.customerName}</span>
              </div>
              {dialogState.refund.upiId && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Customer UPI</span>
                  <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">{dialogState.refund.upiId}</span>
                </div>
              )}
              {dialogState.refund.originalPaidAmount !== null && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Original Payment</span>
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {formatCurrency(dialogState.refund.originalPaidAmount)} ({dialogState.refund.refundPercentage}%)
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-200 dark:border-dark-border pt-2 font-medium">
                <span className="text-gray-700 dark:text-gray-300">Refundable Entitlement</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(dialogState.refund.requestedAmount)}
                </span>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="flex items-start gap-2 p-3 text-xs rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Genuine Zero Refund Edge Case */}
            {dialogState.refund.requestedAmount <= 0 ? (
              <div className="space-y-3">
                <div className="p-3 text-xs bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-600 dark:text-amber-400">
                  <p className="font-bold">No Payable Refund</p>
                  <p className="mt-1">
                    The calculated refundable amount for this cancellation is ₹0.00. Payment gateway payouts cannot be executed for ₹0.00.
                  </p>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setDialogState({ isOpen: false, type: null, refund: null })}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-amber-600 border-amber-500/30"
                    onClick={() => handleOpenReject(dialogState.refund)}
                  >
                    Decline / Close Claim
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Approved Amount Input */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Approved Refund Amount (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={dialogState.refund.requestedAmount}
                    value={approveForm.approvedAmount}
                    onChange={(e) => setApproveForm({ ...approveForm, approvedAmount: e.target.value })}
                    required
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Enter amount to refund"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">
                    Maximum refundable: {formatCurrency(dialogState.refund.requestedAmount)}
                  </p>
                </div>

                {/* Refund Method Radio Buttons */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Refund Payout Method <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setApproveForm({ ...approveForm, refundMethod: 'GATEWAY' })}
                      className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all ${
                        approveForm.refundMethod === 'GATEWAY'
                          ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium'
                          : 'border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-elevated'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 shrink-0" />
                      <div className="text-xs">
                        <p className="font-semibold">Payment Gateway</p>
                        <p className="text-[10px] opacity-75">Automated reversal</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setApproveForm({ ...approveForm, refundMethod: 'MANUAL' })}
                      className={`flex items-center gap-2 p-3 rounded-lg border text-left transition-all ${
                        approveForm.refundMethod === 'MANUAL'
                          ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:text-primary-400 font-medium'
                          : 'border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-elevated'
                      }`}
                    >
                      <Building className="w-4 h-4 shrink-0" />
                      <div className="text-xs">
                        <p className="font-semibold">Manual Transfer</p>
                        <p className="text-[10px] opacity-75">Bank / UPI Transfer</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* UTR Input (Mandatory when Manual) */}
                {approveForm.refundMethod === 'MANUAL' && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      UTR / Transaction Reference <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={approveForm.utr}
                      onChange={(e) => setApproveForm({ ...approveForm, utr: e.target.value })}
                      required
                      placeholder="e.g. NEFT123456789, UPI ref or bank transfer UTR"
                      className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 uppercase"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      Please enter the verified bank transaction reference / UTR after completing the transfer.
                    </p>
                  </div>
                )}

                {/* Optional Notes */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Admin Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={approveForm.notes}
                    onChange={(e) => setApproveForm({ ...approveForm, notes: e.target.value })}
                    placeholder="e.g. Processed via ICICI Current Account to customer UPI..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200 dark:border-dark-border">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setDialogState({ isOpen: false, type: null, refund: null })}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {submitting ? 'Processing...' : 'Authorize Refund'}
                  </Button>
                </div>
              </>
            )}
          </form>
        )}
      </Modal>

      {/* ── REJECT MODAL ──────────────────────────────────────────────────────── */}
      <Modal
        isOpen={dialogState.isOpen && dialogState.type === 'reject'}
        onClose={() => !submitting && setDialogState({ isOpen: false, type: null, refund: null })}
        title="Reject Refund Claim"
        maxWidth="max-w-md"
      >
        {dialogState.refund && (
          <form onSubmit={handleSubmitReject} className="space-y-4">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Are you sure you want to decline this refund request for booking{' '}
              <strong className="font-mono text-gray-900 dark:text-gray-100">{dialogState.refund.bookingNumber}</strong>?
              This action will mark the refund as rejected.
            </p>

            {errorMessage && (
              <div className="flex items-start gap-2 p-3 text-xs rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Rejection Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                required
                placeholder="e.g. Cancellation initiated outside refundable policy window (less than 6 hours prior to pickup)..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <p className="text-[11px] text-gray-400 mt-1">Minimum 3 characters required.</p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200 dark:border-dark-border">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDialogState({ isOpen: false, type: null, refund: null })}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="danger"
                disabled={submitting || rejectionReason.trim().length < 3}
              >
                {submitting ? 'Rejecting...' : 'Reject Claim'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* ── DETAILS MODAL ─────────────────────────────────────────────────────── */}
      <Modal
        isOpen={dialogState.isOpen && dialogState.type === 'view'}
        onClose={() => setDialogState({ isOpen: false, type: null, refund: null })}
        title="Refund Claim Details"
        maxWidth="max-w-lg"
      >
        {dialogState.refund && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
              <div>
                <p className="text-gray-400 text-[10px]">Refund Reference</p>
                <p className="font-mono font-bold text-gray-900 dark:text-gray-100 text-sm">
                  {dialogState.refund.refundNumber}
                </p>
              </div>
              <Badge status={dialogState.refund.status} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                <p className="text-gray-400 text-[10px]">Booking</p>
                <p className="font-mono font-bold text-gray-900 dark:text-gray-100">
                  {dialogState.refund.bookingNumber}
                </p>
              </div>
              <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                <p className="text-gray-400 text-[10px]">Customer</p>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {dialogState.refund.customerName}
                </p>
              </div>
              <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                <p className="text-gray-400 text-[10px]">Original Paid Amount</p>
                <p className="font-bold text-gray-900 dark:text-gray-100">
                  {dialogState.refund.originalPaidAmount !== null ? formatCurrency(dialogState.refund.originalPaidAmount) : '—'}
                </p>
              </div>
              <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                <p className="text-gray-400 text-[10px]">Policy & Tier</p>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {dialogState.refund.policyName || 'Standard'} ({dialogState.refund.refundPercentage ?? 0}%)
                </p>
              </div>
              <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                <p className="text-gray-400 text-[10px]">Requested Refundable</p>
                <p className="font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(dialogState.refund.requestedAmount)}
                </p>
              </div>
              <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                <p className="text-gray-400 text-[10px]">Settled Refund</p>
                <p className="font-bold text-gray-900 dark:text-gray-100">
                  {formatCurrency(dialogState.refund.refundedAmount || dialogState.refund.approvedAmount || 0)}
                </p>
              </div>
            </div>

            {/* Payout Reference / UTR Details */}
            {(dialogState.refund.utr || dialogState.refund.providerRefundId) && (
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold mb-1">
                  {dialogState.refund.utr ? <Building className="w-3.5 h-3.5" /> : <CreditCard className="w-3.5 h-3.5" />}
                  <span>{dialogState.refund.utr ? 'Manual Transfer Settlement' : 'Gateway Settlement'}</span>
                </div>
                {dialogState.refund.utr && (
                  <div className="flex items-center justify-between font-mono text-xs mt-1">
                    <span className="text-gray-600 dark:text-gray-400">UTR:</span>
                    <span className="font-bold text-gray-900 dark:text-gray-100">{dialogState.refund.utr}</span>
                  </div>
                )}
                {dialogState.refund.providerRefundId && (
                  <div className="flex items-center justify-between font-mono text-xs mt-1">
                    <span className="text-gray-600 dark:text-gray-400">Gateway Ref:</span>
                    <span className="text-gray-700 dark:text-gray-300">{dialogState.refund.providerRefundId}</span>
                  </div>
                )}
              </div>
            )}

            {/* Reason */}
            <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
              <p className="text-gray-400 text-[10px] mb-1">Cancellation / Refund Reason</p>
              <p className="text-gray-700 dark:text-gray-300">{dialogState.refund.reason}</p>
            </div>

            {/* Rejection Reason if Rejected */}
            {dialogState.refund.rejectionReason && (
              <div className="p-3 rounded-lg bg-rose-500/5 border border-rose-500/20">
                <p className="text-rose-600 dark:text-rose-400 text-[10px] font-bold mb-1">Rejection Reason</p>
                <p className="text-rose-700 dark:text-rose-300">{dialogState.refund.rejectionReason}</p>
              </div>
            )}

            {/* Notes if any */}
            {dialogState.refund.notes && (
              <div className="p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                <p className="text-gray-400 text-[10px] mb-1">Admin Notes</p>
                <p className="text-gray-700 dark:text-gray-300">{dialogState.refund.notes}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button
                variant="ghost"
                onClick={() => setDialogState({ isOpen: false, type: null, refund: null })}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
