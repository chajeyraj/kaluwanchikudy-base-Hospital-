import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Search, User, Calendar, CalendarClock, UserCheck } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { GlassTable } from '../components/ui/GlassTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { PatientQuickView } from '../components/patient/PatientQuickView';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../context/ToastContext';
import {
  formatDate,
  formatTime,
  DATE_DISPLAY_CLASS,
  TIME_DISPLAY_CLASS,
  formatSessionTime,
} from '../data/mockData';
import { BLOOD_TIME_SLOTS, BOOK_COLOUR_STYLES, APPOINTMENT_TYPE_LABELS, getBookColourForSession } from '../data/clinicConfig';
import type { Appointment, AppointmentType, Patient } from '../types';
import { useClinic } from '../context/ClinicContext';
import { useSessionSettings } from '../context/SessionSettingsContext';
import {
  countSessionBookings,
  getSessionRemainingCapacity,
  getAvailableTimeSlots,
  isSessionFull,
  SESSION_FULL_MESSAGE,
} from '../utils/sessionCapacity';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import { searchPatients, getPatientQuickView } from '../utils/patientSearch';
import { getPhn } from '../utils/patientId';

export function AppointmentsPage() {
  const location = useLocation();
  const locationState = location.state as {
    patientId?: string;
    action?: 'book' | 'reschedule';
    appointmentType?: AppointmentType;
  } | null;
  const preselectedId = locationState?.patientId;
  const {
    patients,
    appointments,
    followUps,
    treatmentSummaries,
    addAppointment,
    confirmVisit,
    completeVisit,
    updateAppointmentStatus,
    rescheduleAppointment,
  } = useClinic();
  const { logAction } = useAudit();
  const { getActorName } = useAuth();
  const { showToast } = useToast();
  const { sessions, getMaxPatients } = useSessionSettings();

  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(() =>
    preselectedId ? patients.find((p) => p.id === preselectedId) ?? null : null
  );
  const [bookingType, setBookingType] = useState<AppointmentType>(
    () => locationState?.appointmentType ?? 'clinic'
  );
  const [bookingDate, setBookingDate] = useState('2026-06-12');
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [showAttendance, setShowAttendance] = useState<Appointment | null>(null);
  const [rescheduleAppt, setRescheduleAppt] = useState<Appointment | null>(null);
  const bookingRef = useRef<HTMLDivElement>(null);
  const openedRescheduleFromNav = useRef(false);

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const getAvailableSlots = useCallback(
    (sessionId: number, date: string, excludeApptId?: string) => {
      const max = getMaxPatients(sessionId);
      if (isSessionFull(appointments, sessionId, date, max, excludeApptId)) {
        return [];
      }
      return getAvailableTimeSlots(sessionId, date, appointments, excludeApptId);
    },
    [appointments, getMaxPatients]
  );

  useEffect(() => {
    if (locationState?.appointmentType) {
      setBookingType(locationState.appointmentType);
    }
  }, [locationState?.appointmentType]);

  useEffect(() => {
    if (locationState?.action === 'book' && bookingRef.current) {
      bookingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [locationState?.action, selectedPatient]);

  const openRescheduleForPatient = () => {
    if (!selectedPatient) return;
    const nextScheduled = appointments
      .filter((a) => a.patientId === selectedPatient.id && a.status === 'scheduled')
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    if (nextScheduled) {
      setRescheduleAppt(nextScheduled);
    }
  };

  useEffect(() => {
    if (
      locationState?.action === 'reschedule' &&
      selectedPatient &&
      !openedRescheduleFromNav.current
    ) {
      openRescheduleForPatient();
      openedRescheduleFromNav.current = true;
    }
  }, [locationState?.action, selectedPatient, appointments]);

  const searchResults = useMemo(
    () => (query.trim() ? searchPatients(query, patients) : []),
    [query]
  );

  const quickViewStats = selectedPatient
    ? getPatientQuickView(selectedPatient, appointments, treatmentSummaries, followUps)
    : null;

  const tableData = selectedPatient
    ? appointments.filter((a) => a.patientId === selectedPatient.id)
    : appointments;

  const attendanceTarget = useMemo(() => {
    if (!selectedPatient) return null;
    const today = new Date().toISOString().slice(0, 10);
    const scheduled = appointments
      .filter((a) => a.patientId === selectedPatient.id && a.status === 'scheduled')
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
    const todayAppts = scheduled.filter((a) => a.date === today);
    return todayAppts[0] ?? scheduled[0] ?? null;
  }, [selectedPatient, appointments]);

  const scheduledCount = useMemo(() => {
    if (!selectedPatient) return 0;
    return appointments.filter(
      (a) => a.patientId === selectedPatient.id && a.status === 'scheduled'
    ).length;
  }, [selectedPatient, appointments]);

  const handlePresent = () => {
    if (!showAttendance) return;
    const appt = showAttendance;
    const nurseName = getActorName();
    const phnNo = getPhn(appt);
    const updatedAppt = confirmVisit(appt.id);

    if (!updatedAppt) return;

    logAction({
      actionType: 'attendance_present',
      nurseName,
      patientId: appt.patientId,
      patientName: appt.patientName,
      phlNo: phnNo,
      description: `${nurseName} confirmed PHN ${phnNo} (${appt.patientName}) · Queue #${updatedAppt.queueNumber}`,
      metadata: { appointmentId: appt.id, queueNumber: updatedAppt.queueNumber },
    });

    setShowAttendance(null);
    if (updatedAppt.appointmentType === 'clinic') {
      completeVisit(updatedAppt.id);
      logAction({
        actionType: 'visit_completed',
        nurseName,
        patientId: updatedAppt.patientId,
        patientName: updatedAppt.patientName,
        phlNo: phnNo,
        description: `Visit completed for PHN ${phnNo}`,
      });
      showToast(`Clinic visit confirmed and completed · Queue #${updatedAppt.queueNumber}`);
      return;
    } else {
      showToast(`Blood collection confirmed · Queue #${updatedAppt.queueNumber}`);
    }
  };

  const handleBook = (sessionOverride?: number, timeOverride?: string) => {
    const session = sessionOverride ?? selectedSession;
    const time = timeOverride ?? selectedTime;
    if (!selectedPatient || !time) return;
    if (bookingType === 'clinic' && !session) return;

    const nurseName = getActorName();
    const phnNo = getPhn(selectedPatient);
    const sessionId = bookingType === 'clinic' ? session! : 1;

    if (bookingType === 'clinic' && session) {
      const max = getMaxPatients(session);
      if (isSessionFull(appointments, session, bookingDate, max, rescheduleAppt?.id)) {
        showToast(SESSION_FULL_MESSAGE, 'error');
        return;
      }
    }

    addAppointment({
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      phnNo,
      clinicNumber: selectedPatient.clinicNumber,
      appointmentType: bookingType,
      bookColour: bookingType === 'clinic' ? getBookColourForSession(sessionId) : 'Green',
      date: bookingDate,
      session: sessionId,
      time,
      status: 'scheduled',
      bookedBy: nurseName,
    });
    logAction({
      actionType: 'appointment_booking',
      nurseName,
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      phlNo: phnNo,
      description: `${nurseName} booked ${bookingType} for PHN ${phnNo} on ${formatDate(bookingDate)} at ${formatTime(time)}`,
    });
    showToast('Appointment Booked Successfully');
    setSelectedSession(null);
    setSelectedTime('');
  };

  const handleSessionSelect = (sessionId: number) => {
    const max = getMaxPatients(sessionId);
    if (isSessionFull(appointments, sessionId, bookingDate, max, rescheduleAppt?.id)) {
      showToast(SESSION_FULL_MESSAGE, 'error');
      return;
    }
    const slots = getAvailableSlots(sessionId, bookingDate, rescheduleAppt?.id);
    if (slots.length === 0) {
      showToast(SESSION_FULL_MESSAGE, 'error');
      return;
    }
    setSelectedSession(sessionId);
    setSelectedTime(slots[0] ?? '');
  };

  const sessionSlots = selectedSession
    ? getAvailableSlots(selectedSession, bookingDate, rescheduleAppt?.id)
    : [];

  const columns = [
    {
      key: 'phnNo',
      header: 'PHN',
      sortable: true,
      render: (row: Appointment) => (
        <span className="font-mono text-xs text-[#2196F3]">{getPhn(row)}</span>
      ),
    },
    {
      key: 'appointmentType',
      header: 'Type',
      render: (row: Appointment) => (
        <span className="text-xs capitalize">{row.appointmentType === 'blood' ? 'Blood' : 'Clinic'}</span>
      ),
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
    {
      key: 'queueNumber',
      header: 'Queue',
      render: (row: Appointment) => row.queueNumber ?? '—',
    },
    {
      key: 'patientName',
      header: 'Patient',
      sortable: true,
      render: (row: Appointment) => (
        <span className="font-medium">{row.patientName}</span>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (row: Appointment) => (
        <span className={DATE_DISPLAY_CLASS}>{formatDate(row.date)}</span>
      ),
    },
    {
      key: 'time',
      header: 'Time',
      render: (row: Appointment) => (
        <span className={TIME_DISPLAY_CLASS}>{formatTime(row.time)}</span>
      ),
    },
    {
      key: 'session',
      header: 'Slot',
      render: (row: Appointment) => `${row.bookColour} · ${formatTime(row.time)}`,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Appointment) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: Appointment) => (
        <div className="flex flex-wrap gap-2">
          {row.status === 'scheduled' && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAttendance(row);
                }}
                className="text-xs px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#00C853]/15 to-[#2196F3]/15 text-green-700 font-medium hover:from-[#00C853]/25"
              >
                Mark Attendance
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setRescheduleAppt(row);
                }}
                className="text-xs px-3 py-1.5 rounded-xl glass text-[#2196F3] font-medium hover:bg-white/15 flex items-center gap-1"
              >
                <CalendarClock className="h-3 w-3" />
                Reschedule
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
    <PageTransition instant>
      {selectedPatient && (
        <GlassCard glow className="mb-6 border border-[#00C853]/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-[#2196F3] font-semibold mb-1">
                Appointment Profile
              </p>
              <h2 className="text-xl font-bold text-text-primary truncate">{selectedPatient.name}</h2>
              <p className="text-sm text-text-secondary font-mono mt-0.5">
                PHN {getPhn(selectedPatient)} · Clinic {selectedPatient.clinicNumber}
              </p>
              {attendanceTarget ? (
                <p className="text-xs text-text-secondary mt-2">
                  Next to mark: {formatDate(attendanceTarget.date)} · {formatTime(attendanceTarget.time)} ·{' '}
                  {APPOINTMENT_TYPE_LABELS[attendanceTarget.appointmentType]} · {attendanceTarget.bookColour}
                  {scheduledCount > 1 ? ` · ${scheduledCount} scheduled` : ''}
                </p>
              ) : (
                <p className="text-xs text-text-secondary mt-2">No scheduled appointments pending attendance</p>
              )}
            </div>
            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              {attendanceTarget && <StatusBadge status={attendanceTarget.status} />}
              <Button
                size="lg"
                className="w-full sm:w-auto shadow-lg"
                disabled={!attendanceTarget}
                onClick={() => attendanceTarget && setShowAttendance(attendanceTarget)}
              >
                <UserCheck className="h-5 w-5" />
                Mark Attendance
              </Button>
            </div>
          </div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <GlassCard glow>
          <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Search className="h-4 w-4 text-[#2196F3]" />
            Search by PHN or Clinic Number
          </h3>
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchResults.length === 1) {
                setSelectedPatient(searchResults[0]);
                setQuery('');
              }
            }}
            placeholder="PHN Number · Clinic Number · Name"
            className="glass-input w-full rounded-2xl px-4 py-3.5 text-sm mb-4"
          />
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {(query ? searchResults : patients.slice(0, 5)).map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedPatient(p);
                  setQuery('');
                }}
                className={`w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-all ${
                  selectedPatient?.id === p.id
                    ? 'bg-gradient-to-r from-[#00C853]/15 to-[#2196F3]/15 ring-1 ring-[#2196F3]/30'
                    : 'glass hover:bg-white/15'
                }`}
              >
                <User className="h-4 w-4 text-[#2196F3] shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{p.name}</p>
                  <p className="text-xs text-text-secondary font-mono">{getPhn(p)} · {p.clinicNumber}</p>
                </div>
              </button>
            ))}
          </div>
        </GlassCard>

        {selectedPatient && quickViewStats ? (
          <PatientQuickView
            patient={selectedPatient}
            stats={quickViewStats}
            onReschedule={openRescheduleForPatient}
          />
        ) : (
          <GlassCard glow>
            <div className="flex flex-col items-center justify-center py-12 text-text-secondary">
              <User className="h-12 w-12 opacity-30 mb-3" />
              <p className="text-sm">Search by PHN or Clinic Number to view patient quick profile</p>
            </div>
          </GlassCard>
        )}
      </div>

      {selectedPatient && (
        <div ref={bookingRef}>
        <GlassCard className="mb-8" glow>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary-green" />
                Book Appointment
              </h3>
              <p className="text-sm text-text-secondary mt-1">
                PHN {getPhn(selectedPatient)} · {selectedPatient.name}
              </p>
            </div>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => {
                setBookingDate(e.target.value);
                setSelectedSession(null);
                setSelectedTime('');
              }}
              className="glass-input rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="flex gap-2 mb-4 p-1 glass rounded-xl w-fit">
            {([
              { id: 'clinic' as const, label: 'Clinic Visit' },
              { id: 'blood' as const, label: 'Blood Collection' },
            ]).map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setBookingType(id);
                  setSelectedSession(null);
                  setSelectedTime('');
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  bookingType === id
                    ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white'
                    : 'text-text-secondary hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {bookingType === 'clinic' ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
            {sessions.map((session) => {
              const max = session.maxPatients;
              const booked = countSessionBookings(
                appointments,
                session.id,
                bookingDate,
                rescheduleAppt?.id
              );
              const full = isSessionFull(
                appointments,
                session.id,
                bookingDate,
                max,
                rescheduleAppt?.id
              );
              const remaining = getSessionRemainingCapacity(
                appointments,
                session.id,
                bookingDate,
                max,
                rescheduleAppt?.id
              );
              const isSelected = selectedSession === session.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  disabled={full}
                  onClick={() => handleSessionSelect(session.id)}
                  className={`rounded-2xl p-3 text-left transition-all duration-200 border ${
                    full
                      ? 'glass border-red-500/30 opacity-75 cursor-not-allowed'
                      : isSelected
                        ? 'bg-gradient-to-br from-[#00C853]/20 to-[#2196F3]/20 border-[#2196F3]/40 shadow-md ring-2 ring-[#00C853]/30'
                        : 'glass border-white/25 hover:border-[#2196F3]/30'
                  }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide">
                    {session.label.split(' · ')[0]}
                  </p>
                  <p className="text-sm font-bold text-text-primary mt-1">
                    {formatSessionTime(session.startTime, session.endTime)}
                  </p>
                  <p className="text-[10px] text-text-secondary mt-0.5">
                    Max {max} patients · {booked} booked
                  </p>
                  <p
                    className={`text-xs mt-1 font-medium ${full ? 'text-red-500' : 'text-primary-green'}`}
                  >
                    {full ? 'Session full' : `${remaining} available`}
                  </p>
                </button>
              );
            })}
          </div>
          ) : (
          <div className="animate-fade-in mb-4">
            <p className="text-sm font-medium text-text-primary mb-2">Select blood collection time</p>
            <div className="flex flex-wrap gap-2">
              {BLOOD_TIME_SLOTS.filter(
                (slot) =>
                  !appointments.some(
                    (a) =>
                      a.date === bookingDate &&
                      a.appointmentType === 'blood' &&
                      a.time === slot &&
                      a.status !== 'cancelled'
                  )
              ).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedTime(slot)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    selectedTime === slot
                      ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-md'
                      : 'glass hover:bg-white/15'
                  }`}
                >
                  {formatTime(slot)}
                </button>
              ))}
            </div>
          </div>
          )}

          {(bookingType === 'clinic' ? selectedSession : selectedTime) && (
            <div className="animate-fade-in">
              {bookingType === 'clinic' && selectedSession && (
                <>
                  {isSessionFull(
                    appointments,
                    selectedSession,
                    bookingDate,
                    getMaxPatients(selectedSession),
                    rescheduleAppt?.id
                  ) ? (
                    <p className="text-sm text-red-500 mb-4 glass rounded-xl px-3 py-2">
                      {SESSION_FULL_MESSAGE}
                    </p>
                  ) : (
              <>
              <p className="text-sm font-medium text-text-primary mb-2">Select time slot</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {sessionSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedTime(slot)}
                    className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                      selectedTime === slot
                        ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-md'
                        : 'glass hover:bg-white/15'
                    }`}
                  >
                    {formatTime(slot)}
                  </button>
                ))}
              </div>
              </>
                  )}
              </>
              )}
              <div className="flex justify-end">
                <Button
                  onClick={() => handleBook()}
                  disabled={
                    bookingType === 'clinic'
                      ? !selectedTime ||
                        isSessionFull(
                          appointments,
                          selectedSession!,
                          bookingDate,
                          getMaxPatients(selectedSession!),
                          rescheduleAppt?.id
                        )
                      : !selectedTime
                  }
                >
                  Book {bookingType === 'clinic' ? 'Clinic Visit' : 'Blood Collection'}
                </Button>
              </div>
            </div>
          )}
        </GlassCard>
        </div>
      )}

      <GlassCard>
        <h3 className="font-semibold text-text-primary mb-1">
          {selectedPatient ? `Appointments — PHN ${getPhn(selectedPatient)}` : 'Clinic Appointments'}
        </h3>
        <p className="text-xs text-text-secondary mb-4">
          Scheduled appointments can be rescheduled. Reschedule history appears in patient profile.
        </p>
        <GlassTable<Appointment>
          columns={columns}
          data={tableData}
          searchKeys={['phlNo', 'patientName', 'date']}
          searchPlaceholder="Filter by PHN, name, date..."
        />
      </GlassCard>

      <AnimatePresence>
        {showAttendance && (
          <Modal key="attendance" onClose={() => setShowAttendance(null)} title="Mark Attendance">
            <p className="text-sm text-text-secondary mb-1">
              <strong>{showAttendance.patientName}</strong>
            </p>
            <p className="text-xs text-text-secondary mb-1 font-mono">
              PHN {getPhn(showAttendance)}
            </p>
            <p className="text-xs text-text-secondary mb-4">
              {formatDate(showAttendance.date)} · {formatTime(showAttendance.time)} ·{' '}
              {APPOINTMENT_TYPE_LABELS[showAttendance.appointmentType]} · {showAttendance.bookColour} book
            </p>
            <div className="grid grid-cols-3 gap-3">
              <Button onClick={handlePresent}>Present</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  updateAppointmentStatus(showAttendance.id, 'absent');
                  logAction({
                    actionType: 'attendance_absent',
                    nurseName: getActorName(),
                    patientId: showAttendance.patientId,
                    patientName: showAttendance.patientName,
                    phlNo: showAttendance.phlNo,
                    description: `Marked PHN ${getPhn(showAttendance)} absent`,
                  });
                  showToast('Marked absent');
                  setShowAttendance(null);
                }}
              >
                Absent
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  updateAppointmentStatus(showAttendance.id, 'cancelled');
                  logAction({
                    actionType: 'attendance_cancelled',
                    nurseName: getActorName(),
                    patientId: showAttendance.patientId,
                    patientName: showAttendance.patientName,
                    phlNo: showAttendance.phlNo,
                    description: `Cancelled appointment for PHN ${getPhn(showAttendance)}`,
                  });
                  showToast('Appointment cancelled');
                  setShowAttendance(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </Modal>
        )}

        {rescheduleAppt && (
          <RescheduleModal
            key="reschedule"
            appointment={rescheduleAppt}
            appointments={appointments}
            onClose={() => setRescheduleAppt(null)}
            onConfirm={(date, session, time) => {
              const nurseName = getActorName();
              const record = rescheduleAppointment(rescheduleAppt.id, {
                date,
                session,
                time,
                rescheduledBy: nurseName,
              });
              logAction({
                actionType: 'appointment_reschedule',
                nurseName,
                patientId: rescheduleAppt.patientId,
                patientName: rescheduleAppt.patientName,
                phlNo: rescheduleAppt.phlNo,
                description: `${nurseName} rescheduled PHN ${getPhn(rescheduleAppt)}: ${formatDate(record.oldDate)} ${formatTime(record.oldTime)} → ${formatDate(record.newDate)} ${formatTime(record.newTime)}`,
                metadata: { rescheduleId: record.id },
              });
              showToast('Appointment Rescheduled');
              setRescheduleAppt(null);
            }}
          />
        )}
      </AnimatePresence>
    </PageTransition>
    </>
  );
}

function RescheduleModal({
  appointment,
  appointments,
  onClose,
  onConfirm,
}: {
  appointment: Appointment;
  appointments: Appointment[];
  onClose: () => void;
  onConfirm: (date: string, session: number, time: string) => void;
}) {
  const { sessions, getMaxPatients } = useSessionSettings();
  const { showToast } = useToast();
  const [date, setDate] = useState(appointment.date);
  const [session, setSession] = useState(appointment.session);
  const [time, setTime] = useState(appointment.time);

  const slots =
    session && date
      ? getAvailableTimeSlots(session, date, appointments, appointment.id)
      : [];

  const sessionFull =
    session && date
      ? isSessionFull(appointments, session, date, getMaxPatients(session), appointment.id)
      : false;

  const handleConfirm = () => {
    if (!session || !time) return;
    if (isSessionFull(appointments, session, date, getMaxPatients(session), appointment.id)) {
      showToast(SESSION_FULL_MESSAGE, 'error');
      return;
    }
    onConfirm(date, session, time);
  };

  return (
    <Modal onClose={onClose} title="Reschedule Appointment" size="md">
      <p className="text-sm text-text-secondary mb-1">{appointment.patientName}</p>
      <p className="text-xs font-mono text-[#2196F3] mb-4">PHN {getPhn(appointment)}</p>
      <p className="text-xs text-text-secondary mb-4 glass rounded-xl px-3 py-2">
        Current: {formatDate(appointment.date)} · Session 0{appointment.session} ·{' '}
        {formatTime(appointment.time)}
      </p>

      <label className="block text-xs text-text-secondary mb-1">New Date</label>
      <input
        type="date"
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
          setTime('');
        }}
        className="glass-input w-full rounded-xl px-3 py-2 text-sm mb-4"
      />

      <label className="block text-xs text-text-secondary mb-2">New Session</label>
      <div className="grid grid-cols-2 gap-2 mb-4">
        {sessions.map((s) => {
          const max = s.maxPatients;
          const full = isSessionFull(appointments, s.id, date, max, appointment.id);
          return (
            <button
              key={s.id}
              type="button"
              disabled={full}
              onClick={() => {
                if (full) {
                  showToast(SESSION_FULL_MESSAGE, 'error');
                  return;
                }
                setSession(s.id);
                setTime('');
              }}
              className={`rounded-xl px-3 py-2 text-sm font-medium transition-all text-left ${
                full
                  ? 'glass opacity-60 cursor-not-allowed text-red-500'
                  : session === s.id
                    ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white'
                    : 'glass hover:bg-white/15'
              }`}
            >
              {s.label}
              <span className="block text-[10px] mt-0.5 opacity-80">
                {full ? 'Session full' : `Max ${max}`}
              </span>
            </button>
          );
        })}
      </div>

      {sessionFull && (
        <p className="text-sm text-red-500 mb-4">{SESSION_FULL_MESSAGE}</p>
      )}

      {session && !sessionFull && (
        <>
          <label className="block text-xs text-text-secondary mb-2">New Time</label>
          <div className="flex flex-wrap gap-2 mb-6">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTime(slot)}
                className={`rounded-xl px-3 py-1.5 text-sm ${
                  time === slot
                    ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white'
                    : 'glass hover:bg-white/15'
                }`}
              >
                {formatTime(slot)}
              </button>
            ))}
            {slots.length === 0 && (
              <p className="text-sm text-text-secondary">No time slots available</p>
            )}
          </div>
        </>
      )}

      <div className="flex gap-3">
        <Button
          className="flex-1"
          disabled={!date || !session || !time || sessionFull}
          onClick={handleConfirm}
        >
          Save Changes
        </Button>
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
}
