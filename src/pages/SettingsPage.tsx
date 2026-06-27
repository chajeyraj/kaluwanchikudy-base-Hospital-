import { useState, useEffect } from 'react';
import { Clock, Save, Users } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingInput';
import { useSessionSettings } from '../context/SessionSettingsContext';
import { useToast } from '../context/ToastContext';
import type { SessionConfig } from '../types';

export function SettingsPage() {
  const { sessions, saveSessions } = useSessionSettings();
  const { showToast } = useToast();
  const [draft, setDraft] = useState<SessionConfig[]>(sessions);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(sessions);
  }, [sessions]);

  const updateSession = (
    id: number,
    field: 'startTime' | 'endTime' | 'maxPatients',
    value: string
  ) => {
    setDraft((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        if (field === 'maxPatients') {
          const n = parseInt(value, 10);
          return { ...s, maxPatients: Number.isNaN(n) ? s.maxPatients : Math.max(1, n) };
        }
        return { ...s, [field]: value };
      })
    );
  };

  const handleSave = () => {
    setSaving(true);
    saveSessions(draft);
    showToast('Session configuration saved');
    setSaving(false);
  };

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto space-y-6">
        <GlassCard glow>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C853] to-[#2196F3]">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Appointment Sessions</h3>
              <p className="text-sm text-text-secondary">
                Configure session times and maximum patients per daily session
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {draft.map((session) => (
              <div key={session.id} className="glass rounded-2xl p-4 space-y-4">
                <div>
                  <p className="text-sm font-semibold text-text-primary">{session.label}</p>
                  <p className="text-xs text-text-secondary">Session {session.id}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FloatingInput
                    label="Start Time"
                    name={`start-${session.id}`}
                    type="time"
                    value={session.startTime}
                    onChange={(v) => updateSession(session.id, 'startTime', v)}
                  />
                  <FloatingInput
                    label="End Time"
                    name={`end-${session.id}`}
                    type="time"
                    value={session.endTime}
                    onChange={(v) => updateSession(session.id, 'endTime', v)}
                  />
                  <FloatingInput
                    label="Max Patients"
                    name={`max-${session.id}`}
                    type="number"
                    value={String(session.maxPatients)}
                    onChange={(v) => updateSession(session.id, 'maxPatients', v)}
                  />
                </div>
                <p className="text-xs text-text-secondary flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  Up to {session.maxPatients} clinic appointments per day for this session
                </p>
              </div>
            ))}
          </div>

          <Button className="mt-6" onClick={handleSave} loading={saving}>
            <Save className="h-4 w-4" />
            Save Session Configuration
          </Button>
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-text-primary mb-2">Treatment Summary Templates</h3>
          <p className="text-sm text-text-secondary mb-4">
            Build dynamic treatment forms with drag-and-drop field configuration.
          </p>
          <a href="/admin/templates">
            <Button>Open Template Builder</Button>
          </a>
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-text-primary mb-2">Nurse Management</h3>
          <p className="text-sm text-text-secondary mb-4">
            Add, edit, or deactivate nurse accounts and permissions.
          </p>
          <Button variant="secondary">Manage Nurses</Button>
        </GlassCard>
      </div>
    </PageTransition>
  );
}
