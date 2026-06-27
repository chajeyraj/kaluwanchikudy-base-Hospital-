import type { Patient, Appointment } from '../types';

/** Primary patient number (PHN) with legacy phlNo fallback */
export function getPhn(patient: Pick<Patient, 'phnNo' | 'phlNo'> | Pick<Appointment, 'phnNo' | 'phlNo'>) {
  return patient.phnNo || patient.phlNo || 'UNKNOWN';
}
