import React, { useState } from 'react';
import { Modal } from './Modal';
import { Badge } from './Badge';
import { Button } from './Button';
import { formatDate } from '../../utils/formatters';
import {
  FileText,
  Calendar,
  Download,
  ExternalLink,
  Printer,
  AlertTriangle,
  Clock,
  FileCheck,
} from 'lucide-react';

export function DocumentPreviewModal({ isOpen, onClose, document: doc, entityName }) {
  const [iframeError, setIframeError] = useState(false);

  if (!doc) return null;

  const docUrl = doc.documentUrl || doc.downloadUrl || doc.fileUrl || null;
  const storageKey = doc.storageKey || null;

  // Determine file type (PDF vs Image) from MIME type, extension, or storage key
  const isPdf = Boolean(
    doc.fileType === 'pdf' ||
    doc.mimeType === 'application/pdf' ||
    (docUrl && docUrl.toLowerCase().includes('.pdf')) ||
    (storageKey && storageKey.toLowerCase().endsWith('.pdf'))
  );

  const isImage = Boolean(
    doc.fileType === 'image' ||
    (doc.mimeType && doc.mimeType.startsWith('image/')) ||
    (docUrl && /\.(jpg|jpeg|png|webp)($|\?)/i.test(docUrl)) ||
    (storageKey && /\.(jpg|jpeg|png|webp)$/i.test(storageKey))
  );

  const isFileAvailable = Boolean(docUrl && !iframeError);

  const handlePrint = () => {
    if (docUrl) {
      const printWindow = window.open(docUrl, '_blank');
      if (printWindow) {
        printWindow.focus();
      }
    } else {
      window.print();
    }
  };

  const fileName =
    doc.fileName ||
    (storageKey ? storageKey.split('/').pop() : null) ||
    `${doc.documentType || 'document'}.${isPdf ? 'pdf' : 'jpg'}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title="Document Preview"
    >
      <div className="space-y-4">
        {/* Document Metadata Header */}
        <div className="p-4 rounded-xl bg-gray-50 dark:bg-dark-elevated border border-gray-200 dark:border-dark-border space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Document Type
              </span>
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-brand-500" />
                {doc.documentType || doc.documentName || 'Vehicle Document'}
              </h3>
              {entityName && (
                <p className="text-xs text-brand-500 font-medium mt-0.5">
                  Associated Entity: {entityName}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <Badge status={doc.verificationStatus || doc.status} />
            </div>
          </div>

          {/* Real Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-gray-200/60 dark:border-dark-border/60 text-xs">
            <div>
              <span className="text-[11px] text-gray-400 block font-medium">Document Number</span>
              <span className="font-mono font-semibold text-gray-800 dark:text-gray-200">
                {doc.documentNumber && doc.documentNumber !== '—' ? doc.documentNumber : 'Not provided'}
              </span>
            </div>

            <div>
              <span className="text-[11px] text-gray-400 block font-medium">Uploaded Date</span>
              <span className="text-gray-700 dark:text-gray-300 flex items-center gap-1 font-medium">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                {formatDate(doc.uploadedAt, 'dd MMM yyyy')}
              </span>
            </div>

            <div>
              <span className="text-[11px] text-gray-400 block font-medium">Valid Until</span>
              <span className="text-gray-700 dark:text-gray-300 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                {doc.expiresAt || doc.validTill ? formatDate(doc.expiresAt || doc.validTill, 'dd MMM yyyy') : 'Permanent'}
              </span>
            </div>

            <div>
              <span className="text-[11px] text-gray-400 block font-medium">File Name</span>
              <span className="text-gray-700 dark:text-gray-300 truncate block font-mono text-[11px]" title={fileName}>
                {fileName}
              </span>
            </div>
          </div>

          {/* Rejection Note */}
          {doc.rejectionReason && (
            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/30 text-xs border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300">
              <strong className="font-semibold">Rejection Note:</strong> {doc.rejectionReason}
            </div>
          )}
        </div>

        {/* Real Document Viewer Area */}
        <div className="rounded-xl border border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-dark-card overflow-hidden">
          {isFileAvailable && isPdf ? (
            <div className="w-full h-[65vh] bg-white dark:bg-dark-elevated">
              <iframe
                src={docUrl}
                title={doc.documentType || 'Vehicle Document PDF'}
                className="w-full h-full border-0 rounded-xl"
                onError={() => setIframeError(true)}
              />
            </div>
          ) : isFileAvailable && isImage ? (
            <div className="w-full min-h-[420px] max-h-[65vh] p-4 flex items-center justify-center bg-gray-900/5 dark:bg-dark-elevated/40">
              <img
                src={docUrl}
                alt={doc.documentType || 'Vehicle Document'}
                className="max-h-[60vh] w-auto max-w-full object-contain rounded-lg shadow-sm"
                onError={() => setIframeError(true)}
              />
            </div>
          ) : isFileAvailable ? (
            /* Fallback generic document viewer (e.g. PDF embed without extension) */
            <div className="w-full h-[65vh] bg-white dark:bg-dark-elevated">
              <iframe
                src={docUrl}
                title={doc.documentType || 'Vehicle Document'}
                className="w-full h-full border-0 rounded-xl"
                onError={() => setIframeError(true)}
              />
            </div>
          ) : (
            /* No Mock Fallback State */
            <div className="py-14 px-6 text-center">
              <div className="inline-flex p-3 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-3">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                Document file unavailable
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                The actual document file could not be loaded from storage. The file binary may still be pending upload or the storage object is inaccessible.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-gray-100 dark:border-dark-border">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {docUrl && (
              <>
                <a
                  href={docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-dark-elevated hover:bg-gray-200 dark:hover:bg-dark-hover text-gray-700 dark:text-gray-200 transition-colors border border-gray-200 dark:border-dark-border"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in New Tab</span>
                </a>

                <a
                  href={docUrl}
                  download={fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-500 hover:bg-brand-600 text-white transition-colors shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Original</span>
                </a>

                <Button
                  variant="outline"
                  size="sm"
                  icon={Printer}
                  onClick={handlePrint}
                  className="text-xs"
                >
                  Print
                </Button>
              </>
            )}
          </div>

          <Button variant="secondary" size="sm" onClick={onClose} className="text-xs w-full sm:w-auto">
            Close Preview
          </Button>
        </div>
      </div>
    </Modal>
  );
}
