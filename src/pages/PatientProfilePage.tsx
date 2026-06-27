import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Phone, Hash, MapPin, Calendar, ArrowLeft, Lock, Pencil, Droplets } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { Timeline } from '../components/ui/Timeline';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingInput';
import { Modal } from '../components/ui/Modal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { PatientQuickView } from '../components/patient/PatientQuickView';
import { useClinic } from '../context/ClinicContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { buildPatientTimeline, formatDate, formatTime, formatDateTime, DATE_DISPLAY_CLASS } from '../data/mockData';
import { getPatientQuickView } from '../utils/patientSearch';
import { getPhn } from '../utils/patientId';
import { DISEASE_CATEGORIES } from '../data/clinicConfig';
import type { DiseaseCategory } from '../types';

type Tab = 'overview' | 'timeline';

export function PatientProfilePage() {
  const { id } = useParams();
  const location = useLocation();
  const locationState = location.state as {
    tab?: 'overview' | 'timeline' | 'treatment';
    returnTo?: string;
  } | null;
  const initialTab: Tab = locationState?.tab === 'timeline' ? 'timeline' : 'overview';
  const returnTo = locationState?.returnTo ?? '/patients';
  const [tab, setTab] = useState<Tab>(initialTab);
  const [editOpen, setEditOpen] = useState(false);
  const { logAction } = useAudit();
  const { getActorName } = useAuth();
  const { showToast } = useToast();
  const {
    appointments,
    getPatientById,
    updatePatient,
    getReschedulesByPatient,
    followUps,
  } = useClinic();
  const patient = id ? getPatientById(id) : undefined;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!patient) {
    return (
      <PageTransition>
        <GlassCard className="text-center py-12">
          <p className="text-text-secondary">Patient not found</p>
          <Link to={returnTo}>
            <Button className="mt-4" variant="secondary">
              Back to Patient List
            </Button>
          </Link>
        </GlassCard>
      </PageTransition>
    );
  }

  const patientAppts = appointments.filter((a) => a.patientId === patient.id);
  const patientFollowUps = followUps.filter((f) => f.patientId === patient.id);
  const reschedules = getReschedulesByPatient(patient.id);
  const timeline = buildPatientTimeline(patient, appointments, [], patientFollowUps, reschedules);
  const quickStats = getPatientQuickView(patient, appointments, [], followUps);

  const attendedAppts = patientAppts.filter((a) =>
    ['present', 'completed', 'absent'].includes(a.status)
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'timeline', label: 'Timeline' },
  ];

  return (
    <PageTransition>
      <Link
        to={returnTo}
        className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-primary-blue mb-6 transition-colors duration-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Patient List
      </Link>

      <div className="mb-6">
        <PatientQuickView patient={patient} stats={quickStats} showActions={false} />
      </div>

      <div className="flex gap-2 mb-6 p-1 glass rounded-2xl w-fit flex-wrap">
        {tabs.map(({ id: tabId, label }) => (
          <button
            key={tabId}
            onClick={() => setTab(tabId)}
            className={`rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${
              tab === tabId
                ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-lg'
                : 'text-text-secondary hover:bg-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard glow>
            <h3 className="font-semibold text-text-primary mb-4">Patient Details</h3>
            <div className="space-y-3">
              {[
                { icon: Hash, label: 'PHN Number', value: getPhn(patient) },
                { icon: Hash, label: 'Clinic Number', value: patient.clinicNumber },
                { icon: Calendar, label: 'Date of Birth', value: formatDate(patient.dateOfBirth) },
                { icon: Phone, label: 'Contact Number', value: patient.phone },
                { icon: MapPin, label: 'Address', value: patient.address },
                { icon: Calendar, label: 'Registered', value: formatDate(patient.createdAt) },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 glass rounded-xl px-3 py-2">
                  <Icon className="h-4 w-4 text-primary-blue mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-text-secondary">{label}</p>
                    <p
                      className={`text-sm font-medium text-text-primary ${
                        label.includes('Date') || label === 'Registered' ? DATE_DISPLAY_CLASS : ''
                      }`}
                    >
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {patient.diseaseCategories?.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-text-secondary mb-2">Disease Categories</p>
                <div className="flex flex-wrap gap-1">
                  {patient.diseaseCategories.map((d) => (
                    <span key={d} className="text-xs px-2 py-1 rounded-full glass">
                      {DISEASE_CATEGORIES.find((c) => c.id === d)?.label ?? d}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <p className="text-xs text-text-secondary mt-4 flex items-center gap-1">
              <Lock className="h-3 w-3" />
              PHN Number cannot be edited without admin approval
            </p>
            <Button
              className="w-full mt-4"
              size="sm"
              variant="secondary"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-4 w-4" /> Edit Patient Information
            </Button>
            <Link
              to="/appointments"
              state={{ patientId: patient.id, action: 'book', appointmentType: 'clinic' }}
              className="block mt-2"
            >
              <Button className="w-full" size="sm">
                Book Clinic Visit
              </Button>
            </Link>
            <Link
              to="/appointments"
              state={{ patientId: patient.id, action: 'book', appointmentType: 'blood' }}
              className="block mt-2"
            >
              <Button className="w-full" size="sm" variant="secondary">
                <Droplets className="h-4 w-4" /> Book Blood Collection
              </Button>
            </Link>
            <Link
              to="/appointments"
              state={{ patientId: patient.id, action: 'reschedule' }}
              className="block mt-2"
            >
              <Button className="w-full" size="sm" variant="secondary">
                Reschedule Appointment
              </Button>
            </Link>
          </GlassCard>

          <div className="space-y-6">
            {attendedAppts.length > 0 && (
              <GlassCard>
                <h3 className="font-semibold text-text-primary mb-3">Attendance History</h3>
                <div className="space-y-2">
                  {attendedAppts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between glass rounded-xl px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          <span className={DATE_DISPLAY_CLASS}>{formatDate(a.date)}</span> ·{' '}
                          {a.appointmentType === 'blood' ? 'Blood' : 'Clinic'}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {a.bookColour} · {formatTime(a.time)}
                          {a.queueNumber ? ` · Queue #${a.queueNumber}` : ''}
                        </p>
                      </div>
                      <StatusBadge status={a.status} size="sm" />
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            {reschedules.length > 0 && (
              <GlassCard>
                <h3 className="font-semibold text-text-primary mb-3">Reschedule History</h3>
                {reschedules.map((r) => (
                  <div key={r.id} className="glass rounded-xl px-3 py-2 mb-2 last:mb-0">
                    <p className="text-sm font-medium">
                      <span className={DATE_DISPLAY_CLASS}>{formatDate(r.oldDate)}</span>{' '}
                      {formatTime(r.oldTime)} →{' '}
                      <span className={DATE_DISPLAY_CLASS}>{formatDate(r.newDate)}</span>{' '}
                      {formatTime(r.newTime)}
                    </p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      By {r.rescheduledBy} ·{' '}
                      <span className={DATE_DISPLAY_CLASS}>
                        {formatDateTime(r.rescheduledAt)}
                      </span>
                    </p>
                  </div>
                ))}
              </GlassCard>
            )}

            <GlassCard>
              <h3 className="font-semibold text-text-primary mb-3">Appointment History</h3>
              <div className="space-y-2">
                {patientAppts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between glass rounded-xl px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        <span className={DATE_DISPLAY_CLASS}>{formatDate(a.date)}</span>
                      </p>
                      <p className="text-xs text-text-secondary">
                        PHN {getPhn(a)} · {a.bookColour} · {formatTime(a.time)}
                        {a.queueNumber ? ` · Queue #${a.queueNumber}` : ''}
                      </p>
                    </div>
                    <StatusBadge status={a.status} size="sm" />
                  </div>
                ))}
              </div>
            </GlassCard>

            {patientFollowUps.length > 0 && (
              <GlassCard>
                <h3 className="font-semibold text-text-primary mb-3">Follow-up Records</h3>
                {patientFollowUps.map((f) => (
                  <div key={f.id} className="glass rounded-xl px-3 py-2 mb-2 last:mb-0">
                    <p className="text-sm font-medium">
                      <span className={DATE_DISPLAY_CLASS}>{formatDate(f.nextDate)}</span> at{' '}
                      {formatTime(f.nextTime)}
                    </p>
                    {f.notes && (
                      <p className="text-xs text-text-secondary mt-0.5">{f.notes}</p>
                    )}
                  </div>
                ))}
              </GlassCard>
            )}
          </div>
        </div>
      )}

      {tab === 'timeline' && (
        <GlassCard glow>
          <h3 className="font-semibold text-text-primary mb-2">Patient Journey</h3>
          <p className="text-xs text-text-secondary mb-6">
            Registration → Appointment → Follow-Up → Next Visit
          </p>
          <Timeline events={timeline} />
        </GlassCard>
      )}

      {editOpen && (
        <Modal title="Edit Patient Information" size="lg" onClose={() => setEditOpen(false)}>
          <EditPatientForm
            patient={patient}
            onCancel={() => setEditOpen(false)}
            onSave={(updates) => {
              updatePatient(patient.id, updates);
              logAction({
                actionType: 'profile_update',
                nurseName: getActorName(),
                patientName: patient.name,
                phlNo: getPhn(patient),
                description: `${getActorName()} updated profile for ${patient.name}`,
              });
              showToast('Patient information updated');
              setEditOpen(false);
            }}
          />
        </Modal>
      )}
    </PageTransition>
  );
}

function EditPatientForm({
  patient,
  onCancel,
  onSave,
}: {
  patient: NonNullable<ReturnType<ReturnType<typeof useClinic>['getPatientById']>>;
  onCancel: () => void;
  onSave: (updates: {
    name: string;
    phone: string;
    clinicNumber: string;
    dateOfBirth: string;
    address: string;
    diseaseCategories: DiseaseCategory[];
  }) => void;
}) {
  const [form, setForm] = useState({
    name: patient.name,
    phone: patient.phone,
    clinicNumber: patient.clinicNumber,
    dateOfBirth: patient.dateOfBirth,
    address: patient.address,
    diseaseCategories: patient.diseaseCategories ?? [],
  });

  const toggleDisease = (id: DiseaseCategory) => {
    setForm((f) => ({
      ...f,
      diseaseCategories: f.diseaseCategories.includes(id)
        ? f.diseaseCategories.filter((d) => d !== id)
        : [...f.diseaseCategories, id],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.clinicNumber.trim() ||
      !form.dateOfBirth ||
      !form.address.trim()
    ) {
      return;
    }
    onSave({
      name: form.name.trim(),
      phone: form.phone.trim(),
      clinicNumber: form.clinicNumber.trim(),
      dateOfBirth: form.dateOfBirth,
      address: form.address.trim(),
      diseaseCategories: form.diseaseCategories,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="glass rounded-xl px-4 py-3">
        <p className="text-xs text-text-secondary">PHN Number</p>
        <p className="text-sm font-mono font-medium text-[#2196F3]">{getPhn(patient)}</p>
      </div>
      <FloatingInput
        label="Clinic Number"
        name="clinicNumber"
        value={form.clinicNumber}
        onChange={(v) => setForm((f) => ({ ...f, clinicNumber: v }))}
        required
      />
      <FloatingInput
        label="Full Name"
        name="name"
        value={form.name}
        onChange={(v) => setForm((f) => ({ ...f, name: v }))}
        required
      />
      <FloatingInput
        label="Date of Birth"
        name="dateOfBirth"
        type="date"
        value={form.dateOfBirth}
        onChange={(v) => setForm((f) => ({ ...f, dateOfBirth: v }))}
        required
      />
      <FloatingInput
        label="Contact Number"
        name="phone"
        value={form.phone}
        onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
        required
      />
      <FloatingInput
        label="Address"
        name="address"
        value={form.address}
        onChange={(v) => setForm((f) => ({ ...f, address: v }))}
        required
      />
      <div>
        <p className="text-sm font-medium text-text-primary mb-2">Disease Categories</p>
        <div className="flex flex-wrap gap-2">
          {DISEASE_CATEGORIES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => toggleDisease(id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                form.diseaseCategories.includes(id)
                  ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white'
                  : 'glass text-text-secondary hover:bg-white/15'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save Changes</Button>
      </div>
    </form>
  );
}
