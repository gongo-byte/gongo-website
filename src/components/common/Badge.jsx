import React from 'react';
import { cn } from '../../utils/cn';
import { getStatusBadgeClass } from '../../utils/statusColors';
import { formatStatusLabel } from '../../utils/formatters';

export function Badge({ status, label, className }) {
  const displayLabel = label || formatStatusLabel(status);
  const colorClass = getStatusBadgeClass(status);
  const normalized = String(displayLabel || '').trim().toLowerCase();
  const isUpcomingBooking = normalized === 'upcoming booking' || normalized === 'upcoming\nbooking';

  if (isUpcomingBooking || String(displayLabel).includes('\n')) {
    const lines = isUpcomingBooking ? ['Upcoming', 'Booking'] : String(displayLabel).split('\n');
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[9.5px] font-semibold border uppercase tracking-wider',
          colorClass,
          className
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75 shrink-0" />
        <span className="flex flex-col text-[9.5px] leading-[1.15] text-left">
          {lines.map((line, i) => (
            <span key={i}>{line}</span>
          ))}
        </span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider',
        colorClass,
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
      {displayLabel}
    </span>
  );
}
