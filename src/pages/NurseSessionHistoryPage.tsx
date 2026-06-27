import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, DATE_DISPLAY_CLASS } from '../data/mockData';

export function NurseSessionHistoryPage() {
  const { getSessionsForNurse } = useAudit();
  const { nurseSession } = useAuth();

  if (!nurseSession) {
    return (
      <PageTransition>
        <GlassCard className="text-center py-12">
          <p className="text-text-secondary">Start a nurse session to view your session history.</p>
        </GlassCard>
      </PageTransition>
    );
  }

  const sessions = getSessionsForNurse(nurseSession.nurseName).filter((s) => s.logoutTime);

  return (
    <PageTransition>
      <GlassCard glow>
        <h2 className="text-lg font-semibold text-text-primary mb-1">Nurse Session History</h2>
        <p className="text-sm text-text-secondary mb-6">
          Completed sessions for {nurseSession.nurseName}
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-white/20">
                {[
                  'Login',
                  'Logout',
                  'Hours',
                  'Bookings',
                  'Present',
                  'Summaries',
                  'Device',
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2 text-left text-xs font-semibold uppercase text-text-secondary"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="px-3 py-3 text-sm">
                    <span className={DATE_DISPLAY_CLASS}>{formatDateTime(s.loginTime)}</span>
                  </td>
                  <td className="px-3 py-3 text-sm">
                    {s.logoutTime
                      ? formatDateTime(s.logoutTime)
                      : '—'}
                  </td>
                  <td className="px-3 py-3 text-sm font-medium text-[#2196F3]">
                    {s.totalHours != null ? `${s.totalHours.toFixed(1)}h` : '—'}
                  </td>
                  <td className="px-3 py-3 text-sm">{s.appointmentsBooked ?? 0}</td>
                  <td className="px-3 py-3 text-sm">{s.presentMarkCount ?? 0}</td>
                  <td className="px-3 py-3 text-sm">{s.treatmentSummariesAdded ?? 0}</td>
                  <td className="px-3 py-3 text-sm text-text-secondary">{s.deviceInfo}</td>
                </tr>
              ))}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-text-secondary">
                    No completed sessions yet. Use Change Nurse to end a shift and save history.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </PageTransition>
  );
}
