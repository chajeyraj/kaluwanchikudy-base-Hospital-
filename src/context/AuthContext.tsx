import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { NurseSession, User, UserRole } from '../types';
import { useAudit } from './AuditContext';

interface AuthContextType {
  user: User | null;
  nurseSession: NurseSession | null;
  isAuthenticated: boolean;
  needsNurseSession: boolean;
  login: (username: string, password: string, role: UserRole) => boolean;
  setNurseName: (name: string) => void;
  /** End current nurse shift — shared account stays logged in. */
  changeNurse: () => NurseSession | null;
  /** Full sign-out — clears authentication entirely. */
  logoutAccount: () => void;
  getActorName: () => string;
}

const AuthContext = createContext<AuthContextType | null>(null);

const MOCK_USERS: Record<string, { password: string; role: UserRole; id: string }> = {
  admin: { password: 'admin123', role: 'admin', id: 'u1' },
  nurse: { password: 'nurse123', role: 'nurse', id: 'u2' },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const { logAction, startNurseSession, endNurseSession } = useAudit();

  const [user, setUser] = useState<User | null>(() => {
    const stored = sessionStorage.getItem('hcams_user');
    return stored ? JSON.parse(stored) : null;
  });

  const [nurseSession, setNurseSession] = useState<NurseSession | null>(() => {
    const stored = sessionStorage.getItem('hcams_nurse');
    return stored ? JSON.parse(stored) : null;
  });

  const needsNurseSession = user?.role === 'nurse' && !nurseSession;

  const getActorName = useCallback(() => {
    if (nurseSession?.nurseName) return nurseSession.nurseName;
    return user?.username ?? 'Unknown';
  }, [nurseSession, user]);

  const login = useCallback(
    (username: string, password: string, role: UserRole) => {
      const cred = MOCK_USERS[username];
      if (cred && cred.password === password && cred.role === role) {
        const u: User = { id: cred.id, username, role };
        setUser(u);
        sessionStorage.setItem('hcams_user', JSON.stringify(u));
        if (role === 'admin') {
          logAction({
            actionType: 'login',
            nurseName: username,
            description: `Administrator ${username} logged in`,
          });
        }
        return true;
      }
      return false;
    },
    [logAction]
  );

  const setNurseName = useCallback(
    (name: string) => {
      const session = startNurseSession(name);
      setNurseSession(session);
      sessionStorage.setItem('hcams_nurse', JSON.stringify(session));
      logAction({
        actionType: 'login',
        nurseName: name,
        description: `Nurse ${name} started session`,
        metadata: { sessionId: session.id },
      });
    },
    [startNurseSession, logAction]
  );

  const changeNurse = useCallback((): NurseSession | null => {
    if (!nurseSession) return null;

    const closed = endNurseSession(nurseSession.id);
    logAction({
      actionType: 'nurse_change',
      nurseName: nurseSession.nurseName,
      description: `Nurse ${nurseSession.nurseName} changed shift (${closed?.totalHours?.toFixed(1) ?? 0}h · ${closed?.appointmentsBooked ?? 0} bookings · ${closed?.presentMarkCount ?? 0} present · ${closed?.treatmentSummariesAdded ?? 0} summaries)`,
      metadata: {
        sessionId: nurseSession.id,
        logoutTime: closed?.logoutTime,
        totalHours: closed?.totalHours,
        appointmentsBooked: closed?.appointmentsBooked,
        presentMarkCount: closed?.presentMarkCount,
        treatmentSummariesAdded: closed?.treatmentSummariesAdded,
      },
    });

    setNurseSession(null);
    sessionStorage.removeItem('hcams_nurse');
    return closed;
  }, [nurseSession, endNurseSession, logAction]);

  const logoutAccount = useCallback(() => {
    if (nurseSession) {
      const closed = endNurseSession(nurseSession.id);
      logAction({
        actionType: 'logout',
        nurseName: nurseSession.nurseName,
        description: `Nurse ${nurseSession.nurseName} signed out of shared account`,
        metadata: { sessionId: nurseSession.id, totalHours: closed?.totalHours },
      });
    } else if (user?.role === 'admin') {
      logAction({
        actionType: 'logout',
        nurseName: user.username,
        description: `Administrator ${user.username} logged out`,
      });
    }

    setUser(null);
    setNurseSession(null);
    sessionStorage.removeItem('hcams_user');
    sessionStorage.removeItem('hcams_nurse');
  }, [nurseSession, user, endNurseSession, logAction]);

  return (
    <AuthContext.Provider
      value={{
        user,
        nurseSession,
        isAuthenticated: !!user,
        needsNurseSession,
        login,
        setNurseName,
        changeNurse,
        logoutAccount,
        getActorName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
