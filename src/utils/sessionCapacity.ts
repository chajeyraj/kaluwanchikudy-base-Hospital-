import type { Appointment } from '../types';
import { CLINIC_TIME_SLOTS } from '../data/clinicConfig';

export function countSessionBookings(
  appointments: Appointment[],
  sessionId: number,
  date: string,
  excludeApptId?: string
): number {
  return appointments.filter(
    (a) =>
      a.id !== excludeApptId &&
      a.date === date &&
      a.session === sessionId &&
      a.appointmentType === 'clinic' &&
      a.status !== 'cancelled'
  ).length;
}

export function getSessionRemainingCapacity(
  appointments: Appointment[],
  sessionId: number,
  date: string,
  maxPatients: number,
  excludeApptId?: string
): number {
  const booked = countSessionBookings(appointments, sessionId, date, excludeApptId);
  return Math.max(0, maxPatients - booked);
}

export function isSessionFull(
  appointments: Appointment[],
  sessionId: number,
  date: string,
  maxPatients: number,
  excludeApptId?: string
): boolean {
  return getSessionRemainingCapacity(
    appointments,
    sessionId,
    date,
    maxPatients,
    excludeApptId
  ) === 0;
}

export function getAvailableTimeSlots(
  sessionId: number,
  date: string,
  appointments: Appointment[],
  excludeApptId?: string
): string[] {
  return (CLINIC_TIME_SLOTS[sessionId] ?? []).filter(
    (slot) =>
      !appointments.some(
        (a) =>
          a.id !== excludeApptId &&
          a.date === date &&
          a.session === sessionId &&
          a.time === slot &&
          a.status !== 'cancelled'
      )
  );
}

export function getDefaultMaxPatients(sessionId: number): number {
  return CLINIC_TIME_SLOTS[sessionId]?.length ?? 4;
}

export const SESSION_FULL_MESSAGE = 'This session is full. No more appointments can be booked.';
