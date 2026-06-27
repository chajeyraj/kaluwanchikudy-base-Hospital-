import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type {
  Appointment,
  AppointmentType,
  DynamicTreatmentSummary,
  FollowUpAppointment,
  Patient,
  RescheduleRecord,
  FieldValue,
} from '../types';
import {
  appointments as initialAppointments,
  followUps as initialFollowUps,
  patients as initialPatients,
} from '../data/mockData';
import { getBookColourForSession } from '../data/clinicConfig';
import { getPhn } from '../utils/patientId';
import { generateId } from '../utils/deviceInfo';

interface RescheduleParams {
  date: string;
  session: number;
  time: string;
  rescheduledBy: string;
}

function enrichPatient(p: Patient): Patient {
  const phnNo = p.phnNo || p.phlNo || '';
  return {
    ...p,
    phnNo,
    clinicNumber: p.clinicNumber ?? '',
    dateOfBirth: p.dateOfBirth ?? '',
    diseaseCategories: p.diseaseCategories ?? [],
  };
}

function enrichAppointment(a: Appointment, patientList: Patient[]): Appointment {
  const patient = patientList.find((p) => p.id === a.patientId);
  const phnNo = a.phnNo || a.phlNo || (patient ? getPhn(patient) : 'UNKNOWN');
  return {
    ...a,
    phnNo,
    phlNo: phnNo,
    clinicNumber: a.clinicNumber ?? patient?.clinicNumber,
    appointmentType: a.appointmentType ?? 'clinic',
    bookColour: a.bookColour ?? getBookColourForSession(a.session),
  };
}

function enrichSummary(s: DynamicTreatmentSummary, patientList: Patient[]): DynamicTreatmentSummary {
  const phlNo = s.phlNo || (() => {
    const patient = patientList.find((p) => p.id === s.patientId);
    return patient ? getPhn(patient) : 'UNKNOWN';
  })();
  return { ...s, phlNo };
}

function nextQueueNumber(
  list: Appointment[],
  date: string,
  type: AppointmentType
): number {
  const nums = list
    .filter((a) => a.date === date && a.appointmentType === type && a.queueNumber)
    .map((a) => a.queueNumber!);
  return (nums.length ? Math.max(...nums) : 0) + 1;
}

interface ClinicContextType {
  patients: Patient[];
  appointments: Appointment[];
  treatmentSummaries: DynamicTreatmentSummary[];
  followUps: FollowUpAppointment[];
  rescheduleHistory: RescheduleRecord[];
  registerPatient: (patient: Omit<Patient, 'id' | 'createdAt'>) => Patient;
  updatePatient: (id: string, updates: Partial<Patient>) => Patient | null;
  getPatientById: (id: string) => Patient | undefined;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  confirmVisit: (id: string) => Appointment | null;
  rescheduleAppointment: (id: string, updates: RescheduleParams) => RescheduleRecord;
  cancelAppointment: (id: string, reason: string) => void;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'queueNumber'> & { queueNumber?: number }) => Appointment;
  saveTreatmentSummary: (
    summary: Omit<DynamicTreatmentSummary, 'id' | 'createdAt' | 'visitId'>
  ) => DynamicTreatmentSummary;
  updateTreatmentSummary: (
    id: string,
    updates: { fieldValues: Record<string, FieldValue>; modifiedBy: string }
  ) => DynamicTreatmentSummary | null;
  scheduleFollowUp: (followUp: Omit<FollowUpAppointment, 'id'>) => FollowUpAppointment;
  completeVisit: (appointmentId: string) => void;
  getSummariesByPatient: (patientId: string, phnNo?: string) => DynamicTreatmentSummary[];
  getSummariesByPhl: (phnNo: string) => DynamicTreatmentSummary[];
  getReschedulesByPatient: (patientId: string) => RescheduleRecord[];
  getClinicVisitStats: (dateFrom: string, dateTo: string) => ReturnType<typeof computeClinicStats>;
  getBloodCollectionStats: (dateFrom: string, dateTo: string) => ReturnType<typeof computeBloodStats>;
}

const ClinicContext = createContext<ClinicContextType | null>(null);
const PATIENTS_KEY = 'hcams_patients';
const SUMMARIES_KEY = 'hcams_treatment_summaries';
const APPTS_KEY = 'hcams_appointments';
const FOLLOWUPS_KEY = 'hcams_followups';
const RESCHEDULE_KEY = 'hcams_reschedule_history';

function loadPatients(): Patient[] {
  try {
    const stored = localStorage.getItem(PATIENTS_KEY);
    if (stored) return (JSON.parse(stored) as Patient[]).map(enrichPatient);
  } catch {
    /* fall through */
  }
  return initialPatients.map(enrichPatient);
}

function loadAppointments(patientList: Patient[]): Appointment[] {
  try {
    const stored = localStorage.getItem(APPTS_KEY);
    if (stored) {
      return (JSON.parse(stored) as Appointment[]).map((a) => {
        const copy = { ...a } as Appointment & { doctor?: string };
        delete copy.doctor;
        return enrichAppointment(copy as Appointment, patientList);
      });
    }
  } catch {
    return initialAppointments.map((a) => enrichAppointment(a, patientList));
  }
  return initialAppointments.map((a) => enrichAppointment(a, patientList));
}

function loadSummaries(patientList: Patient[]): DynamicTreatmentSummary[] {
  try {
    const stored = localStorage.getItem(SUMMARIES_KEY);
    if (stored) {
      return (JSON.parse(stored) as DynamicTreatmentSummary[]).map((s) =>
        enrichSummary(s, patientList)
      );
    }
  } catch {
    return [];
  }
  return [];
}

function loadFollowUps(): FollowUpAppointment[] {
  try {
    const stored = localStorage.getItem(FOLLOWUPS_KEY);
    return stored ? JSON.parse(stored) : initialFollowUps;
  } catch {
    return initialFollowUps;
  }
}

function loadReschedules(): RescheduleRecord[] {
  try {
    const stored = localStorage.getItem(RESCHEDULE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function computeClinicStats(
  appointments: Appointment[],
  patients: Patient[],
  dateFrom: string,
  dateTo: string
) {
  const clinic = appointments.filter(
    (a) =>
      a.appointmentType === 'clinic' &&
      a.date >= dateFrom &&
      a.date <= dateTo &&
      a.status !== 'cancelled'
  );
  const attended = clinic.filter((a) => ['present', 'completed'].includes(a.status));
  const uniqueDates = new Set(clinic.map((a) => a.date));
  const patientMap = new Map(patients.map((p) => [p.id, p]));
  const diseaseCounts: Record<string, number> = {};

  for (const appt of attended) {
    const patient = patientMap.get(appt.patientId);
    for (const disease of patient?.diseaseCategories ?? []) {
      diseaseCounts[disease] = (diseaseCounts[disease] ?? 0) + 1;
    }
  }

  return {
    clinicsHeld: uniqueDates.size,
    uniqueDates: uniqueDates.size,
    totalVisits: clinic.length,
    attendedPatients: attended.length,
    diseaseCounts,
  };
}

function computeBloodStats(appointments: Appointment[], dateFrom: string, dateTo: string) {
  const blood = appointments.filter(
    (a) =>
      a.appointmentType === 'blood' &&
      a.date >= dateFrom &&
      a.date <= dateTo &&
      a.status !== 'cancelled'
  );
  const attended = blood.filter((a) => ['present', 'completed'].includes(a.status));
  const uniqueDates = new Set(blood.map((a) => a.date));

  return {
    collectionDays: uniqueDates.size,
    uniqueDates: uniqueDates.size,
    totalPatients: blood.length,
    attendedPatients: attended.length,
  };
}

export function ClinicProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(loadPatients);
  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    loadAppointments(loadPatients())
  );
  const [treatmentSummaries, setTreatmentSummaries] = useState<DynamicTreatmentSummary[]>(() =>
    loadSummaries(loadPatients())
  );
  const [followUps, setFollowUps] = useState<FollowUpAppointment[]>(loadFollowUps);
  const [rescheduleHistory, setRescheduleHistory] =
    useState<RescheduleRecord[]>(loadReschedules);

  const persistPatients = (next: Patient[]) => {
    setPatients(next);
    localStorage.setItem(PATIENTS_KEY, JSON.stringify(next));
  };

  const persistAppts = (next: Appointment[]) => {
    setAppointments(next);
    localStorage.setItem(APPTS_KEY, JSON.stringify(next));
  };

  const persistSummaries = (next: DynamicTreatmentSummary[]) => {
    setTreatmentSummaries(next);
    localStorage.setItem(SUMMARIES_KEY, JSON.stringify(next));
  };

  const persistFollowUps = (next: FollowUpAppointment[]) => {
    setFollowUps(next);
    localStorage.setItem(FOLLOWUPS_KEY, JSON.stringify(next));
  };

  const persistReschedules = (next: RescheduleRecord[]) => {
    setRescheduleHistory(next);
    localStorage.setItem(RESCHEDULE_KEY, JSON.stringify(next));
  };

  const getPatientById = useCallback(
    (id: string) => patients.find((p) => p.id === id),
    [patients]
  );

  const registerPatient = useCallback(
    (patient: Omit<Patient, 'id' | 'createdAt'>) => {
      const created = enrichPatient({
        ...patient,
        id: generateId('pt'),
        createdAt: new Date().toISOString().slice(0, 10),
      });
      persistPatients([created, ...patients]);
      return created;
    },
    [patients]
  );

  const updatePatient = useCallback(
    (id: string, updates: Partial<Patient>) => {
      const existing = patients.find((p) => p.id === id);
      if (!existing) return null;
      const updated = enrichPatient({ ...existing, ...updates });
      persistPatients(patients.map((p) => (p.id === id ? updated : p)));
      return updated;
    },
    [patients]
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: Appointment['status']) => {
      persistAppts(
        appointments.map((a) =>
          a.id === id
            ? {
                ...a,
                status,
                markedPresentAt:
                  status === 'present' ? new Date().toISOString() : a.markedPresentAt,
              }
            : a
        )
      );
    },
    [appointments]
  );

  const confirmVisit = useCallback(
    (id: string): Appointment | null => {
      const appt = appointments.find((a) => a.id === id);
      if (!appt) return null;
      const queueNumber =
        appt.queueNumber ??
        nextQueueNumber(appointments, appt.date, appt.appointmentType);
      const updated: Appointment = {
        ...appt,
        status: 'present',
        queueNumber,
        markedPresentAt: new Date().toISOString(),
      };
      persistAppts(appointments.map((a) => (a.id === id ? updated : a)));
      return updated;
    },
    [appointments]
  );

  const rescheduleAppointment = useCallback(
    (id: string, updates: RescheduleParams): RescheduleRecord => {
      const appt = appointments.find((a) => a.id === id);
      if (!appt) throw new Error('Appointment not found');

      const record: RescheduleRecord = {
        id: generateId('rs'),
        appointmentId: id,
        patientId: appt.patientId,
        phlNo: getPhn(appt),
        patientName: appt.patientName,
        oldDate: appt.date,
        oldTime: appt.time,
        oldSession: appt.session,
        newDate: updates.date,
        newTime: updates.time,
        newSession: updates.session,
        rescheduledBy: updates.rescheduledBy,
        rescheduledAt: new Date().toISOString(),
      };

      persistAppts(
        appointments.map((a) =>
          a.id === id
            ? {
                ...a,
                date: updates.date,
                session: updates.session,
                time: updates.time,
                bookColour: getBookColourForSession(updates.session),
              }
            : a
        )
      );
      persistReschedules([record, ...rescheduleHistory]);
      return record;
    },
    [appointments, rescheduleHistory]
  );

  const cancelAppointment = useCallback(
    (id: string, _reason: string) => {
      persistAppts(
        appointments.map((a) =>
          a.id === id ? { ...a, status: 'cancelled' as const } : a
        )
      );
    },
    [appointments]
  );

  const addAppointment = useCallback(
    (appointment: Omit<Appointment, 'id' | 'queueNumber'> & { queueNumber?: number }) => {
      const queueNumber =
        appointment.queueNumber ??
        nextQueueNumber(appointments, appointment.date, appointment.appointmentType);
      const phnNo = appointment.phnNo || appointment.phlNo || '';
      const created: Appointment = enrichAppointment(
        {
          ...appointment,
          id: generateId('appt'),
          phnNo,
          phlNo: phnNo,
          queueNumber,
          bookColour:
            appointment.bookColour ?? getBookColourForSession(appointment.session),
        },
        patients
      );
      persistAppts([created, ...appointments]);
      return created;
    },
    [appointments, patients]
  );

  const saveTreatmentSummary = useCallback(
    (summary: Omit<DynamicTreatmentSummary, 'id' | 'createdAt' | 'visitId'>) => {
      const created: DynamicTreatmentSummary = {
        ...summary,
        id: generateId('ts'),
        visitId: generateId('visit'),
        createdAt: new Date().toISOString(),
      };
      persistSummaries([created, ...treatmentSummaries]);
      return created;
    },
    [treatmentSummaries]
  );

  const updateTreatmentSummary = useCallback(
    (id: string, updates: { fieldValues: Record<string, FieldValue>; modifiedBy: string }) => {
      const existing = treatmentSummaries.find((s) => s.id === id);
      if (!existing) return null;
      const updated: DynamicTreatmentSummary = {
        ...existing,
        fieldValues: updates.fieldValues,
        modifiedBy: updates.modifiedBy,
        updatedAt: new Date().toISOString(),
      };
      persistSummaries(treatmentSummaries.map((s) => (s.id === id ? updated : s)));
      return updated;
    },
    [treatmentSummaries]
  );

  const scheduleFollowUp = useCallback(
    (followUp: Omit<FollowUpAppointment, 'id'>) => {
      const created: FollowUpAppointment = { ...followUp, id: generateId('fu') };
      persistFollowUps([created, ...followUps]);
      return created;
    },
    [followUps]
  );

  const completeVisit = useCallback(
    (appointmentId: string) => {
      persistAppts(
        appointments.map((a) =>
          a.id === appointmentId ? { ...a, status: 'completed' as const } : a
        )
      );
    },
    [appointments]
  );

  const getSummariesByPatient = useCallback(
    (patientId: string, phnNo?: string) => {
      const normalized = phnNo?.toLowerCase();
      return treatmentSummaries
        .filter(
          (s) =>
            s.patientId === patientId ||
            (normalized && s.phlNo?.toLowerCase() === normalized)
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    [treatmentSummaries]
  );

  const getSummariesByPhl = useCallback(
    (phnNo: string) =>
      treatmentSummaries
        .filter((s) => s.phlNo.toLowerCase() === phnNo.toLowerCase())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [treatmentSummaries]
  );

  const getReschedulesByPatient = useCallback(
    (patientId: string) =>
      rescheduleHistory
        .filter((r) => r.patientId === patientId)
        .sort((a, b) => b.rescheduledAt.localeCompare(a.rescheduledAt)),
    [rescheduleHistory]
  );

  const getClinicVisitStats = useCallback(
    (dateFrom: string, dateTo: string) =>
      computeClinicStats(appointments, patients, dateFrom, dateTo),
    [appointments, patients]
  );

  const getBloodCollectionStats = useCallback(
    (dateFrom: string, dateTo: string) =>
      computeBloodStats(appointments, dateFrom, dateTo),
    [appointments]
  );

  const value = useMemo(
    () => ({
      patients,
      appointments,
      treatmentSummaries,
      followUps,
      rescheduleHistory,
      registerPatient,
      updatePatient,
      getPatientById,
      updateAppointmentStatus,
      confirmVisit,
      rescheduleAppointment,
      cancelAppointment,
      addAppointment,
      saveTreatmentSummary,
      updateTreatmentSummary,
      scheduleFollowUp,
      completeVisit,
      getSummariesByPatient,
      getSummariesByPhl,
      getReschedulesByPatient,
      getClinicVisitStats,
      getBloodCollectionStats,
    }),
    [
      patients,
      appointments,
      treatmentSummaries,
      followUps,
      rescheduleHistory,
      registerPatient,
      updatePatient,
      getPatientById,
      updateAppointmentStatus,
      confirmVisit,
      rescheduleAppointment,
      cancelAppointment,
      addAppointment,
      saveTreatmentSummary,
      updateTreatmentSummary,
      scheduleFollowUp,
      completeVisit,
      getSummariesByPatient,
      getSummariesByPhl,
      getReschedulesByPatient,
      getClinicVisitStats,
      getBloodCollectionStats,
    ]
  );

  return <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>;
}

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
}

export type { FieldValue };
