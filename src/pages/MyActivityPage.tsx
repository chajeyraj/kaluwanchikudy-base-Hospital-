import { useMemo } from 'react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import { formatDate, DATE_DISPLAY_CLASS, TIME_DISPLAY_CLASS } from '../data/mockData';

export function MyActivityPage() {
  const { logs } = useAudit();
  const { getActorName } = useAuth();
  const nurseName = getActorName();

  const myLogs = useMemo(
    () => logs.filter((l) => l.nurseName === nurseName),
    [logs, nurseName]
  );

  return (
    <PageTransition>
      <GlassCard glow>
        <h2 className="text-lg font-semibold text-text-primary mb-1">My Activity</h2>
        <p className="text-sm text-text-secondary mb-6">
          Actions recorded for {nurseName}
        </p>
        <div className="relative pl-6 space-y-3 max-h-[600px] overflow-y-auto">
          <div className="absolute left-[7px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#00C853] to-[#2196F3] opacity-30" />
          {myLogs.map((log) => (
            <div key={log.id} className="relative glass rounded-xl px-4 py-3">
              <div className="absolute -left-6 top-4 h-3 w-3 rounded-full bg-[#2196F3] ring-4 ring-white/20" />
              <p className="text-sm text-text-primary">{log.description}</p>
              <p className="text-xs text-text-secondary mt-1">
                <span className={DATE_DISPLAY_CLASS}>{formatDate(log.date)}</span> · <span className={TIME_DISPLAY_CLASS}>{log.time}</span>
                {log.phlNo && ` · PHN ${log.phlNo}`}
              </p>
            </div>
          ))}
          {myLogs.length === 0 && (
            <p className="text-sm text-text-secondary py-8 text-center">No activity recorded yet</p>
          )}
        </div>
      </GlassCard>
    </PageTransition>
  );
}
