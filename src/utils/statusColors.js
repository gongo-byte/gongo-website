export const statusColorMap = {
  // Positive / Active / Verified
  active: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  available: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  idle: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
  verified: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  completed: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  approved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  paid: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  resolved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  returned: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',

  // Pending / Progress / Warning
  pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  requested: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  processing: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  under_review: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  in_review: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  contacted: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  new: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  in_progress: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  pickup_scheduled: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  vehicle_picked: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
  payment_pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  waiting_for_user: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  waiting_for_customer: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  reopened: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  initiated: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20',
  booked: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  confirmed: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  upcoming: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  upcoming_booking: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',

  // Negative / Danger / Blocked
  rejected: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  failed: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  cancelled: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  blocked: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  suspended: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  maintenance: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
  deactivated: 'bg-gray-500/10 text-gray-500 dark:text-gray-400 border-gray-500/20',
  closed: 'bg-gray-500/10 text-gray-500 dark:text-gray-400 border-gray-500/20',
  expired: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
};

export function getStatusBadgeClass(status) {
  const normalized = String(status || '').toLowerCase();
  return statusColorMap[normalized] || 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20';
}
