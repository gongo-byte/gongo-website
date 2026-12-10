import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';
import { Eye, AlertTriangle, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';
import { marketplaceService } from '../../services/marketplace.service';

export function DisputesPage() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDispute, setActiveDispute] = useState(null);
  const [resolveDialog, setResolveDialog] = useState({
    isOpen: false,
    dispute: null,
  });

  useEffect(() => {
    let isMounted = true;
    marketplaceService.getDisputes()
      .then((data) => {
        if (isMounted) {
          setDisputes(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (isMounted) setDisputes([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const handleConfirmResolve = async (reason) => {
    const { dispute } = resolveDialog;
    if (!dispute) return;

    await marketplaceService.resolveDispute(dispute.id, {
      resolution: 'RESOLVED',
      notes: reason,
    });

    setDisputes((prev) =>
      prev.map((d) => {
        if (d.id === dispute.id) {
          return {
            ...d,
            status: 'resolved',
          };
        }
        return d;
      })
    );

    setResolveDialog({ isOpen: false, dispute: null });
    setActiveDispute(null);
  };

  const columns = [
    {
      header: 'Dispute Ref',
      accessor: 'disputeNumber',
      cell: ({ row }) => (
        <div>
          <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{row.disputeNumber}</span>
          <p className="text-[11px] font-mono text-gray-400">Booking: {row.bookingNumber}</p>
        </div>
      ),
    },
    {
      header: 'Type & Claimant',
      accessor: 'disputeType',
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-semibold text-gray-900 dark:text-gray-100">{row.disputeType}</p>
          <p className="text-gray-500 text-[11px]">By: {row.raisedBy}</p>
        </div>
      ),
    },
    {
      header: 'Claim Summary',
      accessor: 'description',
      cell: ({ value }) => (
        <p className="text-xs text-gray-600 dark:text-gray-300 max-w-[280px] truncate" title={value}>
          {value}
        </p>
      ),
    },
    {
      header: 'Evidence',
      accessor: 'evidenceCount',
      cell: ({ value }) => (
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-700 dark:text-gray-300">
          {value} files attached
        </span>
      ),
    },
    {
      header: 'Date Raised',
      accessor: 'createdAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy'),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Action',
      key: 'action',
      align: 'right',
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setActiveDispute(row)}
          icon={Eye}
          className="text-xs"
        >
          Investigate
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dispute Resolution"
        description="Arbitrate marketplace disputes concerning vehicle condition, security deposit deductions, and return inspections."
      />

      <DataTable
        columns={columns}
        data={disputes}
        total={disputes.length}
        page={1}
        limit={10}
        loading={loading}
        searchPlaceholder="Search dispute reference or booking number..."
      />

      {/* Dispute Investigation Modal */}
      {activeDispute && (
        <Modal
          isOpen={!!activeDispute}
          onClose={() => setActiveDispute(null)}
          title={`Dispute Case: ${activeDispute.disputeNumber}`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Subject:</span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{activeDispute.disputeType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Initiated By:</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">{activeDispute.raisedBy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Associated Booking:</span>
                <span className="font-mono font-bold text-brand-500">{activeDispute.bookingNumber}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Claim Narrative</h4>
              <p className="text-xs leading-relaxed text-gray-700 dark:text-gray-300 p-3 rounded-lg bg-gray-100 dark:bg-dark-card border border-gray-200 dark:border-dark-border">
                {activeDispute.description}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Attached Evidence (Photographs / Documents)
              </h4>
              <div className="space-y-2">
                {activeDispute.evidenceFiles.map((f, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-lg border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand-500" />
                      <span className="font-medium text-gray-900 dark:text-gray-100">{f.name}</span>
                      <span className="text-[10px] text-gray-400">({f.size})</span>
                    </div>
                    <span className="text-brand-500 font-semibold cursor-pointer hover:underline text-[11px]">
                      View File
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {activeDispute.status !== 'resolved' && (
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-dark-border">
                <Button
                  variant="primary"
                  icon={CheckCircle2}
                  onClick={() =>
                    setResolveDialog({
                      isOpen: true,
                      dispute: activeDispute,
                    })
                  }
                >
                  Authorize Settlement & Resolve
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={resolveDialog.isOpen}
        onClose={() => setResolveDialog({ isOpen: false, dispute: null })}
        onConfirm={handleConfirmResolve}
        title="Resolve Marketplace Dispute"
        message={`Authorize resolution for case ${resolveDialog.dispute?.disputeNumber}. Provide the settlement rationale (e.g. security deposit release, damage wallet charge, or waiver).`}
        requireReason={true}
        reasonPlaceholder="e.g. Security deposit of ₹1,500 partially refunded to customer after fairing buffing estimate..."
        variant="primary"
        confirmLabel="Execute Resolution"
      />
    </div>
  );
}
