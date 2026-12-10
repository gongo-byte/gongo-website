import React from 'react';
import { formatCurrency } from '../../utils/formatters';
import { Calendar, Clock, CheckCircle2, XCircle, IndianRupee, Activity } from 'lucide-react';

export function BookingStats({
  stats = {
    total: 0,
    upcoming: 0,
    active: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0,
    totalSpend: 0,
  },
  financialLabel = 'Total Revenue',
}) {
  const financialValue = stats.revenue !== undefined ? stats.revenue : stats.totalSpend || 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {/* Total Bookings */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border">
        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block">
          Total Bookings
        </span>
        <span className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1 block">
          {stats.total}
        </span>
      </div>

      {/* Upcoming Bookings */}
      <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40">
        <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 block">
          Upcoming
        </span>
        <span className="text-xl font-bold text-blue-700 dark:text-blue-300 mt-1 block">
          {stats.upcoming}
        </span>
      </div>

      {/* Active Booking */}
      <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
        <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 block">
          Active / In Progress
        </span>
        <span className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1 block">
          {stats.active}
        </span>
      </div>

      {/* Completed Bookings */}
      <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40">
        <span className="text-[11px] font-medium text-purple-600 dark:text-purple-400 block">
          Completed
        </span>
        <span className="text-xl font-bold text-purple-700 dark:text-purple-300 mt-1 block">
          {stats.completed}
        </span>
      </div>

      {/* Cancelled Bookings */}
      <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40">
        <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 block">
          Cancelled
        </span>
        <span className="text-xl font-bold text-rose-700 dark:text-rose-300 mt-1 block">
          {stats.cancelled}
        </span>
      </div>

      {/* Financial Total (Revenue / Spend) */}
      <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 col-span-2 sm:col-span-1">
        <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 block">
          {financialLabel}
        </span>
        <span className="text-xl font-bold text-amber-800 dark:text-amber-300 mt-1 block font-mono">
          {formatCurrency(financialValue)}
        </span>
      </div>
    </div>
  );
}
