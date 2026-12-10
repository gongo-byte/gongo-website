import React, { useState, useMemo } from 'react';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { DocumentList } from '../../components/common/DocumentList';
import { BookingStats } from '../../components/bookings/BookingStats';
import { BookingHistoryTable } from '../../components/bookings/BookingHistoryTable';
import {
  User,
  Phone,
  Mail,
  Calendar,
  ShieldCheck,
  FileText,
  Clock,
  ArrowLeft,
  MapPin,
  Car,
} from 'lucide-react';
import { customersService } from '../../services/customers.service';

export function CustomerDetailModal({
  isOpen,
  onClose,
  customer,
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'documents' | 'bookings'
  const [documents, setDocuments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingStats, setBookingStats] = useState({ total: 0, upcoming: 0, active: 0, completed: 0, cancelled: 0, totalSpend: 0 });

  // Reset tab and load real customer documents/bookings
  React.useEffect(() => {
    setActiveTab('overview');
    if (!customer?.id) {
      setDocuments([]);
      setBookings([]);
      return;
    }

    let isMounted = true;
    Promise.all([
      customersService.getCustomerDocuments(customer.id),
      customersService.getCustomerBookings(customer.id),
      customersService.getCustomerStats(customer.id),
    ]).then(([docs, bks, stats]) => {
      if (!isMounted) return;
      setDocuments(Array.isArray(docs) ? docs : []);
      setBookings(Array.isArray(bks) ? bks : []);
      if (stats) setBookingStats(stats);
    }).catch(err => {
      console.error('Error fetching customer details modal:', err);
    });

    return () => { isMounted = false; };
  }, [customer?.id]);

  if (!customer) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-4xl"
      className="max-h-[92vh] flex flex-col"
    >
      <div className="-m-6 flex flex-col max-h-[92vh]">
        {/* Header with Profile & Status */}
        <div className="p-6 border-b border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-elevated/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-full bg-brand-500/10 text-brand-500 font-bold text-lg flex items-center justify-center shrink-0 border border-brand-500/20">
                {customer.name?.charAt(0) || 'C'}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {customer.name}
                  </h2>
                  <Badge status={customer.status} />
                  <Badge status={customer.kycStatus} />
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-300 mt-2 flex-wrap">
                  <span className="flex items-center gap-1 font-mono">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {customer.phone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    {customer.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    Joined: {formatDate(customer.createdAt, 'dd MMM yyyy')}
                  </span>
                  <span className="font-mono text-gray-400">ID: {customer.id}</span>
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[11px] text-gray-400 block">Total Rental Spend</span>
              <span className="text-xl font-bold text-gray-900 dark:text-gray-100 font-mono">
                {formatCurrency(bookingStats.totalSpend)}
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 border-b border-gray-200 dark:border-dark-border -mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'border-brand-500 text-brand-500'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Overview & Stats</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('documents')}
              className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'documents'
                  ? 'border-brand-500 text-brand-500'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Customer Documents ({documents.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'bookings'
                  ? 'border-brand-500 text-brand-500'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Booking History ({bookings.length})</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-gray-50/30 dark:bg-dark-bg/40">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  Customer Booking Overview
                </h4>
                <BookingStats stats={bookingStats} financialLabel="Total Spend" />
              </div>

              {/* Account Information Card */}
              <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl p-5 shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Profile & Verification Summary
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-gray-400 block text-[11px]">Account Status</span>
                    <Badge status={customer.status} className="mt-1" />
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[11px]">DL & KYC Verification</span>
                    <Badge status={customer.kycStatus} className="mt-1" />
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[11px]">Registered City</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100 block mt-1">
                      {customer.city || 'India'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DOCUMENTS */}
          {activeTab === 'documents' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  Customer Identity & License Verification
                </h4>
                <p className="text-xs text-gray-500">
                  Driving License, National Identity Proof, and compliance records for {customer.name}
                </p>
              </div>

              <DocumentList
                documents={documents}
                entityName={customer.name}
                emptyMessage="No verification documents submitted by this customer."
              />
            </div>
          )}

          {/* TAB 3: BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  All Customer Bookings
                </h4>
                <p className="text-xs text-gray-500">
                  History of all vehicle reservations, dates, pickup stations, and payments
                </p>
              </div>

              <BookingStats stats={bookingStats} financialLabel="Total Spend" />

              <BookingHistoryTable
                bookings={bookings}
                hideCustomer={true}
                emptyMessage="This customer has not booked any vehicles yet."
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-dark-border bg-gray-50/70 dark:bg-dark-card flex items-center justify-between text-xs text-gray-500">
          <span>Customer ID: <b className="font-mono">{customer.id}</b></span>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
