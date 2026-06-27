import { motion } from 'framer-motion';
import {
  UserPlus,
  CalendarPlus,
  CheckCircle,
  FileText,
  RefreshCw,
  CalendarClock,
} from 'lucide-react';
import type { TimelineEvent } from '../../types';
import { formatDate, DATE_DISPLAY_CLASS } from '../../data/mockData';
import { StatusBadge } from './StatusBadge';
import { GlassCard } from './GlassCard';

const iconMap = {
  registration: UserPlus,
  appointment_booked: CalendarPlus,
  appointment_rescheduled: CalendarClock,
  present_marked: CheckCircle,
  treatment_summary: FileText,
  followup_scheduled: RefreshCw,
};

const colorMap = {
  registration: 'from-green-500 to-emerald-400',
  appointment_booked: 'from-blue-500 to-cyan-400',
  appointment_rescheduled: 'from-orange-500 to-amber-400',
  present_marked: 'from-teal-500 to-green-400',
  treatment_summary: 'from-indigo-500 to-blue-400',
  followup_scheduled: 'from-amber-500 to-orange-400',
};

interface TimelineProps {
  events: TimelineEvent[];
}

export function Timeline({ events }: TimelineProps) {
  return (
    <div className="relative pl-8">
      <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#00C853] via-[#2196F3] to-[#4B7BEC] opacity-40" />

      {events.map((event, i) => {
        const Icon = iconMap[event.type];
        const gradient = colorMap[event.type];

        return (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="relative mb-5 last:mb-0"
          >
            <motion.div
              whileHover={{ scale: 1.15 }}
              className={`absolute -left-8 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${gradient} shadow-lg ring-4 ring-white/20`}
            >
              <Icon className="h-4 w-4 text-white" />
            </motion.div>

            <GlassCard className="ml-4 !p-4 hover:!shadow-lg transition-shadow">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-text-primary">{event.title}</h4>
                  <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                    {event.description}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {event.status && (
                    <StatusBadge status={event.status} size="sm" />
                  )}
                  <span className={`text-xs text-text-secondary ${DATE_DISPLAY_CLASS}`}>
                    {formatDate(event.date)}
                  </span>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        );
      })}
    </div>
  );
}
