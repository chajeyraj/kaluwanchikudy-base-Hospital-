import { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingInput';
import { FloatingSelect } from '../components/ui/FloatingSelect';
import { GlassTable } from '../components/ui/GlassTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SESSIONS, formatDate, formatTime, DATE_DISPLAY_CLASS, TIME_DISPLAY_CLASS } from '../data/mockData';
import { BOOK_COLOUR_STYLES, DISEASE_CATEGORIES } from '../data/clinicConfig';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import {
  exportReportExcel,
  exportReportPdf,
  getFilteredAppointments,
  type ReportType,
} from '../utils/reportExport';
import { getPhn } from '../utils/patientId';
import type { Appointment, Patient } from '../types';

export function ReportsPage() {
  const {
    appointments,
    patients,
    getClinicVisitStats,
    getBloodCollectionStats,
  } = useClinic();
  const { showToast } = useToast();
  const [reportType, setReportType] = useState<ReportType>('clinic_summary');
  const [dateFrom, setDateFrom] = useState('2026-06-01');
  const [dateTo, setDateTo] = useState('2026-06-12');
  const [session, setSession] = useState('');
  const [exporting, setExporting] = useState<'pdf' | 'excel' | null>(null);

  const filters = useMemo(
    () => ({ dateFrom, dateTo, session }),
    [dateFrom, dateTo, session]
  );

  const clinicAppts = useMemo(
    () =>
      getFilteredAppointments(appointments, filters, false).filter(
        (a) => a.appointmentType === 'clinic'
      ),
    [appointments, filters]
  );

  const bloodAppts = useMemo(
    () =>
      getFilteredAppointments(appointments, filters, false).filter(
        (a) => a.appointmentType === 'blood'
      ),
    [appointments, filters]
  );

  const filteredAttendance = useMemo(
    () => getFilteredAppointments(appointments, filters, true),
    [appointments, filters]
  );

  const clinicStats = getClinicVisitStats(dateFrom, dateTo);
  const bloodStats = getBloodCollectionStats(dateFrom, dateTo);

  const reportTypes = [
    { id: 'clinic_summary' as const, label: 'Clinic Visit Summary' },
    { id: 'blood_summary' as const, label: 'Blood Collection Summary' },
    { id: 'attendance' as const, label: 'Attendance Report' },
    { id: 'patients' as const, label: 'Patient Report' },
  ];

  const appointmentColumns = [
    {
      key: 'phnNo',
      header: 'PHN',
      render: (row: Appointment) => (
        <span className="font-mono text-xs text-[#2196F3]">{getPhn(row)}</span>
      ),
    },
    {
      key: 'appointmentType',
      header: 'Type',
      render: (row: Appointment) => (row.appointmentType === 'blood' ? 'Blood' : 'Clinic'),
    },
    {
      key: 'bookColour',
      header: 'Book',
      render: (row: Appointment) => (
        <span className={`text-xs px-2 py-0.5 rounded-full border ${BOOK_COLOUR_STYLES[row.bookColour]}`}>
          {row.bookColour}
        </span>
      ),
    },
    { key: 'queueNumber', header: 'Queue', render: (row: Appointment) => row.queueNumber ?? '—' },
    { key: 'patientName', header: 'Patient', render: (row: Appointment) => row.patientName },
    { key: 'date', header: 'Date', render: (row: Appointment) => (
      <span className={DATE_DISPLAY_CLASS}>{formatDate(row.date)}</span>
    ) },
    { key: 'time', header: 'Time', render: (row: Appointment) => (
      <span className={TIME_DISPLAY_CLASS}>{formatTime(row.time)}</span>
    ) },
    { key: 'status', header: 'Status', render: (row: Appointment) => <StatusBadge status={row.status} /> },
  ];

  const handleExportPdf = async () => {
    setExporting('pdf');
    try {
      exportReportPdf(reportType, appointments, patients, filters);
      showToast('PDF exported successfully');
    } catch {
      showToast('Failed to export PDF', 'error');
    } finally {
      setExporting(null);
    }
  };

  const handleExportExcel = async () => {
    setExporting('excel');
    try {
      exportReportExcel(reportType, appointments, patients, filters);
      showToast('Excel exported successfully');
    } catch {
      showToast('Failed to export Excel', 'error');
    } finally {
      setExporting(null);
    }
  };

  const tableData =
    reportType === 'clinic_summary'
      ? clinicAppts
      : reportType === 'blood_summary'
        ? bloodAppts
        : reportType === 'attendance'
          ? filteredAttendance
          : [];

  return (
    <PageTransition instant>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <GlassCard className="lg:col-span-1">
          <h3 className="font-semibold text-text-primary mb-4">Report Type</h3>
          <div className="space-y-2">
            {reportTypes.map((rt) => (
              <button
                key={rt.id}
                onClick={() => setReportType(rt.id)}
                className={`w-full text-left rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  reportType === rt.id
                    ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-lg'
                    : 'glass hover:bg-white/15 text-text-primary'
                }`}
              >
                {rt.label}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            <FloatingInput label="Date From" name="dateFrom" type="date" value={dateFrom} onChange={setDateFrom} />
            <FloatingInput label="Date To" name="dateTo" type="date" value={dateTo} onChange={setDateTo} />
            {(reportType === 'clinic_summary' || reportType === 'attendance') && (
              <FloatingSelect
                label="Book Colour Slot"
                name="session"
                value={session}
                onChange={setSession}
                options={[
                  { value: '', label: 'All Slots' },
                  ...SESSIONS.map((s) => ({ value: String(s.id), label: s.label })),
                ]}
              />
            )}
            <p className="text-xs text-text-secondary">
              Period:{' '}
              <span className={DATE_DISPLAY_CLASS}>{formatDate(dateFrom)}</span>
              {' – '}
              <span className={DATE_DISPLAY_CLASS}>{formatDate(dateTo)}</span>
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            <Button className="w-full" onClick={handleExportPdf} loading={exporting === 'pdf'} disabled={exporting !== null}>
              <FileDown className="h-4 w-4" /> Export PDF
            </Button>
            <Button variant="secondary" className="w-full" onClick={handleExportExcel} loading={exporting === 'excel'} disabled={exporting !== null}>
              <FileSpreadsheet className="h-4 w-4" /> Export Excel
            </Button>
          </div>
        </GlassCard>

        <div className="lg:col-span-3">
          {(reportType === 'clinic_summary' || reportType === 'blood_summary') && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {reportType === 'clinic_summary' ? (
                <>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Clinics Held</p><p className="text-2xl font-bold">{clinicStats.clinicsHeld}</p></GlassCard>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Unique Dates</p><p className="text-2xl font-bold">{clinicStats.uniqueDates}</p></GlassCard>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Total Visits</p><p className="text-2xl font-bold">{clinicStats.totalVisits}</p></GlassCard>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Attended</p><p className="text-2xl font-bold">{clinicStats.attendedPatients}</p></GlassCard>
                </>
              ) : (
                <>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Collection Days</p><p className="text-2xl font-bold">{bloodStats.collectionDays}</p></GlassCard>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Unique Dates</p><p className="text-2xl font-bold">{bloodStats.uniqueDates}</p></GlassCard>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Total Patients</p><p className="text-2xl font-bold">{bloodStats.totalPatients}</p></GlassCard>
                  <GlassCard className="!p-4"><p className="text-xs text-text-secondary">Attended</p><p className="text-2xl font-bold">{bloodStats.attendedPatients}</p></GlassCard>
                </>
              )}
            </div>
          )}

          {reportType === 'clinic_summary' && Object.keys(clinicStats.diseaseCounts).length > 0 && (
            <GlassCard className="mb-6">
              <h3 className="font-semibold text-text-primary mb-3">Disease-wise Statistics</h3>
              <p className="text-xs text-text-secondary mb-4">
                Attended clinic visits by disease category in selected period
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {DISEASE_CATEGORIES.filter(({ id }) => clinicStats.diseaseCounts[id]).map(({ id, label }) => (
                  <div key={id} className="glass rounded-xl px-4 py-3">
                    <p className="text-xs text-text-secondary truncate" title={label}>{label}</p>
                    <p className="text-xl font-bold mt-1">{clinicStats.diseaseCounts[id]}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {reportType === 'clinic_summary' && Object.keys(clinicStats.diseaseCounts).length === 0 && (
            <GlassCard className="mb-6">
              <h3 className="font-semibold text-text-primary mb-2">Disease-wise Statistics</h3>
              <p className="text-sm text-text-secondary">No attended clinic visits with disease categories in this period.</p>
            </GlassCard>
          )}

          {reportType === 'patients' ? (
            <GlassTable<Patient>
              columns={[
                { key: 'name', header: 'Name', render: (row) => String(row.name) },
                { key: 'phnNo', header: 'PHN Number', render: (row) => getPhn(row) },
                { key: 'clinicNumber', header: 'Clinic Number', render: (row) => String(row.clinicNumber) },
                { key: 'phone', header: 'Contact', render: (row) => String(row.phone) },
                {
                  key: 'diseaseCategories',
                  header: 'Diseases',
                  render: (row) => row.diseaseCategories?.join(', ') || '—',
                },
              ]}
              data={patients}
              searchKeys={['name', 'phnNo', 'clinicNumber', 'phone']}
              searchPlaceholder="Search patients..."
            />
          ) : (
            <GlassTable<Appointment>
              columns={appointmentColumns}
              data={tableData}
              searchKeys={['patientName', 'phnNo', 'clinicNumber']}
              searchPlaceholder="Filter report..."
            />
          )}
        </div>
      </div>
    </PageTransition>
  );
}
