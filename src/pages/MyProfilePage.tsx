import { Clock, User } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { useAuth } from '../context/AuthContext';
import { useAudit } from '../context/AuditContext';
import { formatDateTime, DATE_DISPLAY_CLASS } from '../data/mockData';

export function MyProfilePage() {
  const { user, nurseSession } = useAuth();
  const { sessions } = useAudit();

  const mySessions = sessions.filter(
    (s) => s.nurseName === nurseSession?.nurseName
  );
  const currentSession = nurseSession;
  const totalHours = mySessions.reduce((sum, s) => sum + (s.totalHours ?? 0), 0);

  return (
    <PageTransition>
      <GlassCard glow className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00C853] to-[#2196F3]">
            <User className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{nurseSession?.nurseName ?? user?.username}</h2>
            <p className="text-sm text-text-secondary capitalize">{user?.role} Account</p>
          </div>
        </div>

        {currentSession && (
          <div className="space-y-3">
            <div className="glass rounded-xl px-4 py-3">
              <p className="text-xs text-text-secondary">Current Session</p>
              <p className="text-sm font-medium mt-1 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#2196F3]" />
                Started <span className={DATE_DISPLAY_CLASS}>{formatDateTime(currentSession.loginTime)}</span>
              </p>
            </div>
            <div className="glass rounded-xl px-4 py-3">
              <p className="text-xs text-text-secondary">Total Working Hours (all sessions)</p>
              <p className="text-2xl font-bold text-primary-blue mt-1">{totalHours.toFixed(1)}h</p>
            </div>
            <div className="glass rounded-xl px-4 py-3">
              <p className="text-xs text-text-secondary">Device</p>
              <p className="text-sm font-medium mt-1">{currentSession.deviceInfo}</p>
            </div>
          </div>
        )}
      </GlassCard>
    </PageTransition>
  );
}
