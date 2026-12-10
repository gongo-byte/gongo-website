import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatDate } from '../../utils/formatters';
import { cn } from '../../utils/cn';
import {
  Eye,
  Send,
  FileText,
  MessageSquare,
  Paperclip,
  User,
  Phone,
  Mail,
  Building,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Lock,
  Check,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { marketplaceService } from '../../services/marketplace.service';

/**
 * SenderBadge component for strictly displaying ticket raiser or message sender type.
 * PARTNER -> Partner badge (Emerald)
 * CUSTOMER -> Customer badge (Blue)
 * ADMIN / SUPPORT -> Admin / Support badge (Amber)
 * Unrecognized or missing -> Unknown badge (Gray)
 */
export function SenderBadge({ senderType, className }) {
  const norm = String(senderType || '').toUpperCase().trim();
  if (norm === 'PARTNER') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
        Partner
      </span>
    );
  }
  if (norm === 'CUSTOMER') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
        Customer
      </span>
    );
  }
  if (norm === 'ADMIN' || norm === 'SUPPORT') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
        Admin / Support
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border uppercase tracking-wider bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
      Unknown
    </span>
  );
}

export function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replyError, setReplyError] = useState(null);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isCloseConfirmOpen, setIsCloseConfirmOpen] = useState(false);
  const [isResolveConfirmOpen, setIsResolveConfirmOpen] = useState(false);
  const [isReopenConfirmOpen, setIsReopenConfirmOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  const fetchTickets = () => {
    setLoading(true);
    marketplaceService
      .getTickets()
      .then((data) => {
        setTickets(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setTickets([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleOpenTicket = async (ticket) => {
    setSelectedTicket(ticket);
    setLoadingDetails(true);
    setReplyError(null);
    setActionError(null);
    setSuccessNotice(null);
    setReplyText('');
    try {
      const [detail, messagesData] = await Promise.all([
        marketplaceService.getTicketById(ticket.id),
        marketplaceService.getTicketMessages(ticket.id),
      ]);

      const messagesList = Array.isArray(messagesData)
        ? messagesData
        : messagesData?.messages || [];

      setSelectedTicket((prev) => ({
        ...prev,
        ...(detail || {}),
        messages: messagesList,
      }));
    } catch (err) {
      console.error('Failed to load complete ticket details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleCloseTicket = async (reason) => {
    if (!selectedTicket) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await marketplaceService.closeTicket(selectedTicket.id, reason);
      const updated = res?.ticket || res?.data || res;
      setSelectedTicket((prev) => ({
        ...prev,
        ...(updated && typeof updated === 'object' ? updated : {}),
        status: 'closed',
      }));
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedTicket.id ? { ...t, status: 'closed' } : t))
      );
      setSuccessNotice('Support ticket closed successfully.');
      setIsCloseConfirmOpen(false);
    } catch (err) {
      console.error('Failed to close ticket:', err);
      setActionError(err?.response?.data?.message || err?.message || 'Failed to close ticket.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveTicket = async (resolutionNotes) => {
    if (!selectedTicket) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await marketplaceService.resolveTicket(selectedTicket.id, resolutionNotes);
      const updated = res?.ticket || res?.data || res;
      setSelectedTicket((prev) => ({
        ...prev,
        ...(updated && typeof updated === 'object' ? updated : {}),
        status: 'resolved',
        resolutionNotes: resolutionNotes || prev.resolutionNotes,
      }));
      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? { ...t, status: 'resolved', resolutionNotes: resolutionNotes || t.resolutionNotes }
            : t
        )
      );
      setSuccessNotice('Support ticket marked as resolved.');
      setIsResolveConfirmOpen(false);
    } catch (err) {
      console.error('Failed to resolve ticket:', err);
      setActionError(err?.response?.data?.message || err?.message || 'Failed to resolve ticket.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReopenTicket = async (reason) => {
    if (!selectedTicket) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await marketplaceService.reopenTicket(selectedTicket.id, reason);
      const updated = res?.ticket || res?.data || res;
      setSelectedTicket((prev) => ({
        ...prev,
        ...(updated && typeof updated === 'object' ? updated : {}),
        status: 'reopened',
      }));
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedTicket.id ? { ...t, status: 'reopened' } : t))
      );
      setSuccessNotice('Support ticket reopened successfully.');
      setIsReopenConfirmOpen(false);
    } catch (err) {
      console.error('Failed to reopen ticket:', err);
      setActionError(err?.response?.data?.message || err?.message || 'Failed to reopen ticket.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus, reason = null) => {
    if (!selectedTicket) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await marketplaceService.updateTicketStatus(selectedTicket.id, newStatus, reason);
      const updated = res?.ticket || res?.data || res;
      const statusLower = newStatus.toLowerCase();
      setSelectedTicket((prev) => ({
        ...prev,
        ...(updated && typeof updated === 'object' ? updated : {}),
        status: statusLower,
      }));
      setTickets((prev) =>
        prev.map((t) => (t.id === selectedTicket.id ? { ...t, status: statusLower } : t))
      );
      setSuccessNotice(`Ticket status updated to ${newStatus.replace(/_/g, ' ')}.`);
    } catch (err) {
      console.error('Failed to update ticket status:', err);
      setReplyError(err?.response?.data?.message || err?.message || 'Failed to update ticket status.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket || submittingReply) return;

    setSubmittingReply(true);
    setReplyError(null);
    try {
      const textToSend = replyText.trim();
      const response = await marketplaceService.replyTicket(selectedTicket.id, textToSend);

      const createdMsg = response?.message || response?.data?.message;
      if (!createdMsg || !createdMsg.id) {
        throw new Error(response?.error?.message || response?.message || 'Server did not return confirmation for the sent reply');
      }

      const replyMsg = {
        id: createdMsg.id,
        ticketId: createdMsg.ticketId || createdMsg.ticket_id || selectedTicket.id,
        senderType: createdMsg.senderType || createdMsg.sender_type || 'ADMIN',
        sender: createdMsg.sender?.name || 'GONGO Support',
        senderRole: createdMsg.sender?.role || 'ADMIN',
        senderEmail: createdMsg.sender?.email,
        text: createdMsg.message || textToSend,
        message: createdMsg.message || textToSend,
        attachments: Array.isArray(createdMsg.attachments) ? createdMsg.attachments : [],
        createdAt: createdMsg.createdAt || createdMsg.created_at || new Date().toISOString(),
        at: createdMsg.createdAt || createdMsg.created_at || new Date().toISOString(),
      };

      const updatedStatus = (response?.ticketStatus || 'waiting_for_customer').toLowerCase();

      // Update selected ticket in modal
      setSelectedTicket((prev) => ({
        ...prev,
        status: updatedStatus,
        messages: [...(prev.messages || []), replyMsg],
      }));

      // Update ticket in main table
      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? {
                ...t,
                status: updatedStatus,
                messageCount: (t.messageCount || 0) + 1,
                messages: [...(t.messages || []), replyMsg],
              }
            : t
        )
      );

      setReplyText('');
    } catch (err) {
      console.error('Failed to post reply:', err);
      const errMsg = err?.response?.data?.message || err?.response?.data?.error?.message || err?.message || 'Failed to send reply. Please try again.';
      setReplyError(errMsg);
    } finally {
      setSubmittingReply(false);
    }
  };

  const statusCounts = {
    ALL: tickets.length,
    OPEN: tickets.filter((t) => (t.status || '').toUpperCase() === 'OPEN').length,
    IN_PROGRESS: tickets.filter((t) => (t.status || '').toUpperCase() === 'IN_PROGRESS').length,
    WAITING_FOR_CUSTOMER: tickets.filter((t) =>
      ['WAITING_FOR_CUSTOMER', 'WAITING_FOR_USER'].includes((t.status || '').toUpperCase())
    ).length,
    RESOLVED: tickets.filter((t) => (t.status || '').toUpperCase() === 'RESOLVED').length,
    CLOSED: tickets.filter((t) => (t.status || '').toUpperCase() === 'CLOSED').length,
  };

  const filteredTickets = tickets.filter((t) => {
    if (statusFilter === 'ALL') return true;
    const st = (t.status || '').toUpperCase();
    if (statusFilter === 'WAITING_FOR_CUSTOMER') {
      return st === 'WAITING_FOR_CUSTOMER' || st === 'WAITING_FOR_USER';
    }
    return st === statusFilter;
  });

  const currentStatus = String(selectedTicket?.status || '').toUpperCase();
  const isClosed = currentStatus === 'CLOSED';
  const isResolved = currentStatus === 'RESOLVED';
  const isOpen = currentStatus === 'OPEN';
  const isInProgress = currentStatus === 'IN_PROGRESS';
  const isWaiting = currentStatus === 'WAITING_FOR_CUSTOMER' || currentStatus === 'WAITING_FOR_USER';
  const isReopened = currentStatus === 'REOPENED';

  const columns = [
    {
      header: 'Ticket ID',
      accessor: 'ticketNumber',
      cell: ({ row }) => (
        <div>
          <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{row.ticketNumber}</span>
          <p className="text-[11px] text-gray-400 font-medium uppercase">{row.category}</p>
        </div>
      ),
    },
    {
      header: 'Subject',
      accessor: 'subject',
      cell: ({ value }) => (
        <p className="text-xs text-gray-800 dark:text-gray-200 font-medium max-w-[280px] truncate" title={value}>
          {value}
        </p>
      ),
    },
    {
      header: 'Raised By',
      accessor: 'raisedBy',
      cell: ({ row }) => (
        <div className="flex flex-col items-start gap-1">
          <SenderBadge senderType={row.senderType || row.raisedBy} />
          {row.submitterName && (
            <span
              className="text-[11px] text-gray-600 dark:text-gray-300 font-medium truncate max-w-[160px]"
              title={row.submitterName}
            >
              {row.submitterName}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Priority',
      accessor: 'priority',
      cell: ({ value }) => (
        <span
          className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded border ${
            value === 'urgent'
              ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
              : value === 'high'
              ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
              : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
          }`}
        >
          {value}
        </span>
      ),
    },
    {
      header: 'Created Date',
      accessor: 'createdAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy, hh:mm a'),
    },
    {
      header: 'Action',
      key: 'action',
      align: 'right',
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleOpenTicket(row)}
          icon={Eye}
          className="text-xs"
        >
          Open Thread
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Support Tickets"
        description="Address customer and partner assistance inquiries, operational extension requests, and platform support."
      />

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {[
          { key: 'ALL', label: 'All' },
          { key: 'OPEN', label: 'Open' },
          { key: 'IN_PROGRESS', label: 'In Progress' },
          { key: 'WAITING_FOR_CUSTOMER', label: 'Waiting for Customer' },
          { key: 'RESOLVED', label: 'Resolved' },
          { key: 'CLOSED', label: 'Closed' },
        ].map((tab) => {
          const isActive = statusFilter === tab.key;
          const count = statusCounts[tab.key] || 0;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border',
                isActive
                  ? 'bg-brand-500 text-white border-brand-500 shadow-sm'
                  : 'bg-white dark:bg-dark-surface text-gray-600 dark:text-gray-300 border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-elevated'
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  'px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none',
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 dark:bg-dark-border text-gray-500 dark:text-gray-400'
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <DataTable
        columns={columns}
        data={filteredTickets}
        total={filteredTickets.length}
        page={1}
        limit={10}
        loading={loading}
        searchPlaceholder="Search by ticket reference, subject, or submitter..."
      />

      {/* Ticket Details & Conversation Thread Modal */}
      {selectedTicket && (
        <Modal
          isOpen={!!selectedTicket}
          onClose={() => {
            setSelectedTicket(null);
            setSuccessNotice(null);
            setActionError(null);
          }}
          title={`Ticket: ${selectedTicket.ticketNumber}`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-4">
            {/* Success Feedback Banner */}
            {successNotice && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between shadow-sm animate-in fade-in">
                <div className="flex items-center gap-2 font-medium">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{successNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSuccessNotice(null)}
                  className="text-emerald-700 hover:text-emerald-900 dark:hover:text-emerald-200 font-bold ml-2 leading-none"
                  title="Dismiss"
                >
                  ×
                </button>
              </div>
            )}

            {/* Header Meta Card */}
            <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-elevated space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/60 dark:border-dark-border/60 pb-3">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Subject</span>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    {selectedTicket.subject}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                      selectedTicket.priority === 'urgent'
                        ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                        : selectedTicket.priority === 'high'
                        ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                        : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                    }`}
                  >
                    {selectedTicket.priority}
                  </span>
                  <Badge status={selectedTicket.status} />
                </div>
              </div>

              {/* Submitter Details & Raised By Badge */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-gray-200/50 dark:bg-dark-border shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-gray-600 dark:text-gray-300" />
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Raised By</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <SenderBadge senderType={selectedTicket.senderType || selectedTicket.raisedBy} />
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {selectedTicket.submitterName ||
                          selectedTicket.customer?.name ||
                          selectedTicket.partner?.businessName ||
                          selectedTicket.partner?.ownerName ||
                          'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                  {(selectedTicket.customer?.phone || selectedTicket.partner?.ownerPhone || selectedTicket.partner?.phone) && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{selectedTicket.customer?.phone || selectedTicket.partner?.ownerPhone || selectedTicket.partner?.phone}</span>
                    </div>
                  )}
                  {(selectedTicket.customer?.email || selectedTicket.partner?.ownerEmail || selectedTicket.partner?.email) && (
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3 h-3 text-gray-400" />
                      <span>{selectedTicket.customer?.email || selectedTicket.partner?.ownerEmail || selectedTicket.partner?.email}</span>
                    </div>
                  )}
                  {selectedTicket.partner?.businessName && (
                    <div className="flex items-center gap-1.5">
                      <Building className="w-3 h-3 text-gray-400" />
                      <span>Fleet: {selectedTicket.partner.businessName}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Resolution Notes Display (if present) */}
              {selectedTicket.resolutionNotes && (
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-600 dark:text-emerald-400 block">
                    Resolution Note
                  </span>
                  <p className="leading-relaxed">{selectedTicket.resolutionNotes}</p>
                </div>
              )}

              {/* Lifecycle & Status Workflow Action Buttons */}
              <div className="pt-2 border-t border-gray-200/50 dark:border-dark-border/50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-gray-500 dark:text-gray-400 text-[11px] uppercase tracking-wider">
                    Workflow Actions:
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {isOpen && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus('IN_PROGRESS')}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Mark In Progress
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setActionError(null);
                          setIsCloseConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Close Ticket
                      </Button>
                    </>
                  )}

                  {isInProgress && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus('WAITING_FOR_CUSTOMER')}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Waiting for Customer
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setActionError(null);
                          setIsResolveConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        icon={CheckCircle2}
                        className="text-xs"
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setActionError(null);
                          setIsCloseConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Close Ticket
                      </Button>
                    </>
                  )}

                  {isWaiting && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus('IN_PROGRESS')}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Mark In Progress
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setActionError(null);
                          setIsResolveConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        icon={CheckCircle2}
                        className="text-xs"
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setActionError(null);
                          setIsCloseConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Close Ticket
                      </Button>
                    </>
                  )}

                  {isResolved && (
                    <>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setActionError(null);
                          setIsCloseConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        icon={XCircle}
                        className="text-xs font-semibold"
                      >
                        Close Ticket
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setActionError(null);
                          setIsReopenConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        icon={RefreshCw}
                        className="text-xs"
                      >
                        Reopen
                      </Button>
                    </>
                  )}

                  {isClosed && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setActionError(null);
                        setIsReopenConfirmOpen(true);
                      }}
                      disabled={actionLoading}
                      icon={RefreshCw}
                      className="text-xs"
                    >
                      Reopen Ticket
                    </Button>
                  )}

                  {isReopened && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus('IN_PROGRESS')}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Mark In Progress
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setActionError(null);
                          setIsResolveConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        icon={CheckCircle2}
                        className="text-xs"
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setActionError(null);
                          setIsCloseConfirmOpen(true);
                        }}
                        disabled={actionLoading}
                        className="text-xs"
                      >
                        Close Ticket
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Original Issue Description (from support_tickets.description) */}
            <div className="p-4 rounded-xl border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-surface space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5 text-brand-500" />
                <span>Original Description</span>
              </div>
              <p className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap bg-gray-50 dark:bg-dark-elevated p-3 rounded-lg border border-gray-100 dark:border-dark-border/40">
                {selectedTicket.description && selectedTicket.description.trim().length > 0
                  ? selectedTicket.description
                  : 'No initial description provided.'}
              </p>
            </div>

            {/* Conversation Thread Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-1">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5 text-brand-500" />
                  <span>Conversation Thread</span>
                  <span className="text-[11px] font-normal text-gray-400">
                    ({selectedTicket.messages?.length || 0} messages)
                  </span>
                </div>
                {loadingDetails && (
                  <span className="flex items-center gap-1 text-[11px] text-brand-500 font-normal">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Syncing...
                  </span>
                )}
              </div>

              {/* Message List */}
              <div className="space-y-3 max-h-72 overflow-y-auto p-2 border border-gray-200 dark:border-dark-border rounded-xl bg-gray-50/50 dark:bg-dark-elevated/40">
                {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                  selectedTicket.messages.map((msg, idx) => {
                    const isSenderAdmin =
                      msg.senderType === 'ADMIN' ||
                      msg.senderType === 'SUPPORT' ||
                      String(msg.sender || '').includes('Admin') ||
                      String(msg.senderRole || '').toUpperCase() === 'ADMIN';

                    return (
                      <div
                        key={msg.id || idx}
                        className={`p-3 rounded-xl text-xs space-y-1.5 shadow-sm transition-all ${
                          isSenderAdmin
                            ? 'bg-brand-500/10 border border-brand-500/20 text-gray-900 dark:text-gray-100 ml-8'
                            : 'bg-white dark:bg-dark-surface border border-gray-200/80 dark:border-dark-border text-gray-900 dark:text-gray-100 mr-8'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px] text-gray-500 border-b border-gray-100 dark:border-dark-border/40 pb-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-brand-600 dark:text-brand-400">
                              {isSenderAdmin ? 'GONGO Support' : (msg.sender || 'User')}
                            </span>
                            <SenderBadge senderType={msg.senderType} className="text-[9px] px-1.5 py-0" />
                          </div>
                          <span>{formatDate(msg.createdAt || msg.at, 'dd MMM yyyy, hh:mm a')}</span>
                        </div>
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.message || msg.text}</p>

                        {/* Attachments if any */}
                        {msg.attachments && Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                          <div className="pt-1.5 border-t border-gray-100 dark:border-dark-border/40 flex flex-wrap gap-2">
                            {msg.attachments.map((att, aIdx) => {
                              const url = typeof att === 'string' ? att : att.url || att.downloadUrl;
                              const name = typeof att === 'object' ? att.filename || `Attachment ${aIdx + 1}` : `Attachment ${aIdx + 1}`;
                              return (
                                <a
                                  key={aIdx}
                                  href={url || '#'}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 dark:bg-dark-elevated text-[10px] font-medium text-brand-600 dark:text-brand-400 hover:underline"
                                >
                                  <Paperclip className="w-2.5 h-2.5" />
                                  <span>{name}</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-6 text-gray-400 text-xs">
                    No conversation messages yet. Send an administrative response below.
                  </div>
                )}
              </div>
            </div>

            {/* Reply Input Form or Closed Notice */}
            {isClosed ? (
              <div className="pt-2">
                <div className="p-3.5 rounded-xl border border-gray-200 dark:border-dark-border bg-gray-100/70 dark:bg-dark-elevated/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-gray-500 shrink-0" />
                    <span>
                      This support ticket has been closed. Normal conversation is finished and replies are locked.
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setActionError(null);
                      setIsReopenConfirmOpen(true);
                    }}
                    icon={RefreshCw}
                    className="text-xs shrink-0"
                  >
                    Reopen Ticket
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendReply} className="pt-2">
                {replyError && (
                  <div className="mb-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center justify-between">
                    <span>{replyError}</span>
                    <button
                      type="button"
                      onClick={() => setReplyError(null)}
                      className="text-rose-500 hover:text-rose-700 ml-2 font-bold leading-none"
                      title="Dismiss"
                    >
                      ×
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type an official administrative response..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    disabled={submittingReply}
                    className="flex-1 text-xs rounded-lg border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-elevated px-3 py-2.5 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-50"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    icon={Send}
                    disabled={!replyText.trim() || submittingReply}
                  >
                    {submittingReply ? 'Sending...' : 'Reply'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}

      {/* Confirmation Dialog: Close Ticket */}
      <ConfirmDialog
        isOpen={isCloseConfirmOpen}
        onClose={() => {
          setIsCloseConfirmOpen(false);
          setActionError(null);
        }}
        onConfirm={handleCloseTicket}
        title="Close this support ticket?"
        message="Are you sure you want to close this complaint? The ticket will no longer accept normal replies."
        confirmLabel="Close Ticket"
        cancelLabel="Cancel"
        variant="danger"
        requireReason={false}
        reasonPlaceholder="Optional reason or closing note for audit logs..."
        isLoading={actionLoading}
        errorMessage={actionError}
      />

      {/* Confirmation Dialog: Resolve Ticket */}
      <ConfirmDialog
        isOpen={isResolveConfirmOpen}
        onClose={() => {
          setIsResolveConfirmOpen(false);
          setActionError(null);
        }}
        onConfirm={handleResolveTicket}
        title="Resolve Support Ticket"
        message="Mark this support ticket as resolved. You may provide a resolution note detailing how the issue was resolved."
        confirmLabel="Resolve Ticket"
        cancelLabel="Cancel"
        variant="primary"
        requireReason={false}
        reasonPlaceholder="Resolution details (e.g. Refund processed, replacement vehicle arranged)..."
        isLoading={actionLoading}
        errorMessage={actionError}
      />

      {/* Confirmation Dialog: Reopen Ticket */}
      <ConfirmDialog
        isOpen={isReopenConfirmOpen}
        onClose={() => {
          setIsReopenConfirmOpen(false);
          setActionError(null);
        }}
        onConfirm={handleReopenTicket}
        title="Reopen Support Ticket"
        message="Are you sure you want to reopen this support ticket? This will allow replies and re-activate the case."
        confirmLabel="Reopen Ticket"
        cancelLabel="Cancel"
        variant="primary"
        requireReason={false}
        reasonPlaceholder="Reason for reopening this ticket..."
        isLoading={actionLoading}
        errorMessage={actionError}
      />
    </div>
  );
}
