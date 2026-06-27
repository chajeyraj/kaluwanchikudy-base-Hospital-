import { useState, useMemo } from 'react';
import { Shield, Download, FileSpreadsheet } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassTable } from '../components/ui/GlassTable';
import { Button } from '../components/ui/Button';
import { FloatingSelect } from '../components/ui/FloatingSelect';
import { FloatingInput } from '../components/ui/FloatingInput';
import { useAudit } from '../context/AuditContext';
import { formatDate, DATE_DISPLAY_CLASS, TIME_DISPLAY_CLASS } from '../data/mockData';
import type { AuditLog, AuditActionType } from '../types';

const ACTION_TYPES: { value: AuditActionType | ''; label: string }[] = [
  { value: '', label: 'All Actions' },
  { value: 'login', label: 'Login' },
  { value: 'logout', label: 'Logout' },
  { value: 'nurse_change', label: 'Change Nurse' },
  { value: 'patient_registration', label: 'Patient Registration' },
  { value: 'appointment_booking', label: 'Appointment Booking' },
  { value: 'appointment_reschedule', label: 'Appointment Reschedule' },
  { value: 'appointment_cancel', label: 'Appointment Cancel' },
  { value: 'attendance_present', label: 'Present Marking' },
  { value: 'attendance_absent', label: 'Absent Marking' },
  { value: 'attendance_cancelled', label: 'Cancelled Marking' },
  { value: 'treatment_start', label: 'Treatment Start' },
  { value: 'treatment_summary', label: 'Treatment Summary' },
  { value: 'treatment_summary_update', label: 'Treatment Summary Updated' },
  { value: 'follow_up', label: 'Follow-up Scheduling' },
  { value: 'visit_completed', label: 'Visit Completed' },
];

export function AuditLogPage() {
  const { logs } = useAudit();
  const [filterNurse, setFilterNurse] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterAction, setFilterAction] = useState<AuditActionType | ''>('');

  const nurseNames = useMemo(
    () => [...new Set(logs.map((l) => l.nurseName))],
    [logs]
  );

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (filterNurse && l.nurseName !== filterNurse) return false;
      if (filterDate && l.date !== filterDate) return false;
      if (filterAction && l.actionType !== filterAction) return false;
      return true;
    });
  }, [logs, filterNurse, filterDate, filterAction]);

  const columns = [
    {
      key: 'id',
      header: 'Log ID',
      render: (row: AuditLog) => (
        <span className="font-mono text-xs">{row.id.slice(0, 12)}...</span>
      ),
    },
    {
      key: 'nurseName',
      header: 'Nurse',
      sortable: true,
      render: (row: AuditLog) => row.nurseName,
    },
    {
      key: 'actionType',
      header: 'Action',
      render: (row: AuditLog) => (
        <span className="capitalize text-xs glass rounded-full px-2 py-0.5">
          {row.actionType.replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      render: (row: AuditLog) => (
        <span className="text-sm">{row.description}</span>
      ),
    },
    {
      key: 'patientName',
      header: 'Patient',
      render: (row: AuditLog) => row.patientName ?? '—',
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (row: AuditLog) => (
        <span className={DATE_DISPLAY_CLASS}>{formatDate(row.date)}</span>
      ),
    },
    {
      key: 'time',
      header: 'Time',
      render: (row: AuditLog) => (
        <span className={TIME_DISPLAY_CLASS}>{row.time}</span>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP',
      render: (row: AuditLog) => (
        <span className="text-xs text-text-secondary">{row.ipAddress}</span>
      ),
    },
    {
      key: 'deviceInfo',
      header: 'Device',
      render: (row: AuditLog) => (
        <span className="text-xs text-text-secondary">{row.deviceInfo}</span>
      ),
    },
  ];

  return (
    <PageTransition>
      <GlassCard className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C853] to-[#2196F3]">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-text-primary">Audit Log System</h3>
            <p className="text-sm text-text-secondary">
              Permanent record of all nurse actions — cannot be modified or deleted
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
            label="Activity Type"
            name="action"
            value={filterAction}
            onChange={(v) => setFilterAction(v as AuditActionType | '')}
            options={ACTION_TYPES.map((a) => ({ value: a.value, label: a.label }))}
          />
          <div className="flex items-end gap-2">
            <Button variant="secondary" className="flex-1">
              <Download className="h-4 w-4" />
              PDF
            </Button>
            <Button variant="secondary" className="flex-1">
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
          </div>
        </div>
      </GlassCard>

      <GlassTable<AuditLog>
        columns={columns}
        data={filtered}
        searchKeys={['nurseName', 'description', 'patientName']}
        searchPlaceholder="Search audit logs..."
      />

      <p className="text-xs text-text-secondary mt-4 text-center">
        Showing {filtered.length} of {logs.length} audit records
      </p>
    </PageTransition>
  );
}
