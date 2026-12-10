import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatDate } from '../../utils/formatters';
import {
  Eye,
  Building2,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Check,
  RefreshCw,
  Copy,
} from 'lucide-react';
import { franchiseService } from '../../services/franchise.service';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'new', label: 'New Lead' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'in_review', label: 'In Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'closed', label: 'Closed' },
];

const INVESTMENT_LABELS = {
  '10-25': '₹10 - ₹25 Lakhs (Tier 2/3 City)',
  '25-50': '₹25 - ₹50 Lakhs (Standard Hub)',
  '50-100': '₹50 Lakhs - ₹1 Cr (Metro Hub)',
  '100+': '₹1 Cr+ (Multi-City Territory)',
};

const EXPERIENCE_LABELS = {
  dealership: 'Automobile Dealership Owner',
  fleet: 'Commercial Fleet / Taxi Operator',
  retail: 'Organized Retail / Franchise Operator',
  investor: 'Financial Investor / First-time Entrepreneur',
  none: 'General Entrepreneur / Other',
};

export function FranchiseApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Detail & status update modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [statusDraft, setStatusDraft] = useState('');
  const [adminNotesDraft, setAdminNotesDraft] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updateSuccessMessage, setUpdateSuccessMessage] = useState('');
  const [updateErrorMessage, setUpdateErrorMessage] = useState('');
  const [copiedField, setCopiedField] = useState(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let isMounted = true;

    franchiseService.getFranchiseApplications({
      page: currentPage,
      limit: pageSize,
      search: searchQuery,
      status: statusFilter,
    })
      .then((res) => {
        if (!isMounted) return;
        setApplications(Array.isArray(res.items) ? res.items : []);
        setTotalCount(typeof res.total === 'number' ? res.total : 0);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load franchise applications:', err);
        if (!isMounted) return;
        setApplications([]);
        setTotalCount(0);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentPage, pageSize, searchQuery, statusFilter, refreshTrigger]);

  const handleRowClick = async (row) => {
    setDetailLoading(true);
    setSelectedApp(row);
    setStatusDraft(row.status || 'new');
    setAdminNotesDraft(row.adminNotes || '');
    setUpdateSuccessMessage('');
    setUpdateErrorMessage('');

    try {
      const detail = await franchiseService.getFranchiseApplicationById(row.id);
      if (detail) {
        setSelectedApp(detail);
        setStatusDraft(detail.status || 'new');
        setAdminNotesDraft(detail.adminNotes || '');
      }
    } catch (err) {
      console.error('Failed to load detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;

    setUpdatingStatus(true);
    setUpdateSuccessMessage('');
    setUpdateErrorMessage('');

    try {
      const updated = await franchiseService.updateFranchiseApplicationStatus(selectedApp.id, {
        status: statusDraft,
        adminNotes: adminNotesDraft,
      });

      setUpdateSuccessMessage('Application status successfully updated.');
      setSelectedApp((prev) => ({
        ...prev,
        ...updated,
        status: statusDraft,
        adminNotes: adminNotesDraft,
      }));

      // Update in table list
      setApplications((prev) =>
        prev.map((item) =>
          item.id === selectedApp.id
            ? { ...item, status: statusDraft, adminNotes: adminNotesDraft }
            : item
        )
      );
    } catch (err) {
      setUpdateErrorMessage(
        err.response?.data?.message || err.message || 'Failed to update application status.'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const columns = [
    {
      header: 'Applicant',
      accessor: 'applicantName',
      cell: ({ row }) => (
        <div>
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {row.applicantName}
          </span>
          <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
            <span className="flex items-center gap-0.5">
              <Phone className="w-3 h-3" />
              {row.phone}
            </span>
            <span>·</span>
            <span className="flex items-center gap-0.5 truncate max-w-[140px]" title={row.email}>
              <Mail className="w-3 h-3" />
              {row.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: 'Target Territory',
      accessor: 'city',
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-primary-container" />
            {row.city}
          </p>
          <p className="text-gray-400 text-[11px] ml-4.5">{row.state || 'India'}</p>
        </div>
      ),
    },
    {
      header: 'Investment & Experience',
      accessor: 'investmentCapacity',
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-medium text-gray-900 dark:text-gray-100">
            {INVESTMENT_LABELS[row.investmentCapacity] || row.investmentCapacity || '₹25 - ₹50 Lakhs'}
          </p>
          <p className="text-gray-500 text-[11px]">
            {EXPERIENCE_LABELS[row.businessExperience] || row.businessExperience || 'Entrepreneur'}
          </p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Applied Date',
      accessor: 'createdAt',
      cell: ({ value }) => (
        <span className="text-xs text-gray-600 dark:text-gray-300">
          {formatDate(value, 'dd MMM yyyy')}
        </span>
      ),
    },
    {
      header: 'Actions',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          className="text-xs h-8"
          onClick={(e) => {
            e.stopPropagation();
            handleRowClick(row);
          }}
        >
          <Eye className="w-3.5 h-3.5 mr-1" />
          <span>Review</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Franchise Territory Applications"
        description="Track, screen, and onboard regional franchise partners expanding the GONGO vehicle rental marketplace into new cities."
      />

      <DataTable
        columns={columns}
        data={applications}
        total={totalCount}
        page={currentPage}
        limit={pageSize}
        onPageChange={setCurrentPage}
        onLimitChange={(newLimit) => {
          setPageSize(newLimit);
          setCurrentPage(1);
        }}
        searchValue={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        isLoading={loading}
        onRowClick={handleRowClick}
        searchPlaceholder="Search by applicant name, city, phone, or email..."
        filterSlot={
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="text-xs bg-white dark:bg-dark-elevated border border-gray-300 dark:border-dark-border rounded-lg px-3 py-2 text-gray-700 dark:text-gray-200"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLoading(true);
                setRefreshTrigger((prev) => prev + 1);
              }}
              title="Refresh applications list"
              className="h-9 px-2.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
          </div>
        }
      />

      {/* Application Detail & Status Management Modal */}
      {selectedApp && (
        <Modal
          isOpen={Boolean(selectedApp)}
          onClose={() => setSelectedApp(null)}
          title="Franchise Partner Application"
          size="lg"
        >
          <div className="space-y-6">
            {detailLoading ? (
              <div className="p-8 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full border-2 border-primary-container border-t-transparent animate-spin" />
              </div>
            ) : (
              <>
                {/* Header Information */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 dark:border-dark-border gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-primary-container" />
                      <span>{selectedApp.applicantName}</span>
                    </h3>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span>{selectedApp.city}, {selectedApp.state || 'India'}</span>
                      <span className="mx-1">·</span>
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>Applied {formatDate(selectedApp.createdAt, 'dd MMM yyyy, hh:mm a')}</span>
                    </p>
                  </div>
                  <Badge status={selectedApp.status} className="self-start sm:self-auto" />
                </div>

                {/* Contact Information & Copy Tools */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        Phone Number
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5">
                        {selectedApp.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(selectedApp.phone, 'phone')}
                      className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-card text-gray-500 transition-colors"
                      title="Copy phone"
                    >
                      {copiedField === 'phone' ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        Email Address
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-0.5 truncate max-w-[180px]" title={selectedApp.email}>
                        {selectedApp.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(selectedApp.email, 'email')}
                      className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-dark-card text-gray-500 transition-colors"
                      title="Copy email"
                    >
                      {copiedField === 'email' ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Business Background & Capacity */}
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Investment Capacity</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mt-0.5">
                        {INVESTMENT_LABELS[selectedApp.investmentCapacity] || selectedApp.investmentCapacity || 'Standard'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Business Experience</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mt-0.5">
                        {EXPERIENCE_LABELS[selectedApp.businessExperience] || selectedApp.businessExperience || 'Entrepreneur'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 font-medium">Applicant Background &amp; Goals</p>
                    <p className="text-xs text-gray-700 dark:text-gray-300 mt-1 whitespace-pre-wrap leading-relaxed bg-white dark:bg-dark-card p-3 rounded-lg border border-gray-200 dark:border-dark-border">
                      {selectedApp.message || 'No additional note provided by the applicant.'}
                    </p>
                  </div>
                </div>

                {/* Status Management & Admin Notes Form */}
                <form
                  onSubmit={handleStatusSubmit}
                  className="p-4 rounded-2xl bg-primary-container/5 border border-primary-container/20 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary-container" />
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-container">
                      Application Status Management
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Application Status
                      </label>
                      <select
                        value={statusDraft}
                        onChange={(e) => setStatusDraft(e.target.value)}
                        className="w-full text-xs h-10 px-3 rounded-lg bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-container focus:outline-none"
                      >
                        <option value="new">New Lead</option>
                        <option value="contacted">Contacted (Call/Email Sent)</option>
                        <option value="in_review">In Review (Evaluating Financials)</option>
                        <option value="approved">Approved (Agreement Issued)</option>
                        <option value="rejected">Rejected (Not Feasible)</option>
                        <option value="closed">Closed / Archived</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Reviewed Timestamp
                      </label>
                      <div className="h-10 px-3 rounded-lg bg-gray-100 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border flex items-center text-xs text-gray-500">
                        {selectedApp.reviewedAt ? formatDate(selectedApp.reviewedAt) : 'Pending Admin Review'}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Internal Admin Notes
                    </label>
                    <textarea
                      rows={3}
                      value={adminNotesDraft}
                      onChange={(e) => setAdminNotesDraft(e.target.value)}
                      placeholder="Add review notes, call logs, financial verification details..."
                      className="w-full text-xs p-3 rounded-lg bg-white dark:bg-dark-card border border-gray-300 dark:border-dark-border text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-container focus:outline-none"
                    />
                  </div>

                  {updateSuccessMessage && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 border border-emerald-200 dark:border-emerald-800/40">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{updateSuccessMessage}</span>
                    </div>
                  )}

                  {updateErrorMessage && (
                    <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 text-xs flex items-center gap-2 border border-red-200 dark:border-red-800/40">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{updateErrorMessage}</span>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-1">
                    <Button
                      type="submit"
                      disabled={updatingStatus}
                      className="text-xs h-9"
                    >
                      {updatingStatus ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                          <span>Updating...</span>
                        </>
                      ) : (
                        <span>Save Status &amp; Notes</span>
                      )}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default FranchiseApplicationsPage;
