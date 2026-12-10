import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { Banknote, Eye, Clock, CheckCircle2, XCircle, ArrowUpRight } from 'lucide-react';
import { financeService } from '../../services/finance.service';
import { ROUTES } from '../../constants/routes';

export function PayoutRequestsPage() {
  const navigate = useNavigate();
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPayouts = async () => {
    try {
      setLoading(true);
      const params = statusFilter !== 'ALL' ? { status: statusFilter } : {};
      const data = await financeService.getPayouts(params);
      setPayouts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load payouts:', err);
      setPayouts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayouts();
  }, [statusFilter]);

  const getStatusBadgeVariant = (status) => {
    switch (String(status).toUpperCase()) {
      case 'PENDING':
      case 'REQUESTED':
        return 'warning';
      case 'PAID':
      case 'COMPLETED':
        return 'success';
      case 'REJECTED':
      case 'FAILED':
      case 'CANCELLED':
        return 'danger';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      header: 'Payout ID',
      accessor: 'id',
      cell: ({ row }) => (
        <div>
          <span className="font-mono font-bold text-xs text-gray-900 dark:text-gray-100">
            {row.payoutNumber || (row.id ? `PO-${String(row.id).slice(0, 8)}` : '—')}
          </span>
          <p className="text-[10px] text-gray-400 font-mono select-all truncate max-w-[140px]">
            {row.id}
          </p>
        </div>
      ),
    },
    {
      header: 'Partner',
      accessor: 'partnerName',
      cell: ({ row }) => {
        const pName = row.partnerName || row.partner?.businessName || row.partner?.ownerName || 'Unknown Partner';
        const sName = row.shopName || row.partner?.shopName;
        const pCode = row.partnerCode || row.partner?.partnerCode;
        return (
          <div>
            <span className="font-semibold text-xs text-gray-900 dark:text-gray-100 block">
              {pName}
            </span>
            {sName && (
              <span className="text-[11px] text-gray-500 dark:text-gray-400 block">
                {sName}
              </span>
            )}
            {pCode && (
              <span className="text-[10px] font-mono text-brand-600 dark:text-brand-400">
                #{pCode}
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Requested Amount',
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
      header: 'Current Wallet',
      accessor: 'availableBalance',
      align: 'right',
      cell: ({ row }) => (
        <span className="font-medium text-xs text-gray-700 dark:text-gray-300">
          {formatCurrency(row.availableBalance ?? row.wallet?.availableBalance ?? 0)}
        </span>
      ),
    },
    {
      header: 'Request Date',
      accessor: 'requestedAt',
      cell: ({ row }) => (
        <span className="text-xs text-gray-600 dark:text-gray-400">
          {formatDate(row.requestedAt || row.createdAt, 'dd MMM yyyy, hh:mm a')}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => {
        const normalized = String(value || 'PENDING').toUpperCase();
        return (
          <Badge variant={getStatusBadgeVariant(normalized)}>
            {normalized}
          </Badge>
        );
      },
    },
    {
      header: 'Action',
      accessor: 'actions',
      align: 'center',
      cell: ({ row }) => {
        const isPending = ['PENDING', 'REQUESTED'].includes(String(row.status || '').toUpperCase());
        return (
          <Button
            size="sm"
            variant={isPending ? 'primary' : 'outline'}
            onClick={() => navigate(`/payout-requests/${row.id}`)}
            className="flex items-center gap-1.5 py-1 px-3 text-xs"
          >
            {isPending ? (
              <>
                <ArrowUpRight className="w-3.5 h-3.5" />
                Process
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                View
              </>
            )}
          </Button>
        );
      },
    },
  ];

  const filteredPayouts = payouts.filter((p) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    const pName = String(p.partnerName || p.partner?.businessName || p.partner?.ownerName || '').toLowerCase();
    const sName = String(p.shopName || p.partner?.shopName || '').toLowerCase();
    const pCode = String(p.partnerCode || p.partner?.partnerCode || '').toLowerCase();
    const pNum = String(p.payoutNumber || '').toLowerCase();
    const id = String(p.id || '').toLowerCase();
    return pName.includes(q) || sName.includes(q) || pCode.includes(q) || pNum.includes(q) || id.includes(q);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payout Requests"
        description="Review partner payout requests, verify live wallet balances, and manually disburse funds."
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-dark-border pb-3">
        {[
          { key: 'ALL', label: 'All Requests' },
          { key: 'PENDING', label: 'Pending' },
          { key: 'PAID', label: 'Paid' },
          { key: 'REJECTED', label: 'Rejected' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              statusFilter === tab.key
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-elevated'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filteredPayouts}
        loading={loading}
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by partner name, shop, or payout ID..."
      />
    </div>
  );
}

export default PayoutRequestsPage;
