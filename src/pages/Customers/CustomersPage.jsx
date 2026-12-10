import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { ShieldAlert, ShieldCheck, UserX, Eye, User } from 'lucide-react';
import { CustomerDetailModal } from './CustomerDetailModal';
import { customersService } from '../../services/customers.service';

export function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomerForDetails, setSelectedCustomerForDetails] = useState(null);

  useEffect(() => {
    let isMounted = true;
    customersService.getCustomers()
      .then((data) => {
        if (isMounted) setCustomers(data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    customer: null,
    action: null,
  });

  const handleAction = (customer, action) => {
    setConfirmState({
      isOpen: true,
      customer,
      action,
    });
  };

  const handleConfirmAction = async (reason) => {
    const { customer, action } = confirmState;
    if (!customer) return;

    const isActive = action === 'activate';
    await customersService.updateCustomerStatus(customer.id, isActive, reason);

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customer.id) {
          return {
            ...c,
            status: action === 'suspend' ? 'suspended' : action === 'block' ? 'blocked' : 'active',
          };
        }
        return c;
      })
    );

    setConfirmState({ isOpen: false, customer: null, action: null });
  };

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      // Status filter
      if (statusFilter !== 'all' && c.status !== statusFilter) {
        return false;
      }

      // Search query filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        c.name?.toLowerCase().includes(q) ||
        c.id?.toLowerCase().includes(q) ||
        c.phone?.includes(q) ||
        c.email?.toLowerCase().includes(q)
      );
    });
  }, [customers, statusFilter, searchQuery]);

  const columns = [
    {
      header: 'Customer',
      accessor: 'name',
      sortable: true,
      cell: ({ row }) => (
        <div className="group/cell">
          <p className="font-semibold text-gray-900 dark:text-gray-100 group-hover/cell:text-brand-500 transition-colors">
            {row.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{row.email}</p>
          <p className="text-[11px] font-mono text-gray-400">{row.id}</p>
        </div>
      ),
    },
    {
      header: 'Phone',
      accessor: 'phone',
      cell: ({ value }) => <span className="font-mono text-xs">{value}</span>,
    },
    {
      header: 'Joined Date',
      accessor: 'createdAt',
      sortable: true,
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy'),
    },
    {
      header: 'Bookings',
      key: 'bookings',
      sortable: false,
      cell: ({ row }) => {
        const total = row.totalBookings || 0;
        return (
          <div className="text-xs">
            <span className="font-bold text-gray-900 dark:text-gray-100">{total} total</span>
            <div className="text-[11px] text-gray-500">
              {row.activeBookings || 0} active
            </div>
          </div>
        );
      },
    },
    {
      header: 'Total Spend',
      key: 'totalSpend',
      sortable: false,
      align: 'right',
      cell: ({ row }) => {
        return (
          <span className="font-semibold text-gray-900 dark:text-gray-100 font-mono text-xs">
            {formatCurrency(row.totalSpent || 0)}
          </span>
        );
      },
    },
    {
      header: 'DL / KYC',
      accessor: 'kycStatus',
      cell: ({ value }) => <Badge status={value} />,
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
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedCustomerForDetails(row);
            }}
            title="View Customer Profile, Documents & Booking History"
            className="p-1.5 rounded-lg text-brand-500 hover:bg-brand-500/10 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>

          {row.status === 'active' ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAction(row, 'suspend');
              }}
              title="Suspend Customer"
              className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/10 transition-colors"
            >
              <UserX className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAction(row, 'restore');
              }}
              title="Restore to Active"
              className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/10 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
          )}

          {row.status !== 'blocked' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAction(row, 'block');
              }}
              title="Block Customer"
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
            >
              <ShieldAlert className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customer Management"
        description="Oversee registered marketplace customers, license verification, booking patterns, and account status. Click any customer to view full profile, documents, and booking history."
      />

      <DataTable
        columns={columns}
        data={filtered}
        total={filtered.length}
        page={1}
        limit={10}
        loading={loading}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRowClick={(row) => setSelectedCustomerForDetails(row)}
        searchPlaceholder="Search by customer name, customer ID, phone or email..."
        filterSlot={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="suspended">Suspended</option>
            <option value="blocked">Blocked</option>
          </select>
        }
      />

      {/* Customer Detail Drilldown Modal */}
      <CustomerDetailModal
        isOpen={!!selectedCustomerForDetails}
        onClose={() => setSelectedCustomerForDetails(null)}
        customer={selectedCustomerForDetails}
      />

      {/* Confirm Action Dialog with Reason */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, customer: null, action: null })}
        onConfirm={handleConfirmAction}
        title={`${confirmState.action?.toUpperCase()} Customer Account`}
        message={`Are you sure you want to ${confirmState.action} ${confirmState.customer?.name}? This status update will be logged into the audit ledger.`}
        requireReason={true}
        variant={confirmState.action === 'restore' ? 'primary' : 'danger'}
        confirmLabel={`Confirm ${confirmState.action}`}
      />
    </div>
  );
}
