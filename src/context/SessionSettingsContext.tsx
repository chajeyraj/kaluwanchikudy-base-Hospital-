import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type { SessionConfig } from '../types';
import { COLOUR_SLOTS } from '../data/clinicConfig';
import { getDefaultMaxPatients } from '../utils/sessionCapacity';

const STORAGE_KEY = 'hcams_session_settings';

function buildDefaultSessions(): SessionConfig[] {
  return COLOUR_SLOTS.map((s) => ({
    id: s.id,
    label: `${s.bookColour} · ${s.label}`,
    startTime: s.startTime,
    endTime: s.endTime,
    maxPatients: getDefaultMaxPatients(s.id),
  }));
}

function loadSessions(): SessionConfig[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return buildDefaultSessions();
    const parsed = JSON.parse(stored) as SessionConfig[];
    return buildDefaultSessions().map((defaults) => {
      const saved = parsed.find((s) => s.id === defaults.id);
      if (!saved) return defaults;
      return {
        ...defaults,
        startTime: saved.startTime ?? defaults.startTime,
        endTime: saved.endTime ?? defaults.endTime,
        maxPatients:
          typeof saved.maxPatients === 'number' && saved.maxPatients > 0
            ? saved.maxPatients
            : defaults.maxPatients,
      };
    });
  } catch {
    return buildDefaultSessions();
  }
}

interface SessionSettingsContextType {
  sessions: SessionConfig[];
  saveSessions: (next: SessionConfig[]) => void;
  getMaxPatients: (sessionId: number) => number;
  getSession: (sessionId: number) => SessionConfig | undefined;
}

const SessionSettingsContext = createContext<SessionSettingsContextType | null>(null);

export function SessionSettingsProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<SessionConfig[]>(loadSessions);

  const saveSessions = useCallback((next: SessionConfig[]) => {
    setSessions(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const getMaxPatients = useCallback(
    (sessionId: number) =>
      sessions.find((s) => s.id === sessionId)?.maxPatients ??
      getDefaultMaxPatients(sessionId),
    [sessions]
  );

  const getSession = useCallback(
    (sessionId: number) => sessions.find((s) => s.id === sessionId),
    [sessions]
  );

  const value = useMemo(
    () => ({ sessions, saveSessions, getMaxPatients, getSession }),
    [sessions, saveSessions, getMaxPatients, getSession]
  );

  return (
    <SessionSettingsContext.Provider value={value}>{children}</SessionSettingsContext.Provider>
  );
}

export function useSessionSettings() {
  const ctx = useContext(SessionSettingsContext);
  if (!ctx) {
    throw new Error('useSessionSettings must be used within SessionSettingsProvider');
  }
  return ctx;
}

/** Static defaults for modules that only need labels (e.g. reports). */
export const DEFAULT_SESSIONS = buildDefaultSessions();
