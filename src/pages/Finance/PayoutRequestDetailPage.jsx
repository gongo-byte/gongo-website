import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Input } from '../../components/common/Input';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { financeService } from '../../services/finance.service';
import { ROUTES } from '../../constants/routes';
import {
  ArrowLeft,
  Banknote,
  Building,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  History,
  Wallet,
  ShieldCheck,
  Send,
  FileText,
  User,
  RefreshCw,
} from 'lucide-react';

export function PayoutRequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [payout, setPayout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Process / Mark as Paid Modal State
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentReference, setPaymentReference] = useState('');
  const [notes, setNotes] = useState('');
  const [showConfirmPaidModal, setShowConfirmPaidModal] = useState(false);
  const [processingPaid, setProcessingPaid] = useState(false);
  const [paidError, setPaidError] = useState('');

  // Reject Modal State
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [rejectError, setRejectError] = useState('');

  const fetchDetail = async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setErrorMessage('');
      const data = await financeService.getPayoutById(id);
      setPayout(data);
    } catch (err) {
      console.error('Error fetching payout details:', err);
      setErrorMessage(err.message || 'Failed to fetch payout request details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchDetail();
    }
  }, [id]);

  const handleMarkAsPaidSubmit = async () => {
    if (!paymentReference.trim()) {
      setPaidError('Payment Reference / UTR is required');
      return;
    }

    try {
      setProcessingPaid(true);
      setPaidError('');
      await financeService.markPayoutPaid(id, {
        paymentMethod,
        paymentReference: paymentReference.trim(),
        utr: paymentReference.trim(),
        notes: notes.trim() || undefined,
      });

      setShowConfirmPaidModal(false);
      setShowProcessModal(false);
      setPaymentReference('');
      setNotes('');
      // Live reload directly from DB
      await fetchDetail(true);
    } catch (err) {
      console.error('Mark paid failed:', err);
      setPaidError(err.message || 'Failed to process payout payment');
      setShowConfirmPaidModal(false);
    } finally {
      setProcessingPaid(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectionReason.trim() || rejectionReason.trim().length < 3) {
      setRejectError('Rejection reason must be at least 3 characters');
      return;
    }

    try {
      setRejecting(true);
      setRejectError('');
      await financeService.rejectPayout(id, {
        reason: rejectionReason.trim(),
      });

      setShowRejectModal(false);
      setRejectionReason('');
      // Live reload directly from DB
      await fetchDetail(true);
    } catch (err) {
      console.error('Rejection failed:', err);
      setRejectError(err.message || 'Failed to reject payout request');
    } finally {
      setRejecting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        <p className="text-xs text-gray-500">Loading payout details...</p>
      </div>
    );
  }

  if (errorMessage || !payout) {
    return (
      <div className="p-8 text-center bg-white dark:bg-dark-card rounded-xl border border-red-200 dark:border-red-900/50">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Failed to Load Payout</h2>
        <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errorMessage || 'Record not found'}</p>
        <Button className="mt-4" onClick={() => navigate(ROUTES.PAYOUT_REQUESTS)}>
          Back to Payout Requests
        </Button>
      </div>
    );
  }

  const normalizedStatus = String(payout.status || 'PENDING').toUpperCase();
  const isPending = ['PENDING', 'REQUESTED'].includes(normalizedStatus);
  const isPaid = ['PAID', 'COMPLETED'].includes(normalizedStatus);
  const isRejected = ['REJECTED', 'FAILED', 'CANCELLED'].includes(normalizedStatus);

  const wallet = payout.wallet || {};
  const currentAvailableBalance = Number(wallet.availableBalance ?? payout.availableBalance ?? 0);
  const requestedAmount = Number(payout.amount || 0);
  const hasSufficientBalance = currentAvailableBalance >= requestedAmount;

  const bankAccount = payout.bankAccount || {};

  return (
    <div className="space-y-6">
      {/* Top Navigation & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(ROUTES.PAYOUT_REQUESTS)}
            className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 font-mono">
                PO-{String(payout.id).slice(0, 8)}
              </h1>
              <Badge
                variant={
                  isPending ? 'warning' : isPaid ? 'success' : isRejected ? 'danger' : 'default'
                }
              >
                {normalizedStatus}
              </Badge>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Requested {formatDate(payout.requestedAt || payout.createdAt, 'dd MMM yyyy, hh:mm a')}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchDetail(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          {isPending && (
            <>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setRejectError('');
                  setShowRejectModal(true);
                }}
                className="flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setPaidError('');
                  setShowProcessModal(true);
                }}
                disabled={!hasSufficientBalance}
                className="flex items-center gap-1.5 shadow-sm"
              >
                <Banknote className="w-4 h-4" />
                Process Payout
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Balance Warning If Insufficient */}
      {isPending && !hasSufficientBalance && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl flex items-start gap-3 text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-sm">Insufficient Live Wallet Balance</p>
            <p>
              The partner currently has {formatCurrency(currentAvailableBalance)} available in their wallet, but requested {formatCurrency(requestedAmount)}.
              Payment cannot be marked as paid until the wallet has sufficient funds.
            </p>
          </div>
        </div>
      )}

      {/* Settlement Info if Paid */}
      {isPaid && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-start gap-3 text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-sm">Payout Settled Successfully</p>
            <p>
              Payment of <span className="font-bold">{formatCurrency(payout.amount)}</span> was confirmed and deducted from partner's wallet.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
              <span>Method: {payout.paymentMethod || 'MANUAL'}</span>
              <span>Reference / UTR: {payout.paymentReference || payout.utr || '—'}</span>
              <span>Settled At: {formatDate(payout.processedAt || payout.completedAt)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Info if Rejected */}
      {isRejected && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3 text-red-800 dark:text-red-200">
          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-sm">Payout Request Rejected</p>
            <p>Reason: {payout.failureReason || payout.notes || 'No reason provided'}</p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Partner wallet was not charged and remains intact.
            </p>
          </div>
        </div>
      )}

      {/* Grid: 3 columns layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Partner Information */}
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-100 dark:border-dark-border pb-3">
            <User className="w-4 h-4 text-brand-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Partner Information
            </h2>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-gray-500 block">Partner Name</span>
              <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                {payout.partnerName || 'Unknown'}
              </span>
            </div>
            {payout.shopName && (
              <div>
                <span className="text-gray-500 block">Shop Name</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">{payout.shopName}</span>
              </div>
            )}
            <div>
              <span className="text-gray-500 block">Partner ID</span>
              <span className="font-mono text-[11px] text-gray-600 dark:text-gray-400 select-all">
                {payout.partnerId}
              </span>
            </div>
            {payout.partnerCode && (
              <div>
                <span className="text-gray-500 block">Partner Code</span>
                <span className="font-mono font-bold text-brand-600 dark:text-brand-400">
                  #{payout.partnerCode}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Live Wallet Balances */}
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-100 dark:border-dark-border pb-3">
            <Wallet className="w-4 h-4 text-emerald-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Live Wallet Overview
            </h2>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-gray-500 block">Current Available Balance</span>
              <span className="font-extrabold text-base text-emerald-600 dark:text-emerald-400">
                {formatCurrency(currentAvailableBalance)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-100 dark:border-dark-border">
              <div>
                <span className="text-gray-500 text-[11px] block">Pending Balance</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {formatCurrency(wallet.pendingBalance ?? 0)}
                </span>
              </div>
              <div>
                <span className="text-gray-500 text-[11px] block">Locked / Receivable</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {formatCurrency(wallet.receivableBalance ?? 0)}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-100 dark:border-dark-border">
              <div>
                <span className="text-gray-500 text-[11px] block">Total Earned</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {formatCurrency(wallet.totalEarned ?? 0)}
                </span>
              </div>
              <div>
                <span className="text-gray-500 text-[11px] block">Total Withdrawn</span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {formatCurrency(wallet.totalWithdrawn ?? 0)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Registered Payout Account */}
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-100 dark:border-dark-border pb-3">
            <Building className="w-4 h-4 text-sky-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Registered Payout Account
            </h2>
          </div>
          <div className="space-y-2.5 text-xs">
            {payout.upiId || bankAccount.upiId ? (
              <div className="p-2.5 bg-gray-50 dark:bg-dark-elevated rounded-lg">
                <span className="text-gray-500 text-[11px] block">UPI ID</span>
                <span className="font-mono font-bold text-sm text-gray-900 dark:text-gray-100 select-all">
                  {payout.upiId || bankAccount.upiId}
                </span>
              </div>
            ) : null}

            <div>
              <span className="text-gray-500 block">Account Holder</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {payout.accountHolderName || bankAccount.accountHolderName || '—'}
              </span>
            </div>

            <div>
              <span className="text-gray-500 block">Account Number</span>
              <span className="font-mono text-gray-900 dark:text-gray-100">
                {payout.accountNumberMasked || bankAccount.accountNumberMasked || '—'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-gray-500 text-[11px] block">IFSC Code</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">
                  {payout.ifscCode || bankAccount.ifscCode || '—'}
                </span>
              </div>
              <div>
                <span className="text-gray-500 text-[11px] block">Bank Name</span>
                <span className="font-medium text-gray-900 dark:text-gray-100 truncate block">
                  {bankAccount.bankName || '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sections: Wallet Ledger & Previous Payouts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Wallet Transaction History */}
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-dark-border pb-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-brand-500" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                Recent Wallet Transactions
              </h2>
            </div>
            <span className="text-[11px] text-gray-400">Ledger audit trace</span>
          </div>

          <div className="space-y-2">
            {!payout.recentTransactions || payout.recentTransactions.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No recent wallet transactions found.</p>
            ) : (
              payout.recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-dark-elevated rounded-lg text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {tx.description || tx.transactionType}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {formatDate(tx.createdAt, 'dd MMM yyyy, hh:mm a')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`font-bold font-mono ${
                        String(tx.direction).toUpperCase() === 'DEBIT'
                          ? 'text-red-500'
                          : 'text-emerald-500'
                      }`}
                    >
                      {String(tx.direction).toUpperCase() === 'DEBIT' ? '-' : '+'}
                      {formatCurrency(tx.amount)}
                    </span>
                    <p className="text-[10px] text-gray-400 font-mono">
                      Bal: {formatCurrency(tx.balanceAfter)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Previous Payout Requests */}
        <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-dark-border pb-3">
            <div className="flex items-center gap-2">
              <Banknote className="w-4 h-4 text-brand-500" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                Previous Payout History
              </h2>
            </div>
            <span className="text-[11px] text-gray-400">Past disbursements</span>
          </div>

          <div className="space-y-2">
            {!payout.previousPayouts || payout.previousPayouts.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No previous payouts found for this partner.</p>
            ) : (
              payout.previousPayouts.map((prev) => (
                <div
                  key={prev.id}
                  className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-dark-elevated rounded-lg text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-gray-900 dark:text-gray-100">
                        PO-{String(prev.id).slice(0, 8)}
                      </span>
                      <Badge
                        size="sm"
                        variant={
                          ['PAID', 'COMPLETED'].includes(String(prev.status).toUpperCase())
                            ? 'success'
                            : ['REJECTED', 'FAILED'].includes(String(prev.status).toUpperCase())
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {String(prev.status).toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-[10px] text-gray-400">
                      {formatDate(prev.requestedAt || prev.createdAt, 'dd MMM yyyy')}
                      {prev.paymentReference && ` • Ref: ${prev.paymentReference}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(prev.amount)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal: Process Payout */}
      <Modal
        isOpen={showProcessModal}
        onClose={() => !processingPaid && setShowProcessModal(false)}
        title="Process Partner Payout"
        size="md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-gray-50 dark:bg-dark-elevated rounded-lg text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Requested Amount:</span>
              <span className="font-bold text-gray-900 dark:text-gray-100 text-sm">
                {formatCurrency(requestedAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Current Wallet Balance:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                {formatCurrency(currentAvailableBalance)}
              </span>
            </div>
            <div className="flex justify-between border-t border-gray-200 dark:border-dark-border pt-1">
              <span className="text-gray-500">Balance After Payout:</span>
              <span className="font-bold font-mono text-gray-800 dark:text-gray-200">
                {formatCurrency(currentAvailableBalance - requestedAmount)}
              </span>
            </div>
          </div>

          <p className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 p-2.5 rounded border border-amber-200 dark:border-amber-900/50">
            Please transfer the money to the partner's registered UPI/bank account outside the system. Then enter the transaction reference / UTR below to confirm.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Payment Method <span className="text-red-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full text-xs rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg p-2 text-gray-900 dark:text-gray-100"
              >
                <option value="UPI">UPI</option>
                <option value="NEFT">NEFT</option>
                <option value="IMPS">IMPS</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CASH">Cash</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Payment Reference / UTR <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="e.g. 123456789012"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Optional Notes
              </label>
              <Input
                placeholder="e.g. Disbursed via ICICI corporate banking"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {paidError && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-2 rounded">
                {paidError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-dark-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowProcessModal(false)}
              disabled={processingPaid}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!paymentReference.trim() || processingPaid}
              onClick={() => setShowConfirmPaidModal(true)}
            >
              Mark as Paid
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirmation Dialog: Final submission */}
      <ConfirmDialog
        isOpen={showConfirmPaidModal}
        onClose={() => !processingPaid && setShowConfirmPaidModal(false)}
        onConfirm={handleMarkAsPaidSubmit}
        title="Confirm Payment & Wallet Deduction"
        message={`You are confirming that ${formatCurrency(requestedAmount)} has been paid to this partner. The amount will be deducted from the partner wallet.`}
        confirmText="Confirm & Deduct Wallet"
        variant="primary"
        loading={processingPaid}
      />

      {/* Modal: Reject Payout */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => !rejecting && setShowRejectModal(false)}
        title="Reject Payout Request"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Rejecting this payout request will notify the partner. The partner's wallet balance was never deducted and will remain intact.
          </p>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Rejection Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              className="w-full text-xs rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg p-2 text-gray-900 dark:text-gray-100 min-h-[90px]"
              placeholder="e.g. Bank account details could not be verified / KYC pending"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              autoFocus
            />
          </div>

          {rejectError && (
            <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-2 rounded">
              {rejectError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100 dark:border-dark-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRejectModal(false)}
              disabled={rejecting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={!rejectionReason.trim() || rejecting}
              onClick={handleRejectSubmit}
              loading={rejecting}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default PayoutRequestDetailPage;
