import { clsx } from 'clsx';
import type { AppointmentStatus } from '../../types';

const statusConfig: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  scheduled: {
    label: 'Scheduled',
    className: 'bg-blue-500/15 text-blue-600 border-blue-500/30',
  },
  present: {
    label: 'Present',
    className: 'bg-green-500/15 text-green-600 border-green-500/30',
  },
  absent: {
    label: 'Absent',
    className: 'bg-red-500/15 text-red-600 border-red-500/30',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  },
  completed: {
    label: 'Completed',
    className: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  },
};

interface StatusBadgeProps {
  status: AppointmentStatus | string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config =
    statusConfig[status as AppointmentStatus] ?? {
      label: status,
      className: 'bg-gray-500/15 text-gray-600 border-gray-500/30',
    };

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border font-medium capitalize',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs',
        config.className
      )}
    >
      {config.label}
    </span>
  );
}
