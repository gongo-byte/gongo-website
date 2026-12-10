import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';
import { ShieldCheck, ShieldX, Eye, FileText, CheckCircle2, AlertCircle, Building2, X } from 'lucide-react';
import { verificationService } from '../../services/verification.service';

export function PartnerVerificationPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeKyc, setActiveKyc] = useState(null);
  const [statusFilter, setStatusFilter] = useState('unverified');
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    type: null, // 'approve' | 'reject'
    kyc: null,
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [alertBanner, setAlertBanner] = useState(null);

  const fetchPartners = (filter = statusFilter) => {
    let isMounted = true;
    setLoading(true);

    const params = filter === 'all'
      ? { unverifiedOnly: false, kycStatus: 'ALL' }
      : filter === 'unverified'
      ? { unverifiedOnly: true }
      : { unverifiedOnly: false, kycStatus: filter.toUpperCase() };

    verificationService.getPartnerVerifications(params)
      .then((data) => {
        if (!isMounted) return;
        const list = Array.isArray(data) ? data : [];
        if (filter === 'unverified') {
          setRequests(list.filter(p => p.kycStatus !== 'verified' || p.documentCounts?.pending > 0));
        } else if (filter !== 'all') {
          setRequests(list.filter(p => p.kycStatus.toLowerCase() === filter.toLowerCase()));
        } else {
          setRequests(list);
        }
      })
      .catch((err) => {
        console.error('Failed to load partner verifications:', err);
        if (isMounted) setRequests([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  };

  useEffect(() => {
    const cancel = fetchPartners(statusFilter);
    return () => {
      if (typeof cancel === 'function') cancel();
    };
  }, [statusFilter]);

  const handleOpenReview = (kyc) => {
    setActionError('');
    setActiveKyc(kyc);
  };

  const handleConfirmDecision = async (reason) => {
    const { type, kyc } = confirmDialog;
    if (!kyc) return;

    setActionLoading(true);
    setActionError('');

    try {
      const newKycStatus = type === 'approve' ? 'VERIFIED' : 'REJECTED';
      await verificationService.updatePartnerKycStatus(kyc.partnerId || kyc.id, {
        kycStatus: newKycStatus,
        reason,
      });

      setAlertBanner({
        type: 'success',
        message: `Partner "${kyc.businessName}" has been successfully ${type === 'approve' ? 'verified' : 'rejected'}.`,
      });

      setConfirmDialog({ isOpen: false, type: null, kyc: null });
      setActiveKyc(null);
      setActionError('');

      fetchPartners(statusFilter);
    } catch (err) {
      console.error(`Partner verification ${type} error:`, err);
      const errMsg = err?.response?.data?.message || err?.message || `Failed to ${type} partner. Please try again.`;
      setActionError(errMsg);
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      header: 'Partner & Business',
      accessor: 'businessName',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{row.businessName}</p>
          <p className="text-xs text-gray-500">Legal: {row.legalName}</p>
          <span className="font-mono text-[10px] text-gray-400">{row.partnerId}</span>
        </div>
      ),
    },
    {
      header: 'Tax & Identity',
      accessor: 'panNumber',
      cell: ({ row }) => (
        <div className="text-xs space-y-0.5">
          <p className="font-mono font-medium text-gray-900 dark:text-gray-100">PAN: {row.panNumber}</p>
          <p className="text-gray-500 font-mono text-[11px]">Aadhaar: {row.aadhaarReference}</p>
          <p className="text-gray-500 font-mono text-[10px]">GST: {row.gstNumber}</p>
        </div>
      ),
    },
    {
      header: 'Settlement Bank',
      accessor: 'bankAccount',
      cell: ({ row }) => {
        const bank = row.bankAccount;
        if (!bank || (!bank.bankName && !bank.accountNumber)) {
          return (
            <span className="text-xs text-gray-400 italic">Not provided</span>
          );
        }
        return (
          <div className="text-xs">
            <p className="font-medium text-gray-900 dark:text-gray-100">{bank.bankName || 'Bank Account'}</p>
            <p className="font-mono text-gray-500">{bank.accountNumber || bank.accountNumberMasked || '—'}</p>
            <p className="font-mono text-[11px] text-gray-400">IFSC: {bank.ifsc || bank.ifscCode || '—'}</p>
          </div>
        );
      },
    },
    {
      header: 'Submitted Date',
      accessor: 'submittedAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy, hh:mm a'),
    },
    {
      header: 'KYC Status',
      accessor: 'kycStatus',
      cell: ({ value }) => <Badge status={value || 'pending'} />,
    },
    {
      header: 'Account Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value || 'pending'} />,
    },
    {
      header: 'Review',
      key: 'review',
      align: 'right',
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleOpenReview(row)}
          icon={Eye}
          className="text-xs"
        >
          Review KYC
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Partner KYC Verification Queue"
        description="Review legal identities, tax filings, and bank account credentials before approving partners to list fleet inventory."
        actions={
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="unverified">Unverified Only (Pending Review)</option>
              <option value="pending">Pending Only</option>
              <option value="under_review">Under Review</option>
              <option value="rejected">Rejected</option>
              <option value="all">All Partners</option>
            </select>
          </div>
        }
      />

      {alertBanner && (
        <div
          className={`mb-4 p-4 rounded-xl flex items-center justify-between border ${
            alertBanner.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-400'
          }`}
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            {alertBanner.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span>{alertBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setAlertBanner(null)}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        data={requests}
        total={requests.length}
        page={1}
        limit={10}
        loading={loading}
        searchPlaceholder="Search by business name, PAN or partner ID..."
      />

      {/* KYC Review Details Modal */}
      {activeKyc && (
        <Modal
          isOpen={!!activeKyc}
          onClose={() => setActiveKyc(null)}
          title={`KYC Inspection: ${activeKyc.businessName}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-6">
            {/* Business & Legal Identity Section */}
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-brand-500" />
                Legal Profile Information
              </h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-gray-500">Business Name:</span>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{activeKyc.businessName}</p>
                </div>
                <div>
                  <span className="text-gray-500">Legal Representative Name:</span>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{activeKyc.legalName}</p>
                </div>
                <div>
                  <span className="text-gray-500">PAN Number:</span>
                  <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">{activeKyc.panNumber}</p>
                </div>
                <div>
                  <span className="text-gray-500">GST Registration:</span>
                  <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">{activeKyc.gstNumber}</p>
                </div>
                <div>
                  <span className="text-gray-500">Aadhaar Reference:</span>
                  <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">{activeKyc.aadhaarReference}</p>
                </div>
                <div>
                  <span className="text-gray-500">Submission Timestamp:</span>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{formatDate(activeKyc.submittedAt)}</p>
                </div>
              </div>
            </div>

            {/* Bank Account Verification */}
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                Settlement Bank Account
              </h4>
              {activeKyc.bankAccount ? (
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-gray-500">Account Holder:</span>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {activeKyc.bankAccount.accountHolder || activeKyc.bankAccount.accountHolderName || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Bank Name:</span>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {activeKyc.bankAccount.bankName || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">Account Number:</span>
                    <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">
                      {activeKyc.bankAccount.accountNumber || activeKyc.bankAccount.accountNumberMasked || '—'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500">IFSC Code:</span>
                    <p className="font-mono font-semibold text-gray-900 dark:text-gray-100">
                      {activeKyc.bankAccount.ifsc || activeKyc.bankAccount.ifscCode || '—'}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No settlement bank account linked yet.</p>
              )}
            </div>

            {/* Uploaded Documents List */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                Uploaded Verification Files (S3 Secure References)
              </h4>
              {Array.isArray(activeKyc.documents) && activeKyc.documents.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeKyc.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 text-xs">
                        <FileText className="w-4 h-4 text-brand-500" />
                        <span className="font-medium text-gray-900 dark:text-gray-100 truncate max-w-[160px]">
                          {doc.type || doc.documentType || 'Document'}
                        </span>
                      </div>
                      <span className="text-[11px] text-brand-500 font-semibold cursor-pointer hover:underline">
                        View S3 Document
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No verification documents uploaded yet.</p>
              )}
            </div>

            {/* Decision Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-dark-border">
              <Button
                variant="danger"
                icon={ShieldX}
                disabled={actionLoading}
                onClick={() => {
                  setActionError('');
                  setConfirmDialog({
                    isOpen: true,
                    type: 'reject',
                    kyc: activeKyc,
                  });
                }}
              >
                Reject KYC
              </Button>
              <Button
                variant="primary"
                icon={CheckCircle2}
                disabled={actionLoading}
                onClick={() => {
                  setActionError('');
                  setConfirmDialog({
                    isOpen: true,
                    type: 'approve',
                    kyc: activeKyc,
                  });
                }}
              >
                Approve & Verify Partner
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Mandatory Reason Dialog for Decision */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => {
          setConfirmDialog({ isOpen: false, type: null, kyc: null });
          setActionError('');
        }}
        onConfirm={handleConfirmDecision}
        title={confirmDialog.type === 'approve' ? 'Approve Partner KYC' : 'Reject Partner KYC'}
        message={
          confirmDialog.type === 'approve'
            ? `Confirming KYC verification for ${confirmDialog.kyc?.businessName}. This partner will be granted active marketplace listing status.`
            : `Please specify the legal or documentary reason for rejecting ${confirmDialog.kyc?.businessName}. This notification will be transmitted to the partner.`
        }
        requireReason={confirmDialog.type === 'reject'}
        reasonPlaceholder="e.g. GST certificate mismatch or PAN card image blurred..."
        variant={confirmDialog.type === 'approve' ? 'primary' : 'danger'}
        confirmLabel={confirmDialog.type === 'approve' ? 'Verify Partner' : 'Reject Submission'}
        isLoading={actionLoading}
        errorMessage={actionError}
      />
    </div>
  );
}
