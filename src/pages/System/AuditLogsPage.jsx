import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { formatDate } from '../../utils/formatters';
import { ShieldCheck, Eye, History, Terminal } from 'lucide-react';
import { systemService } from '../../services/system.service';

export function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    let isMounted = true;
    systemService.getAuditLogs()
      .then((data) => {
        if (isMounted) {
          setLogs(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (isMounted) setLogs([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const columns = [
    {
      header: 'Action Taken',
      accessor: 'action',
      cell: ({ row }) => (
        <div>
          <span className="font-mono font-bold text-xs text-brand-500">{row.action}</span>
          <p className="text-[11px] text-gray-500 mt-0.5">Entity: {row.entityType} ({row.entityId})</p>
        </div>
      ),
    },
    {
      header: 'Administrator',
      accessor: 'actorName',
      cell: ({ value }) => <span className="font-semibold text-xs text-gray-900 dark:text-gray-100">{value}</span>,
    },
    {
      header: 'Mandatory Audit Reason',
      accessor: 'reason',
      cell: ({ value }) => (
        <p className="text-xs text-gray-700 dark:text-gray-300 max-w-[320px] truncate" title={value}>
          {value}
        </p>
      ),
    },
    {
      header: 'IP & Client',
      accessor: 'ipAddress',
      cell: ({ value }) => <span className="font-mono text-xs text-gray-500">{value}</span>,
    },
    {
      header: 'Timestamp',
      accessor: 'createdAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy, hh:mm:ss a'),
    },
    {
      header: 'Telemetry',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setSelectedLog(row)}
          icon={Eye}
          className="text-xs"
        >
          View Diff
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Immutable Audit Ledger"
        description="Comprehensive, append-only chronological log of all administrative actions, financial approvals, status changes, and IP telemetry."
      />

      <div className="mb-4 p-3 rounded-lg bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border text-xs text-gray-600 dark:text-gray-400 flex items-center gap-2">
        <Terminal className="w-4 h-4 text-brand-500 flex-shrink-0" />
        <span>Audit records are tamper-proof and cannot be edited or deleted by any administrator.</span>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        total={logs.length}
        page={1}
        limit={10}
        loading={loading}
        searchPlaceholder="Search by action, administrator or entity ID..."
      />

      {/* Log Details Modal */}
      {selectedLog && (
        <Modal
          isOpen={!!selectedLog}
          onClose={() => setSelectedLog(null)}
          title={`Audit Entry: ${selectedLog.action}`}
          maxWidth="max-w-xl"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-gray-50 dark:bg-dark-elevated space-y-1.5 border border-gray-200 dark:border-dark-border">
              <div className="flex justify-between">
                <span className="text-gray-500">Performed By:</span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{selectedLog.actorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">IP Address:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{selectedLog.ipAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Client Agent:</span>
                <span className="font-mono text-gray-500 text-[10px] truncate max-w-[280px]">
                  {selectedLog.userAgent}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Timestamp:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">
                  {formatDate(selectedLog.createdAt, 'dd MMM yyyy, hh:mm:ss a')}
                </span>
              </div>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-gray-500 text-[10px] mb-1">
                Recorded Justification
              </p>
              <p className="p-3 rounded-lg bg-gray-100 dark:bg-dark-card border border-gray-200 dark:border-dark-border font-medium">
                "{selectedLog.reason}"
              </p>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-gray-500 text-[10px] mb-1">
                JSON Payload Diff
              </p>
              <pre className="p-3 rounded-lg bg-[#0B0F19] text-emerald-400 font-mono text-[11px] overflow-x-auto border border-gray-800">
                {JSON.stringify(selectedLog.details, null, 2)}
              </pre>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
