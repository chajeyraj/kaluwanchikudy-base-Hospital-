import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type {
  AuditLog,
  AuditActionType,
  NursePerformanceStats,
  NurseSession,
} from '../types';
import {
  calculateSessionHours,
  formatTimestamp,
  generateId,
  getDeviceInfo,
  getMockIpAddress,
} from '../utils/deviceInfo';

interface LogActionParams {
  actionType: AuditActionType;
  nurseName: string;
  description: string;
  patientId?: string;
  patientName?: string;
  phlNo?: string;
  metadata?: Record<string, unknown>;
}

interface SessionEndStats {
  appointmentsBooked: number;
  presentMarkCount: number;
  treatmentSummariesAdded: number;
  totalHours: number;
}

interface AuditContextType {
  logs: AuditLog[];
  sessions: NurseSession[];
  logAction: (params: LogActionParams) => AuditLog;
  startNurseSession: (nurseName: string) => NurseSession;
  endNurseSession: (sessionId: string) => NurseSession | null;
  getSessionsForNurse: (nurseName: string) => NurseSession[];
  getNurseStats: () => NursePerformanceStats[];
  getTimeline: (filters?: {
    nurseName?: string;
    date?: string;
    actionType?: AuditActionType;
  }) => AuditLog[];
}

const AuditContext = createContext<AuditContextType | null>(null);

const LOGS_KEY = 'hcams_audit_logs';
const SESSIONS_KEY = 'hcams_nurse_sessions';

function loadLogs(): AuditLog[] {
  try {
    const stored = localStorage.getItem(LOGS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function loadSessions(): NurseSession[] {
  try {
    const stored = localStorage.getItem(SESSIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function computeSessionStats(
  session: NurseSession,
  logs: AuditLog[],
  endTime: string
): SessionEndStats {
  const sessionLogs = logs.filter(
    (l) =>
      l.nurseName === session.nurseName &&
      l.timestamp >= session.loginTime &&
      l.timestamp <= endTime
  );

  return {
    appointmentsBooked: sessionLogs.filter(
      (l) => l.actionType === 'appointment_booking'
    ).length,
    presentMarkCount: sessionLogs.filter(
      (l) => l.actionType === 'attendance_present'
    ).length,
    treatmentSummariesAdded: sessionLogs.filter(
      (l) => l.actionType === 'treatment_summary'
    ).length,
    totalHours: calculateSessionHours(session.loginTime, endTime),
  };
}

export function AuditProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<AuditLog[]>(loadLogs);
  const [sessions, setSessions] = useState<NurseSession[]>(loadSessions);

  const logAction = useCallback((params: LogActionParams): AuditLog => {
    const now = new Date().toISOString();
    const { date, time } = formatTimestamp(now);
    const entry: AuditLog = {
      id: generateId('log'),
      nurseName: params.nurseName,
      actionType: params.actionType,
      patientId: params.patientId,
      patientName: params.patientName,
      phlNo: params.phlNo,
      description: params.description,
      date,
      time,
      timestamp: now,
      ipAddress: getMockIpAddress(),
      deviceInfo: getDeviceInfo(),
      metadata: params.metadata,
    };
    setLogs((prev) => {
      const next = [entry, ...prev];
      localStorage.setItem(LOGS_KEY, JSON.stringify(next));
      return next;
    });
    return entry;
  }, []);

  const startNurseSession = useCallback((nurseName: string): NurseSession => {
    const now = new Date().toISOString();
    const session: NurseSession = {
      id: generateId('session'),
      nurseName,
      loginTime: now,
      loginDate: now.split('T')[0],
      ipAddress: getMockIpAddress(),
      deviceInfo: getDeviceInfo(),
      appointmentsBooked: 0,
      presentMarkCount: 0,
      treatmentSummariesAdded: 0,
    };
    setSessions((prev) => {
      const next = [session, ...prev];
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(next));
      return next;
    });
    return session;
  }, []);

  const endNurseSession = useCallback(
    (sessionId: string): NurseSession | null => {
      const now = new Date().toISOString();
      let closedSession: NurseSession | null = null;

      setSessions((prev) => {
        const next = prev.map((s) => {
          if (s.id !== sessionId) return s;
          const stats = computeSessionStats(s, logs, now);
          closedSession = {
            ...s,
            logoutTime: now,
            totalHours: stats.totalHours,
            appointmentsBooked: stats.appointmentsBooked,
            presentMarkCount: stats.presentMarkCount,
            treatmentSummariesAdded: stats.treatmentSummariesAdded,
          };
          return closedSession;
        });
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(next));
        return next;
      });

      return closedSession;
    },
    [logs]
  );

  const getSessionsForNurse = useCallback(
    (nurseName: string) =>
      sessions
        .filter((s) => s.nurseName === nurseName)
        .sort((a, b) => b.loginTime.localeCompare(a.loginTime)),
    [sessions]
  );

  const getNurseStats = useCallback((): NursePerformanceStats[] => {
    const nurseNames = [...new Set(logs.map((l) => l.nurseName))];
    return nurseNames.map((nurseName) => {
      const nurseLogs = logs.filter((l) => l.nurseName === nurseName);
      const nurseSessions = sessions.filter((s) => s.nurseName === nurseName);
      return {
        nurseName,
        patientsRegistered: nurseLogs.filter(
          (l) => l.actionType === 'patient_registration'
        ).length,
        appointmentsBooked: nurseLogs.filter(
          (l) => l.actionType === 'appointment_booking'
        ).length,
        reschedules: nurseLogs.filter(
          (l) => l.actionType === 'appointment_reschedule'
        ).length,
        presentMarkings: nurseLogs.filter(
          (l) => l.actionType === 'attendance_present'
        ).length,
        treatmentSummaries: nurseLogs.filter(
          (l) => l.actionType === 'treatment_summary'
        ).length,
        followUpsScheduled: nurseLogs.filter((l) => l.actionType === 'follow_up')
          .length,
        totalWorkingHours: nurseSessions.reduce(
          (sum, s) => sum + (s.totalHours ?? 0),
          0
        ),
      };
    });
  }, [logs, sessions]);

  const getTimeline = useCallback(
    (filters?: {
      nurseName?: string;
      date?: string;
      actionType?: AuditActionType;
    }) => {
      return logs.filter((l) => {
        if (filters?.nurseName && l.nurseName !== filters.nurseName) return false;
        if (filters?.date && l.date !== filters.date) return false;
        if (filters?.actionType && l.actionType !== filters.actionType) return false;
        return true;
      });
    },
    [logs]
  );

  const value = useMemo(
    () => ({
      logs,
      sessions,
      logAction,
      startNurseSession,
      endNurseSession,
      getSessionsForNurse,
      getNurseStats,
      getTimeline,
    }),
    [
      logs,
      sessions,
      logAction,
      startNurseSession,
      endNurseSession,
      getSessionsForNurse,
      getNurseStats,
      getTimeline,
    ]
  );

  return (
    <AuditContext.Provider value={value}>{children}</AuditContext.Provider>
  );
}

export function useAudit() {
  const ctx = useContext(AuditContext);
  if (!ctx) throw new Error('useAudit must be used within AuditProvider');
  return ctx;
}
