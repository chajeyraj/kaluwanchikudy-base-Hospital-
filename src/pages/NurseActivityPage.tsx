import { useState, useMemo } from 'react';
import {
  Activity,
  Clock,
  Users,
  Download,
} from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { StatCard } from '../components/ui/StatCard';
import { Button } from '../components/ui/Button';
import { FloatingSelect } from '../components/ui/FloatingSelect';
import { FloatingInput } from '../components/ui/FloatingInput';
import { useAudit } from '../context/AuditContext';
import { formatDateTime, DATE_DISPLAY_CLASS } from '../data/mockData';
import type { AuditActionType } from '../types';

const ACTION_LABELS: Record<AuditActionType, string> = {
  login: 'Login',
  logout: 'Logout',
  nurse_change: 'Change Nurse',
  patient_registration: 'Registration',
  appointment_booking: 'Booking',
  appointment_reschedule: 'Reschedule',
  appointment_cancel: 'Cancellation',
  attendance_present: 'Present',
  attendance_absent: 'Absent',
  attendance_cancelled: 'Cancelled',
  treatment_start: 'Treatment Start',
  treatment_summary: 'Treatment Summary',
  treatment_summary_update: 'Treatment Summary Updated',
  follow_up: 'Follow-up',
  visit_completed: 'Visit Completed',
  profile_update: 'Profile Update',
  template_create: 'Template Created',
  template_update: 'Template Updated',
};

export function NurseActivityPage() {
  const { logs, sessions, getNurseStats, getTimeline } = useAudit();
  const [filterNurse, setFilterNurse] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterAction, setFilterAction] = useState('');

  const nurseNames = useMemo(
    () => [...new Set(logs.map((l) => l.nurseName))],
    [logs]
  );

  const stats = getNurseStats();
  const timeline = getTimeline({
    nurseName: filterNurse || undefined,
    date: filterDate || undefined,
    actionType: (filterAction as AuditActionType) || undefined,
  });

  const totalSessions = sessions.length;
  const activeToday = sessions.filter(
    (s) => s.loginDate === new Date().toISOString().split('T')[0] && !s.logoutTime
  ).length;

  return (
    <PageTransition>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard
          title="Total Audit Logs"
          value={logs.length}
          icon={Activity}
          gradient="from-[#2196F3] to-[#4B7BEC]"
        />
        <StatCard
          title="Nurse Sessions"
          value={totalSessions}
          icon={Clock}
          gradient="from-[#00C853] to-[#4CAF50]"
        />
        <StatCard
          title="Active Nurses Today"
          value={activeToday}
          icon={Users}
          gradient="from-[#4B7BEC] to-[#2196F3]"
        />
        <StatCard
          title="Tracked Nurses"
          value={stats.length}
          icon={Users}
          gradient="from-[#00C853] to-[#2196F3]"
        />
      </div>

      {/* Per-nurse performance */}
      <GlassCard className="mb-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Nurse Performance Statistics
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-white/20">
                {[
                  'Nurse',
                  'Registered',
                  'Bookings',
                  'Reschedules',
                  'Present',
                  'Treatments',
                  'Follow-ups',
                  'Hours',
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2 text-left text-xs font-semibold uppercase text-text-secondary"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.map((s) => (
                <tr
                  key={s.nurseName}
                  className="border-b border-white/10 hover:bg-white/5"
                >
                  <td className="px-3 py-3 text-sm font-medium">{s.nurseName}</td>
                  <td className="px-3 py-3 text-sm">{s.patientsRegistered}</td>
                  <td className="px-3 py-3 text-sm">{s.appointmentsBooked}</td>
                  <td className="px-3 py-3 text-sm">{s.reschedules}</td>
                  <td className="px-3 py-3 text-sm">{s.presentMarkings}</td>
                  <td className="px-3 py-3 text-sm">{s.treatmentSummaries}</td>
                  <td className="px-3 py-3 text-sm">{s.followUpsScheduled}</td>
                  <td className="px-3 py-3 text-sm font-medium text-primary-blue">
                    {s.totalWorkingHours.toFixed(1)}h
                  </td>
                </tr>
              ))}
              {stats.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-8 text-center text-text-secondary">
                    No nurse activity recorded yet. Nurses will appear here after login.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Activity timeline */}
      <GlassCard>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-text-primary">
              Activity Timeline
            </h3>
            <p className="text-sm text-text-secondary mt-1">
              Live feed of all nurse actions
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <FloatingSelect
              label="Nurse"
              name="nurse"
              value={filterNurse}
              onChange={setFilterNurse}
              options={[
                { value: '', label: 'All Nurses' },
                ...nurseNames.map((n) => ({ value: n, label: n })),
              ]}
            />
            <FloatingInput
              label="Date"
              name="date"
              type="date"
              value={filterDate}
              onChange={setFilterDate}
            />
            <FloatingSelect
              label="Activity"
              name="action"
              value={filterAction}
              onChange={setFilterAction}
              options={[
                { value: '', label: 'All Activities' },
                ...Object.entries(ACTION_LABELS).map(([k, v]) => ({
                  value: k,
                  label: v,
                })),
              ]}
            />
            <Button variant="secondary" size="sm">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        <div className="relative pl-6 space-y-4 max-h-[500px] overflow-y-auto">
          <div className="absolute left-[7px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#00C853] to-[#2196F3] opacity-30" />
          {timeline.map((log) => (
            <div key={log.id} className="relative flex gap-4">
              <div className="absolute -left-6 top-1 h-3 w-3 rounded-full bg-gradient-to-br from-[#00C853] to-[#2196F3] ring-4 ring-white/20" />
              <div className="glass rounded-xl px-4 py-3 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-text-primary">
                    <span className="font-semibold text-primary-blue">
                      {log.time}
                    </span>
                    {' — '}
                    {log.description}
                  </p>
                  <span className="text-[10px] uppercase tracking-wide text-text-secondary glass rounded-full px-2 py-0.5">
                    {ACTION_LABELS[log.actionType]}
                  </span>
                </div>
                <p className="text-xs text-text-secondary mt-1">
                  {log.nurseName} · {log.date} · {log.deviceInfo}
                </p>
              </div>
            </div>
          ))}
          {timeline.length === 0 && (
            <p className="text-center text-text-secondary py-8">
              No activity found for selected filters
            </p>
          )}
        </div>
      </GlassCard>

      {/* Session records */}
      <GlassCard className="mt-8">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Nurse Session Records
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-white/20">
                {[
                  'Nurse',
                  'Login',
                  'Logout',
                  'Hours',
                  'Bookings',
                  'Present',
                  'Summaries',
                  'Device',
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2 text-left text-xs font-semibold uppercase text-text-secondary"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sessions.slice(0, 50).map((s) => (
                <tr key={s.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="px-3 py-3 text-sm font-medium">{s.nurseName}</td>
                  <td className="px-3 py-3 text-sm">
                    <span className={DATE_DISPLAY_CLASS}>{formatDateTime(s.loginTime)}</span>
                  </td>
                  <td className="px-3 py-3 text-sm">
                    {s.logoutTime
                      ? formatDateTime(s.logoutTime)
                      : 'Active'}
                  </td>
                  <td className="px-3 py-3 text-sm font-medium text-primary-blue">
                    {s.totalHours != null ? `${s.totalHours.toFixed(1)}h` : '—'}
                  </td>
                  <td className="px-3 py-3 text-sm">{s.appointmentsBooked ?? '—'}</td>
                  <td className="px-3 py-3 text-sm">{s.presentMarkCount ?? '—'}</td>
                  <td className="px-3 py-3 text-sm">{s.treatmentSummariesAdded ?? '—'}</td>
                  <td className="px-3 py-3 text-sm text-text-secondary">{s.deviceInfo}</td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-8 text-center text-text-secondary">
                    No nurse sessions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </PageTransition>
  );
}
