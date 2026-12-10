import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatters';
import { Star, EyeOff, ShieldCheck } from 'lucide-react';
import { marketplaceService } from '../../services/marketplace.service';

export function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    review: null,
    action: null,
  });

  useEffect(() => {
    let isMounted = true;
    marketplaceService.getReviews()
      .then((data) => {
        if (isMounted) {
          setReviews(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (isMounted) setReviews([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const handleConfirmAction = async (reason) => {
    const { review, action } = confirmDialog;
    if (!review) return;

    const newStatus = action === 'hide' ? 'hidden' : 'active';
    await marketplaceService.updateReviewStatus(review.id, newStatus);

    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === review.id) {
          return {
            ...r,
            status: newStatus,
          };
        }
        return r;
      })
    );

    setConfirmDialog({ isOpen: false, review: null, action: null });
  };

  const columns = [
    {
      header: 'Customer & Vehicle',
      accessor: 'customerName',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-gray-900 dark:text-gray-100">{row.customerName}</p>
          <p className="text-xs text-brand-500 font-medium">{row.vehicleName}</p>
          <p className="text-[10px] text-gray-400">Partner: {row.partnerName}</p>
        </div>
      ),
    },
    {
      header: 'Rating',
      accessor: 'rating',
      cell: ({ value }) => (
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${
                i < value ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'
              }`}
            />
          ))}
          <span className="ml-1 text-xs font-bold text-gray-900 dark:text-gray-100">{value}.0</span>
        </div>
      ),
    },
    {
      header: 'Review Feedback',
      accessor: 'reviewText',
      cell: ({ value }) => (
        <p className="text-xs text-gray-700 dark:text-gray-300 max-w-[320px] line-clamp-2">
          "{value}"
        </p>
      ),
    },
    {
      header: 'Posted Date',
      accessor: 'createdAt',
      cell: ({ value }) => formatDate(value, 'dd MMM yyyy'),
    },
    {
      header: 'Moderation Status',
      accessor: 'status',
      cell: ({ value }) => <Badge status={value} />,
    },
    {
      header: 'Moderate',
      key: 'actions',
      align: 'right',
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1.5">
          {row.status !== 'hidden' ? (
            <Button
              size="sm"
              variant="outline"
              icon={EyeOff}
              className="text-xs text-rose-600 hover:text-rose-700"
              onClick={() =>
                setConfirmDialog({
                  isOpen: true,
                  review: row,
                  action: 'hide',
                })
              }
            >
              Hide
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              icon={ShieldCheck}
              className="text-xs text-emerald-600 hover:text-emerald-700"
              onClick={() =>
                setConfirmDialog({
                  isOpen: true,
                  review: row,
                  action: 'restore',
                })
              }
            >
              Restore
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Reviews & Moderation"
        description="Monitor customer feedback and ratings. Administrators may hide abusive or policy-violating comments with audit logging."
      />

      <DataTable
        columns={columns}
        data={reviews}
        total={reviews.length}
        page={1}
        limit={10}
        loading={loading}
        searchPlaceholder="Search customer, vehicle or review text..."
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, review: null, action: null })}
        onConfirm={handleConfirmAction}
        title={`${confirmDialog.action === 'hide' ? 'Hide' : 'Restore'} Customer Review`}
        message={`Confirm moderation action on review by ${confirmDialog.review?.customerName}. Ratings cannot be manipulated.`}
        requireReason={confirmDialog.action === 'hide'}
        reasonPlaceholder="e.g. Hate speech, abusive language or spam commercial content..."
        variant={confirmDialog.action === 'hide' ? 'danger' : 'primary'}
        confirmLabel={confirmDialog.action === 'hide' ? 'Hide Review' : 'Restore Review'}
      />
    </div>
  );
}
