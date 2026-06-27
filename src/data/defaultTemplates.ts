import type { TreatmentTemplate } from '../types';

/** Stable field ids used for conditional follow-up validation */
export const FIELD_IDS = {
  FOLLOW_UP_REQUIRED: 'follow_up_required',
  NEXT_APPOINTMENT_DATE: 'next_appointment_date',
} as const;

export const DEFAULT_TEMPLATES: TreatmentTemplate[] = [
  {
    id: 'tpl_default',
    name: 'Standard Treatment Summary',
    description: 'Default 8-field treatment summary shown when patient is marked Present',
    clinicName: 'Main Clinic',
    treatmentType: 'General',
    version: 1,
    status: 'active',
    createdAt: '2026-01-01T08:00:00.000Z',
    updatedAt: '2026-01-01T08:00:00.000Z',
    createdBy: 'admin',
    updatedBy: 'admin',
    fields: [
      {
        id: 'diagnosis',
        label: 'Diagnosis',
        type: 'text',
        required: true,
        order: 0,
        placeholder: 'Enter primary diagnosis',
      },
      {
        id: 'symptoms',
        label: 'Symptoms',
        type: 'text',
        required: true,
        order: 1,
        placeholder: 'Describe patient symptoms',
      },
      {
        id: 'treatment_given',
        label: 'Treatment Given',
        type: 'text',
        required: true,
        order: 2,
        placeholder: 'Procedures and treatment performed',
      },
      {
        id: 'medication_prescribed',
        label: 'Medication Prescribed',
        type: 'text',
        required: false,
        order: 3,
        placeholder: 'Prescription details',
      },
      {
        id: 'patient_condition',
        label: 'Patient Condition',
        type: 'text',
        required: true,
        order: 4,
        placeholder: 'Current patient condition assessment',
      },
      {
        id: 'special_notes',
        label: 'Special Notes',
        type: 'text',
        required: false,
        order: 5,
        placeholder: 'Additional notes or instructions',
      },
      {
        id: FIELD_IDS.FOLLOW_UP_REQUIRED,
        label: 'Follow-Up Required',
        type: 'radio',
        required: true,
        order: 6,
        options: ['Yes', 'No'],
      },
      {
        id: FIELD_IDS.NEXT_APPOINTMENT_DATE,
        label: 'Next Appointment Date',
        type: 'date',
        required: false,
        order: 7,
      },
    ],
  },
  {
    id: 'tpl_cardiology',
    name: 'Cardiology Assessment',
    description: 'Specialized template for cardiac evaluations',
    clinicName: 'Cardiology Unit',
    treatmentType: 'Cardiology',
    version: 1,
    status: 'draft',
    createdAt: '2026-02-01T08:00:00.000Z',
    updatedAt: '2026-02-01T08:00:00.000Z',
    createdBy: 'admin',
    updatedBy: 'admin',
    fields: [
      {
        id: 'c1',
        label: 'Blood Pressure (mmHg)',
        type: 'text',
        required: true,
        order: 0,
        placeholder: '120/80',
      },
      {
        id: 'c2',
        label: 'Heart Rate (bpm)',
        type: 'number',
        required: true,
        order: 1,
      },
      {
        id: 'c3',
        label: 'ECG Findings',
        type: 'textarea',
        required: true,
        order: 2,
      },
      {
        id: 'c4',
        label: 'Risk Category',
        type: 'radio',
        required: true,
        order: 3,
        options: ['Low', 'Medium', 'High'],
      },
    ],
  },
];

export const FIELD_TYPE_LABELS: Record<string, string> = {
  text: 'Text Input',
  textarea: 'Text Area',
  richtext: 'Rich Text Editor',
  dropdown: 'Dropdown List',
  multiselect: 'Multi-Select Dropdown',
  checkbox: 'Checkbox',
  radio: 'Radio Button',
  date: 'Date Picker',
  number: 'Number Input',
  file: 'File Upload',
  signature: 'Digital Signature',
};

export const CLINICS = ['Main Clinic', 'Cardiology Unit', 'Pediatrics', 'Emergency'];
export const TREATMENT_TYPES = ['General', 'Cardiology', 'Pediatrics', 'Follow-up', 'Emergency'];

export function isFollowUpRequired(
  fields: TreatmentTemplate['fields'],
  values: Record<string, unknown>
): boolean {
  const field = fields.find(
    (f) =>
      f.id === FIELD_IDS.FOLLOW_UP_REQUIRED ||
      f.label.toLowerCase().includes('follow-up required')
  );
  if (!field) return false;
  const val = values[field.id];
  return val === 'Yes' || val === true;
}

export function getNextAppointmentFieldId(
  fields: TreatmentTemplate['fields']
): string | undefined {
  const field = fields.find(
    (f) =>
      f.id === FIELD_IDS.NEXT_APPOINTMENT_DATE ||
      f.label.toLowerCase().includes('next appointment')
  );
  return field?.id;
}
