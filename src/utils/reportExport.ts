import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Appointment, Patient } from '../types';
import { formatDate, formatTime } from '../data/mockData';
import { getPhn } from './patientId';

export type ReportType =
  | 'clinic_summary'
  | 'blood_summary'
  | 'attendance'
  | 'patients';

export interface ReportFilters {
  dateFrom: string;
  dateTo: string;
  session: string;
}

export interface ReportColumn {
  header: string;
  value: (row: Record<string, unknown>) => string;
}

const STATUS_LABELS: Record<string, string> = {
  scheduled: 'Scheduled',
  present: 'Present',
  absent: 'Absent',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

const REPORT_TITLES: Record<ReportType, string> = {
  clinic_summary: 'Clinic Visit Summary',
  blood_summary: 'Blood Collection Summary',
  attendance: 'Attendance Report',
  patients: 'Patient Report',
};

function inDateRange(date: string, from: string, to: string) {
  return date >= from && date <= to;
}

export function getFilteredAppointments(
  appointments: Appointment[],
  filters: ReportFilters,
  attendanceOnly = false
): Appointment[] {
  return appointments.filter((a) => {
    if (attendanceOnly && !['present', 'absent', 'completed'].includes(a.status)) {
      return false;
    }
    if (!inDateRange(a.date, filters.dateFrom, filters.dateTo)) return false;
    if (filters.session && String(a.session) !== filters.session) return false;
    return true;
  });
}

function appointmentColumns(): ReportColumn[] {
  return [
    { header: 'PHN Number', value: (r) => getPhn(r as unknown as Appointment) },
    { header: 'Clinic No', value: (r) => String(r.clinicNumber ?? '—') },
    { header: 'Type', value: (r) => (r.appointmentType === 'blood' ? 'Blood' : 'Clinic') },
    { header: 'Book Colour', value: (r) => String(r.bookColour ?? '') },
    { header: 'Queue', value: (r) => String(r.queueNumber ?? '—') },
    { header: 'Patient', value: (r) => String(r.patientName ?? '') },
    { header: 'Date', value: (r) => formatDate(String(r.date ?? '')) },
    { header: 'Time', value: (r) => formatTime(String(r.time ?? '')) },
    {
      header: 'Status',
      value: (r) => STATUS_LABELS[String(r.status ?? '')] ?? String(r.status ?? ''),
    },
  ];
}

export function getReportRows(
  reportType: ReportType,
  appointments: Appointment[],
  patients: Patient[],
  filters: ReportFilters
): { columns: ReportColumn[]; rows: Record<string, unknown>[] } {
  if (reportType === 'patients') {
    return {
      columns: [
        { header: 'Name', value: (r) => String(r.name ?? '') },
        { header: 'PHN Number', value: (r) => getPhn(r as unknown as Patient) },
        { header: 'Clinic Number', value: (r) => String(r.clinicNumber ?? '') },
        { header: 'DOB', value: (r) => formatDate(String(r.dateOfBirth ?? '')) },
        { header: 'Contact', value: (r) => String(r.phone ?? '') },
        { header: 'Address', value: (r) => String(r.address ?? '') },
        {
          header: 'Diseases',
          value: (r) => ((r.diseaseCategories as string[]) ?? []).join(', ') || '—',
        },
      ],
      rows: patients as unknown as Record<string, unknown>[],
    };
  }

  let data = getFilteredAppointments(
    appointments,
    filters,
    reportType === 'attendance'
  );

  if (reportType === 'clinic_summary') {
    data = data.filter((a) => a.appointmentType === 'clinic');
  } else if (reportType === 'blood_summary') {
    data = data.filter((a) => a.appointmentType === 'blood');
  }

  return {
    columns: appointmentColumns(),
    rows: data as unknown as Record<string, unknown>[],
  };
}

function buildFilename(reportType: ReportType, ext: string) {
  const stamp = new Date().toISOString().slice(0, 10);
  return `hcams-${reportType}-report-${stamp}.${ext}`;
}

export function exportReportPdf(
  reportType: ReportType,
  appointments: Appointment[],
  patients: Patient[],
  filters: ReportFilters
) {
  const { columns, rows } = getReportRows(reportType, appointments, patients, filters);
  const title = REPORT_TITLES[reportType];

  const doc = new jsPDF({ orientation: rows.length > 8 ? 'landscape' : 'portrait' });
  doc.setFontSize(16);
  doc.text('Kaluwanchikudy Base Hospital', 14, 16);
  doc.setFontSize(12);
  doc.text(title, 14, 24);

  const meta =
    reportType === 'patients'
      ? `Generated: ${formatDate(new Date().toISOString().slice(0, 10))}`
      : `Period: ${formatDate(filters.dateFrom)} – ${formatDate(filters.dateTo)}${
          filters.session ? ` · Slot ${filters.session}` : ''
        }`;

  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(meta, 14, 30);
  doc.setTextColor(0);

  autoTable(doc, {
    startY: 36,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => c.value(row))),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [33, 150, 243] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
  });

  doc.save(buildFilename(reportType, 'pdf'));
}

export function exportReportExcel(
  reportType: ReportType,
  appointments: Appointment[],
  patients: Patient[],
  filters: ReportFilters
) {
  const { columns, rows } = getReportRows(reportType, appointments, patients, filters);
  const title = REPORT_TITLES[reportType];

  const sheetData: string[][] = [
    ['Kaluwanchikudy Base Hospital'],
    [title],
    [
      reportType === 'patients'
        ? `Generated: ${formatDate(new Date().toISOString().slice(0, 10))}`
        : `Period: ${formatDate(filters.dateFrom)} – ${formatDate(filters.dateTo)}`,
    ],
    [],
    columns.map((c) => c.header),
    ...rows.map((row) => columns.map((c) => c.value(row))),
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  worksheet['!cols'] = columns.map((c) => ({
    wch: Math.max(c.header.length, 14),
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, title.slice(0, 31));
  XLSX.writeFile(workbook, buildFilename(reportType, 'xlsx'));
}
