import type { BookColour, DiseaseCategory, AppointmentType } from '../types';

export const DISEASE_CATEGORIES: { id: DiseaseCategory; label: string }[] = [
  { id: 'DM', label: 'Diabetes Mellitus (DM)' },
  { id: 'HT', label: 'Hypertension (HT)' },
  { id: 'DL', label: 'Dyslipidemia (DL)' },
  { id: 'CKD', label: 'Chronic Kidney Disease (CKD)' },
  { id: 'IHD', label: 'Ischemic Heart Disease (IHD/HD)' },
  { id: 'Asthma/COPD', label: 'Asthma / COPD' },
  { id: 'CVA', label: 'Cerebrovascular Accident (CVA)' },
  { id: 'CA', label: 'Cancer (CA)' },
  { id: 'Thyroidism', label: 'Thyroidism' },
  { id: 'Epilepsy', label: 'Epilepsy' },
  { id: 'IDA', label: 'Iron Deficiency Anaemia (IDA)' },
];

export interface ColourSlotConfig {
  id: number;
  bookColour: BookColour;
  label: string;
  startTime: string;
  endTime: string;
}

/** Clinic visit time slots by book colour */
export const COLOUR_SLOTS: ColourSlotConfig[] = [
  { id: 1, bookColour: 'Blue', label: '8:00 – 9:00 AM', startTime: '08:00', endTime: '09:00' },
  { id: 2, bookColour: 'Green', label: '9:00 – 10:00 AM', startTime: '09:00', endTime: '10:00' },
  { id: 3, bookColour: 'Orange', label: '10:00 – 11:00 AM', startTime: '10:00', endTime: '11:00' },
  { id: 4, bookColour: 'Brown', label: '11:00 – 12:00 PM', startTime: '11:00', endTime: '12:00' },
  { id: 5, bookColour: 'Black', label: 'After 12:00 PM', startTime: '12:00', endTime: '17:00' },
];

export const BOOK_COLOUR_STYLES: Record<BookColour, string> = {
  Blue: 'bg-blue-500/20 text-blue-700 border-blue-500/30',
  Green: 'bg-green-500/20 text-green-700 border-green-500/30',
  Orange: 'bg-orange-500/20 text-orange-700 border-orange-500/30',
  Brown: 'bg-amber-700/20 text-amber-900 border-amber-700/30',
  Black: 'bg-gray-800/20 text-gray-900 border-gray-700/30',
};

/** One default time per colour block for clinic visits */
export const CLINIC_TIME_SLOTS: Record<number, string[]> = {
  1: ['08:00', '08:15', '08:30', '08:45'],
  2: ['09:00', '09:15', '09:30', '09:45'],
  3: ['10:00', '10:15', '10:30', '10:45'],
  4: ['11:00', '11:15', '11:30', '11:45'],
  5: ['12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00'],
};

/** Blood collection morning slots */
export const BLOOD_TIME_SLOTS = [
  '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00',
];

export const APPOINTMENT_TYPE_LABELS: Record<AppointmentType, string> = {
  clinic: 'Clinic Visit',
  blood: 'Blood Collection',
};

export function getColourSlot(sessionId: number) {
  return COLOUR_SLOTS.find((s) => s.id === sessionId);
}

export function getBookColourForSession(sessionId: number): BookColour {
  return getColourSlot(sessionId)?.bookColour ?? 'Blue';
}
