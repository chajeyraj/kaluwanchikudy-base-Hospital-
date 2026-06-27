export type UserRole = 'admin' | 'nurse';

export interface User {
  id: string;
  username: string;
  role: UserRole;
}

export interface NurseSession {
  id: string;
  nurseName: string;
  loginTime: string;
  logoutTime?: string;
  loginDate: string;
  ipAddress: string;
  deviceInfo: string;
  totalHours?: number;
  appointmentsBooked?: number;
  presentMarkCount?: number;
  treatmentSummariesAdded?: number;
}

export type TemplateFieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'dropdown'
  | 'multiselect'
  | 'checkbox'
  | 'radio'
  | 'date'
  | 'number'
  | 'file'
  | 'signature';

export interface TemplateField {
  id: string;
  label: string;
  type: TemplateFieldType;
  required: boolean;
  order: number;
  options?: string[];
  placeholder?: string;
}

export type TemplateStatus = 'draft' | 'active' | 'archived';

export interface TreatmentTemplate {
  id: string;
  name: string;
  description?: string;
  clinicName?: string;
  treatmentType?: string;
  fields: TemplateField[];
  version: number;
  status: TemplateStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export type FieldValue = string | string[] | boolean | number;

export interface DynamicTreatmentSummary {
  id: string;
  patientId: string;
  patientName: string;
  phlNo: string;
  appointmentId: string;
  visitId: string;
  templateId: string;
  templateVersion: number;
  templateName: string;
  fieldValues: Record<string, FieldValue>;
  createdBy: string;
  modifiedBy?: string;
  nurseName: string;
  createdAt: string;
  updatedAt?: string;
}

export interface RescheduleRecord {
  id: string;
  appointmentId: string;
  patientId: string;
  phlNo: string;
  patientName: string;
  oldDate: string;
  oldTime: string;
  oldSession: number;
  newDate: string;
  newTime: string;
  newSession: number;
  rescheduledBy: string;
  rescheduledAt: string;
}

export type AuditActionType =
  | 'login'
  | 'logout'
  | 'nurse_change'
  | 'patient_registration'
  | 'appointment_booking'
  | 'appointment_reschedule'
  | 'appointment_cancel'
  | 'attendance_present'
  | 'attendance_absent'
  | 'attendance_cancelled'
  | 'treatment_start'
  | 'treatment_summary'
  | 'treatment_summary_update'
  | 'follow_up'
  | 'visit_completed'
  | 'profile_update'
  | 'template_create'
  | 'template_update';

export interface AuditLog {
  id: string;
  nurseName: string;
  actionType: AuditActionType;
  patientId?: string;
  patientName?: string;
  phlNo?: string;
  description: string;
  date: string;
  time: string;
  timestamp: string;
  ipAddress: string;
  deviceInfo: string;
  metadata?: Record<string, unknown>;
}

export interface NursePerformanceStats {
  nurseName: string;
  patientsRegistered: number;
  appointmentsBooked: number;
  reschedules: number;
  presentMarkings: number;
  treatmentSummaries: number;
  followUpsScheduled: number;
  totalWorkingHours: number;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  /** PHN Number (barcode scan) — primary patient identifier */
  phnNo: string;
  /** @deprecated use phnNo — kept for legacy data */
  phlNo?: string;
  clinicNumber: string;
  dateOfBirth: string;
  address: string;
  diseaseCategories: DiseaseCategory[];
  createdAt: string;
}

export type DiseaseCategory =
  | 'DM'
  | 'HT'
  | 'DL'
  | 'CKD'
  | 'IHD'
  | 'Asthma/COPD'
  | 'CVA'
  | 'CA'
  | 'Thyroidism'
  | 'Epilepsy'
  | 'IDA';

export type BookColour = 'Blue' | 'Green' | 'Orange' | 'Brown' | 'Black';

export type AppointmentType = 'clinic' | 'blood';

/** @deprecated book colour is on appointments */
export type PatientColor = 'Red' | 'Yellow' | 'Green' | 'Blue' | 'White';

export type AppointmentStatus =
  | 'scheduled'
  | 'present'
  | 'absent'
  | 'cancelled'
  | 'completed';

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  phnNo: string;
  /** @deprecated use phnNo */
  phlNo?: string;
  clinicNumber?: string;
  appointmentType: AppointmentType;
  bookColour: BookColour;
  queueNumber?: number;
  date: string;
  session: number;
  time: string;
  notes?: string;
  status: AppointmentStatus;
  markedPresentAt?: string;
  bookedBy?: string;
}

export interface Attendance {
  id: string;
  appointmentId: string;
  status: 'present' | 'absent' | 'cancelled';
  markedBy: string;
  timestamp: string;
}

export interface TreatmentSummary {
  id: string;
  patientId: string;
  appointmentId: string;
  diagnosis: string;
  clinicalNotes: string;
  procedures: string;
  medications: string;
  instructions: string;
  additionalNotes: string;
  createdAt: string;
}

export interface FollowUpAppointment {
  id: string;
  patientId: string;
  appointmentId: string;
  nextDate: string;
  nextSession: number;
  nextTime: string;
  notes?: string;
}

export interface SessionConfig {
  id: number;
  label: string;
  startTime: string;
  endTime: string;
  maxPatients: number;
}

export type TimelineEventType =
  | 'registration'
  | 'appointment_booked'
  | 'appointment_rescheduled'
  | 'present_marked'
  | 'treatment_summary'
  | 'followup_scheduled';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: string;
  description: string;
  date: string;
  status?: string;
}

export interface DashboardStats {
  totalPatients: number;
  todayAppointments: number;
  presentPatients: number;
  absentPatients: number;
  followUpPatients: number;
  monthlyVisits: number;
}
