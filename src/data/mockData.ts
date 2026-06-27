import type {
  Appointment,
  DashboardStats,
  FollowUpAppointment,
  Patient,
  SessionConfig,
  TimelineEvent,
  DynamicTreatmentSummary,
  RescheduleRecord,
} from '../types';
import { COLOUR_SLOTS, CLINIC_TIME_SLOTS } from './clinicConfig';
import {
  formatDate,
  formatTime,
  formatDateTime,
  formatSessionTime,
  formatClockTime,
  DATE_DISPLAY_CLASS,
  TIME_DISPLAY_CLASS,
  toIsoDate,
} from '../utils/dateFormat';

export {
  formatDate,
  formatTime,
  formatDateTime,
  formatSessionTime,
  formatClockTime,
  DATE_DISPLAY_CLASS,
  TIME_DISPLAY_CLASS,
  toIsoDate,
};

export { COLOUR_SLOTS, CLINIC_TIME_SLOTS, BLOOD_TIME_SLOTS, DISEASE_CATEGORIES, BOOK_COLOUR_STYLES } from './clinicConfig';

/** Legacy alias — colour-based clinic sessions */
export const SESSIONS: SessionConfig[] = COLOUR_SLOTS.map((s) => ({
  id: s.id,
  label: `${s.bookColour} · ${s.label}`,
  startTime: s.startTime,
  endTime: s.endTime,
  maxPatients: CLINIC_TIME_SLOTS[s.id]?.length ?? 4,
}));

export const TIME_SLOTS = CLINIC_TIME_SLOTS;

export const patients: Patient[] = [
  {
    id: 'p1',
    name: 'John Smith',
    phone: '+94 77 123 4567',
    phnNo: 'PHN-2024-001',
    clinicNumber: 'CLN-1001',
    dateOfBirth: '1965-03-12',
    address: '123 Oak Street, Kaluwanchikudy',
    diseaseCategories: ['HT', 'DM'],
    createdAt: '2024-01-15',
  },
  {
    id: 'p2',
    name: 'Maria Garcia',
    phone: '+94 77 234 5678',
    phnNo: 'PHN-2024-002',
    clinicNumber: 'CLN-1002',
    dateOfBirth: '1978-07-22',
    address: '456 Pine Avenue, Kaluwanchikudy',
    diseaseCategories: ['DL'],
    createdAt: '2024-02-20',
  },
  {
    id: 'p3',
    name: 'Robert Johnson',
    phone: '+94 77 345 6789',
    phnNo: 'PHN-2024-003',
    clinicNumber: 'CLN-1003',
    dateOfBirth: '1955-11-08',
    address: '789 Elm Boulevard, Kaluwanchikudy',
    diseaseCategories: ['CKD', 'HT'],
    createdAt: '2024-03-10',
  },
  {
    id: 'p4',
    name: 'Emily Chen',
    phone: '+94 77 456 7890',
    phnNo: 'PHN-2024-004',
    clinicNumber: 'CLN-1004',
    dateOfBirth: '1990-01-30',
    address: '321 Maple Lane, Kaluwanchikudy',
    diseaseCategories: ['Asthma/COPD'],
    createdAt: '2024-04-05',
  },
  {
    id: 'p5',
    name: 'David Williams',
    phone: '+94 77 567 8901',
    phnNo: 'PHN-2024-005',
    clinicNumber: 'CLN-1005',
    dateOfBirth: '1982-09-14',
    address: '654 Cedar Court, Kaluwanchikudy',
    diseaseCategories: ['IHD'],
    createdAt: '2024-05-12',
  },
];

export const appointments: Appointment[] = [
  {
    id: 'a1',
    patientId: 'p1',
    patientName: 'John Smith',
    phnNo: 'PHN-2024-001',
    clinicNumber: 'CLN-1001',
    appointmentType: 'clinic',
    bookColour: 'Blue',
    queueNumber: 1,
    date: '2026-06-12',
    session: 1,
    time: '08:30',
    notes: 'Routine checkup',
    status: 'completed',
    bookedBy: 'Jane Doe',
  },
  {
    id: 'a2',
    patientId: 'p2',
    patientName: 'Maria Garcia',
    phnNo: 'PHN-2024-002',
    clinicNumber: 'CLN-1002',
    appointmentType: 'clinic',
    bookColour: 'Green',
    queueNumber: 2,
    date: '2026-06-12',
    session: 2,
    time: '09:00',
    status: 'scheduled',
    bookedBy: 'Jane Doe',
  },
  {
    id: 'a3',
    patientId: 'p3',
    patientName: 'Robert Johnson',
    phnNo: 'PHN-2024-003',
    clinicNumber: 'CLN-1003',
    appointmentType: 'blood',
    bookColour: 'Blue',
    queueNumber: 1,
    date: '2026-06-12',
    session: 1,
    time: '08:00',
    status: 'scheduled',
    bookedBy: 'Jane Doe',
  },
  {
    id: 'a4',
    patientId: 'p4',
    patientName: 'Emily Chen',
    phnNo: 'PHN-2024-004',
    clinicNumber: 'CLN-1004',
    appointmentType: 'clinic',
    bookColour: 'Blue',
    date: '2026-06-12',
    session: 1,
    time: '09:00',
    status: 'absent',
    bookedBy: 'Jane Doe',
  },
  {
    id: 'a5',
    patientId: 'p5',
    patientName: 'David Williams',
    phnNo: 'PHN-2024-005',
    clinicNumber: 'CLN-1005',
    appointmentType: 'clinic',
    bookColour: 'Orange',
    queueNumber: 3,
    date: '2026-06-13',
    session: 3,
    time: '10:30',
    status: 'scheduled',
    bookedBy: 'Jane Doe',
  },
  {
    id: 'a6',
    patientId: 'p1',
    patientName: 'John Smith',
    phnNo: 'PHN-2024-001',
    clinicNumber: 'CLN-1001',
    appointmentType: 'blood',
    bookColour: 'Green',
    queueNumber: 2,
    date: '2026-06-12',
    session: 2,
    time: '09:30',
    status: 'completed',
    bookedBy: 'Jane Doe',
  },
];

export const followUps: FollowUpAppointment[] = [
  {
    id: 'f1',
    patientId: 'p1',
    appointmentId: 'a1',
    nextDate: '2026-06-26',
    nextSession: 2,
    nextTime: '11:00',
    notes: 'BP recheck',
  },
];

export const dashboardStats: DashboardStats = {
  totalPatients: 1248,
  todayAppointments: 24,
  presentPatients: 18,
  absentPatients: 3,
  followUpPatients: 42,
  monthlyVisits: 386,
};

export const monthlyTrendData = [
  { month: 'Jan', appointments: 320, attendance: 89 },
  { month: 'Feb', appointments: 298, attendance: 91 },
  { month: 'Mar', appointments: 345, attendance: 87 },
  { month: 'Apr', appointments: 310, attendance: 92 },
  { month: 'May', appointments: 368, attendance: 88 },
  { month: 'Jun', appointments: 386, attendance: 90 },
];

export const dailyAppointmentData = [
  { day: 'Mon', count: 28 },
  { day: 'Tue', count: 32 },
  { day: 'Wed', count: 24 },
  { day: 'Thu', count: 30 },
  { day: 'Fri', count: 26 },
  { day: 'Sat', count: 12 },
  { day: 'Sun', count: 0 },
];

export const attendanceRateData = [
  { name: 'Present', value: 78, color: '#00C853' },
  { name: 'Absent', value: 12, color: '#FF5252' },
  { name: 'Cancelled', value: 10, color: '#FFB300' },
];

export function getSessionAvailableSlots(
  sessionId: number,
  date: string,
  appts: Appointment[],
  maxPatients: number,
  excludeApptId?: string
): number {
  const booked = appts.filter(
    (a) =>
      a.id !== excludeApptId &&
      a.date === date &&
      a.session === sessionId &&
      a.appointmentType === 'clinic' &&
      a.status !== 'cancelled'
  ).length;
  const remaining = Math.max(0, maxPatients - booked);
  const freeTimeSlots = (TIME_SLOTS[sessionId] ?? []).filter(
    (slot) =>
      !appts.some(
        (a) =>
          a.id !== excludeApptId &&
          a.date === date &&
          a.session === sessionId &&
          a.time === slot &&
          a.status !== 'cancelled'
      )
  ).length;
  return Math.min(remaining, freeTimeSlots);
}

export function buildPatientTimeline(
  patient: Patient,
  appts: Appointment[],
  summaries: DynamicTreatmentSummary[],
  followUpList: FollowUpAppointment[],
  reschedules: RescheduleRecord[] = []
): TimelineEvent[] {
  const events: TimelineEvent[] = [
    {
      id: 'reg',
      type: 'registration',
      title: 'Registration',
      description: `${patient.name} registered · PHN ${patient.phnNo || patient.phlNo}`,
      date: patient.createdAt,
    },
  ];

  appts
    .filter((a) => a.patientId === patient.id)
    .forEach((a) => {
      events.push({
        id: `book-${a.id}`,
        type: 'appointment_booked',
        title: 'Appointment Booked',
        description: `${getBookColourLabel(a)} · ${formatTime(a.time)} · ${formatDate(a.date)}${a.queueNumber ? ` · Queue #${a.queueNumber}` : ''}`,
        date: a.date,
        status: a.status,
      });
      if (['present', 'completed'].includes(a.status)) {
        events.push({
          id: `present-${a.id}`,
          type: 'present_marked',
          title: 'Present Marked',
          description: `Patient marked present · ${getBookColourLabel(a)}${a.queueNumber ? ` · Queue #${a.queueNumber}` : ''}`,
          date: a.date,
        });
      }
    });

  summaries
    .filter((s) => s.patientId === patient.id)
    .forEach((s) => {
      const diagnosis = String(s.fieldValues.diagnosis ?? s.templateName);
      events.push({
        id: `summary-${s.id}`,
        type: 'treatment_summary',
        title: 'Treatment Summary Added',
        description: `${diagnosis} · by ${s.nurseName}`,
        date: s.createdAt.split('T')[0],
      });
    });

  followUpList
    .filter((f) => f.patientId === patient.id)
    .forEach((f) => {
      events.push({
        id: `follow-${f.id}`,
        type: 'followup_scheduled',
        title: 'Next Appointment Scheduled',
        description: `${formatDate(f.nextDate)} at ${formatTime(f.nextTime)}`,
        date: f.nextDate,
      });
    });

  reschedules
    .filter((r) => r.patientId === patient.id)
    .forEach((r) => {
      events.push({
        id: `rs-${r.id}`,
        type: 'appointment_rescheduled',
        title: 'Appointment Rescheduled',
        description: `${formatDate(r.oldDate)} ${formatTime(r.oldTime)} → ${formatDate(r.newDate)} ${formatTime(r.newTime)} · by ${r.rescheduledBy}`,
        date: r.rescheduledAt.split('T')[0],
      });
    });

  return events.sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

function getBookColourLabel(a: Appointment): string {
  const type = a.appointmentType === 'blood' ? 'Blood' : 'Clinic';
  return `${type} · ${a.bookColour} book`;
}
