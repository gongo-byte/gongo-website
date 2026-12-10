import React, { useState, useMemo } from 'react';
import { Badge } from './Badge';
import { Button } from './Button';
import { Input } from './Input';
import { formatDate } from '../../utils/formatters';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import {
  FileText,
  Search,
  Calendar,
  Clock,
  Eye,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export function DocumentList({
  documents = [],
  entityName = '',
  categories = null, // e.g. ['All', 'Identity', 'Business', 'Address', 'Bank']
  emptyMessage = 'No documents uploaded for this record.',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewDoc, setPreviewDoc] = useState(null);

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      // Category filter
      if (categories && selectedCategory !== 'All') {
        if (doc.category && doc.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // Search filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        doc.documentType?.toLowerCase().includes(q) ||
        doc.documentName?.toLowerCase().includes(q) ||
        doc.documentNumber?.toLowerCase().includes(q) ||
        doc.verificationStatus?.toLowerCase().includes(q) ||
        doc.status?.toLowerCase().includes(q) ||
        doc.issuedBy?.toLowerCase().includes(q) ||
        doc.category?.toLowerCase().includes(q)
      );
    });
  }, [documents, selectedCategory, categories, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Search & Category Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search documents by type, number, status..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={Search}
            className="text-xs py-1.5 bg-gray-50 dark:bg-dark-elevated"
          />
        </div>

        {categories && categories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors whitespace-nowrap ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/20'
                    : 'bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-hover'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Document List */}
      {filteredDocs.length === 0 ? (
        <div className="text-center py-8 bg-gray-50/50 dark:bg-dark-card/50 border border-dashed border-gray-300 dark:border-dark-border rounded-xl p-6">
          <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2 opacity-60" />
          <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
            No matching documents
          </p>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {searchQuery || (categories && selectedCategory !== 'All')
              ? 'Try adjusting your search query or category filter.'
              : emptyMessage}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-4 shadow-sm hover:border-brand-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h5 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                    {doc.documentType || doc.documentName || 'Document'}
                  </h5>
                  {doc.category && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-elevated text-gray-600 dark:text-gray-300">
                      {doc.category}
                    </span>
                  )}
                  <Badge status={doc.verificationStatus || doc.status} />
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                  {doc.documentNumber && doc.documentNumber !== '—' && (
                    <span className="font-mono text-[11px] text-gray-700 dark:text-gray-300 font-medium">
                      No: {doc.documentNumber}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    Uploaded: {formatDate(doc.uploadedAt || doc.createdAt, 'dd MMM yyyy')}
                  </span>
                  {(doc.expiresAt || doc.validTill) && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      Expires: {formatDate(doc.expiresAt || doc.validTill, 'dd MMM yyyy')}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <Button
                  size="sm"
                  variant="outline"
                  icon={Eye}
                  onClick={() => setPreviewDoc(doc)}
                  className="text-xs py-1 px-3"
                >
                  {doc.verificationStatus === 'under_review' || doc.verificationStatus === 'pending'
                    ? 'Review'
                    : 'View'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document Preview Modal */}
      <DocumentPreviewModal
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        document={previewDoc}
        entityName={entityName}
      />
    </div>
  );
}
