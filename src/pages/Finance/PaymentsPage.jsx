import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { CreditCard, ExternalLink, Shield } from 'lucide-react';
import { financeService } from '../../services/finance.service';

export function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    financeService.getPayments()
      .then((data) => {
        if (isMounted) {
          setPayments(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (isMounted) setPayments([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const columns = [
    {
      header: 'Payment Reference',
      accessor: 'paymentNumber',
      cell: ({ row }) => (
        <div>
          <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{row.paymentNumber}</span>
          <p className="text-[11px] font-mono text-gray-500">Booking: {row.bookingNumber}</p>
        </div>
      ),
    },
    {
      header: 'Customer',
      accessor: 'customerName',
      cell: ({ value }) => <span className="font-medium text-xs text-gray-900 dark:text-gray-100">{value}</span>,
    },
    {
      header: 'Amount',
      accessor: 'amount',
      sortable: true,
      align: 'right',
      cell: ({ value }) => (
        <span className="font-bold text-sm text-gray-900 dark:text-gray-100">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      header: 'Method',
      accessor: 'paymentMethod',
      cell: ({ value }) => (
        <span className="uppercase text-xs font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-700 dark:text-gray-300">
          {value}
        </span>
      ),
    },
    {
      header: 'Gateway Telemetry',
      accessor: 'gatewayPaymentId',
      cell: ({ row }) => (
        <div className="text-xs font-mono">
          <p className="text-gray-900 dark:text-gray-100">{row.gatewayPaymentId}</p>
          <p className="text-gray-400 text-[10px]">{row.gatewayOrderId} ({row.gateway})</p>
        </div>
      ),
    },
    {
      header: 'Paid At',
      accessor: 'paidAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy, hh:mm a'),
    },
    {
      header: 'Gateway Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Payments Ledger"
        description="Immutable record of customer payments processed via payment gateway. Payments cannot be manually updated from the frontend."
      />

      <div className="mb-4 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-600 dark:text-blue-400 flex items-center gap-2">
        <Shield className="w-4 h-4 flex-shrink-0" />
        <span>All payment confirmations are derived strictly from cryptographically verified backend webhooks.</span>
      </div>

      <DataTable
        columns={columns}
        data={payments}
        total={payments.length}
        page={1}
        limit={10}
        loading={loading}
        searchPlaceholder="Search by payment reference, booking, or gateway payment ID..."
      />
    </div>
  );
}
