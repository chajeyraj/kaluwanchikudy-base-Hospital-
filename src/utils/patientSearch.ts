import type { Patient, Appointment, DynamicTreatmentSummary, FollowUpAppointment } from '../types';
import { getPhn } from './patientId';

/** Search with priority: PHN Number → Clinic Number → Phone → Name */
export function searchPatients(query: string, list: Patient[]): Patient[] {
  const q = query.trim();
  if (!q) return list;

  const lower = q.toLowerCase();

  const exactPhn = list.filter((p) => getPhn(p).toLowerCase() === lower);
  if (exactPhn.length) return exactPhn;

  const exactClinic = list.filter((p) => p.clinicNumber?.toLowerCase() === lower);
  if (exactClinic.length) return exactClinic;

  const phnMatches = list.filter((p) => getPhn(p).toLowerCase().includes(lower));
  const clinicMatches = list.filter((p) =>
    (p.clinicNumber ?? '').toLowerCase().includes(lower)
  );
  const phoneMatches = list.filter((p) =>
    p.phone.replace(/\s/g, '').includes(q.replace(/\s/g, ''))
  );
  const nameMatches = list.filter((p) => p.name.toLowerCase().includes(lower));

  const seen = new Set<string>();
  const results: Patient[] = [];
  for (const group of [phnMatches, clinicMatches, phoneMatches, nameMatches]) {
    for (const p of group) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        results.push(p);
      }
    }
  }
  return results;
}

export function findPatientByPhn(phnNo: string, list: Patient[]): Patient | undefined {
  const q = phnNo.trim().toLowerCase();
  return list.find((p) => getPhn(p).toLowerCase() === q);
}

/** @deprecated use findPatientByPhn */
export const findPatientByPhl = findPatientByPhn;

export interface PatientQuickViewData {
  lastVisitDate: string | null;
  nextAppointmentDate: string | null;
  totalVisits: number;
  recentSummaryPreview: string | null;
  recentNurseName: string | null;
}

export function getPatientQuickView(
  patient: Patient,
  appointments: Appointment[],
  summaries: DynamicTreatmentSummary[],
  followUps: FollowUpAppointment[]
): PatientQuickViewData {
  const patientAppts = appointments.filter((a) => a.patientId === patient.id);
  const completed = patientAppts.filter((a) => a.status === 'completed');
  const scheduled = patientAppts
    .filter((a) => a.status === 'scheduled')
    .sort((a, b) => a.date.localeCompare(b.date));

  const patientSummaries = summaries
    .filter((s) => s.patientId === patient.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const lastCompleted = completed.sort((a, b) => b.date.localeCompare(a.date))[0];
  const nextAppt = scheduled[0];
  const nextFollowUp = followUps
    .filter((f) => f.patientId === patient.id)
    .sort((a, b) => a.nextDate.localeCompare(b.nextDate))[0];

  const recent = patientSummaries[0];
  const diagnosis = recent
    ? String(recent.fieldValues.diagnosis ?? recent.fieldValues.symptoms ?? '')
    : null;

  return {
    lastVisitDate: lastCompleted?.date ?? null,
    nextAppointmentDate: nextAppt?.date ?? nextFollowUp?.nextDate ?? null,
    totalVisits: completed.length,
    recentSummaryPreview: diagnosis,
    recentNurseName: recent?.nurseName ?? null,
  };
}

export function getSummaryPreview(summary: DynamicTreatmentSummary): {
  diagnosis: string;
  medications: string;
  notes: string;
  followUpDate: string | null;
} {
  return {
    diagnosis: String(summary.fieldValues.diagnosis ?? '—'),
    medications: String(
      summary.fieldValues.medication_prescribed ?? summary.fieldValues.medication ?? '—'
    ),
    notes: String(summary.fieldValues.special_notes ?? summary.fieldValues.notes ?? '—'),
    followUpDate:
      summary.fieldValues.follow_up_required === 'Yes'
        ? String(summary.fieldValues.next_appointment_date ?? '')
        : null,
  };
}
