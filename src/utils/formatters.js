import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function formatCurrency(amount, currency = 'INR') {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function formatDate(dateString, pattern = 'dd MMM yyyy, hh:mm a') {
  if (!dateString) return '—';
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
    return format(date, pattern);
  } catch {
    return dateString;
  }
}

export function formatRelativeTime(dateString) {
  if (!dateString) return '—';
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return dateString;
  }
}

export function formatStatusLabel(status) {
  if (!status) return '—';
  const normalized = String(status).toLowerCase();
  if (normalized === 'confirmed' || normalized === 'upcoming' || normalized === 'upcoming_booking') {
    return 'Upcoming Booking';
  }
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}
