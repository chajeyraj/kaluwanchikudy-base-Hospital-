import { useState, useEffect, useRef } from 'react';
import { UserPlus, Search, User, Phone, Hash, MapPin } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingInput';
import { DISEASE_CATEGORIES } from '../data/clinicConfig';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import { useClinic } from '../context/ClinicContext';
import { useToast } from '../context/ToastContext';
import { searchPatients } from '../utils/patientSearch';
import { getPhn } from '../utils/patientId';
import type { Patient, DiseaseCategory } from '../types';

type Tab = 'search' | 'register';

export function PatientsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>('search');
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const { logAction } = useAudit();
  const { getActorName } = useAuth();
  const { patients, registerPatient } = useClinic();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const returnTo = query.trim()
    ? `/patients?q=${encodeURIComponent(query.trim())}`
    : '/patients';

  const openProfile = (patientId: string) => {
    navigate(`/patients/${patientId}`, { state: { returnTo } });
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setQuery(q);
      setTab('search');
    }
  }, [searchParams]);

  useEffect(() => {
    if (tab === 'search') {
      searchInputRef.current?.focus();
    }
  }, [tab]);

  const results = query.trim() ? searchPatients(query, patients) : patients;

  return (
    <PageTransition instant>
      <div className="flex gap-2 mb-6 p-1 glass rounded-2xl w-fit">
        {([
          { id: 'search' as const, label: 'Search Patients', icon: Search },
          { id: 'register' as const, label: 'Register New', icon: UserPlus },
        ]).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${
              tab === id
                ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-lg'
                : 'text-text-secondary hover:bg-white/10'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'search' ? (
          <div key="search" className="animate-fade-in">
            <GlassCard className="mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && results.length === 1) {
                      openProfile(results[0].id);
                    }
                  }}
                  placeholder="Search by PHN Number (primary), Clinic Number, Phone, or Name..."
                  className="glass-input w-full rounded-2xl pl-12 pr-4 py-4 text-base"
                />
              </div>
            </GlassCard>

            {results.length === 0 && (
              <GlassCard className="text-center py-10">
                <p className="text-text-secondary">No patients match your search.</p>
              </GlassCard>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {results.map((p) => (
                <PatientCard
                  key={p.id}
                  patient={p}
                  onOpenProfile={() => openProfile(p.id)}
                  returnTo={returnTo}
                />
              ))}
            </div>
          </div>
        ) : (
          <div key="register" className="animate-fade-in">
            <RegisterForm logAction={logAction} getActorName={getActorName} registerPatient={registerPatient} patients={patients} />
          </div>
        )}
    </PageTransition>
  );
}

function PatientCard({
  patient,
  onOpenProfile,
  returnTo,
}: {
  patient: Patient;
  onOpenProfile: () => void;
  returnTo: string;
}) {
  return (
    <div
      role="link"
      tabIndex={0}
      onClick={onOpenProfile}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenProfile();
        }
      }}
      className="cursor-pointer rounded-[24px] transition-all duration-200 hover:ring-2 hover:ring-[#2196F3]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2196F3]/50"
      aria-label={`View profile for ${patient.name}`}
    >
    <GlassCard hover className="!p-5 h-full">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00C853] to-[#2196F3]">
          <User className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text-primary truncate">{patient.name}</h3>
          <div className="mt-2 space-y-1 text-xs text-text-secondary">
            <p className="flex items-center gap-1.5">
              <Hash className="h-3 w-3" /> PHN {getPhn(patient)} · {patient.clinicNumber}
            </p>
            <p className="flex items-center gap-1.5">
              <Phone className="h-3 w-3" /> {patient.phone}
            </p>
            <p className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3 w-3 shrink-0" /> {patient.address}
            </p>
          </div>
          {patient.diseaseCategories?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {patient.diseaseCategories.map((d) => (
                <span key={d} className="text-[10px] px-2 py-0.5 rounded-full glass">{d}</span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 flex gap-2" onClick={(e) => e.stopPropagation()}>
        <Link to={`/patients/${patient.id}`} state={{ returnTo }} className="flex-1">
          <Button variant="secondary" size="sm" className="w-full">
            View Profile
          </Button>
        </Link>
        <Link to="/appointments" state={{ patientId: patient.id }} className="flex-1">
          <Button size="sm" className="w-full">
            Book
          </Button>
        </Link>
      </div>
    </GlassCard>
    </div>
  );
}

function RegisterForm({
  logAction,
  getActorName,
  registerPatient,
  patients,
}: {
  logAction: ReturnType<typeof useAudit>['logAction'];
  getActorName: () => string;
  registerPatient: ReturnType<typeof useClinic>['registerPatient'];
  patients: Patient[];
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    phnNo: '',
    clinicNumber: '',
    dateOfBirth: '',
    address: '',
    diseaseCategories: [] as DiseaseCategory[],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const update = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: '' }));
  };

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
    const e2: Record<string, string> = {};
    if (!form.name.trim()) e2.name = 'Required';
    if (!form.phone.trim()) e2.phone = 'Required';
    if (!form.phnNo.trim()) e2.phnNo = 'Required';
    else if (patients.some((p) => getPhn(p) === form.phnNo.trim())) e2.phnNo = 'PHN already exists';
    if (!form.clinicNumber.trim()) e2.clinicNumber = 'Required';
    if (!form.dateOfBirth) e2.dateOfBirth = 'Required';
    if (!form.address.trim()) e2.address = 'Required';
    setErrors(e2);
    if (Object.keys(e2).length) return;

    const nurseName = getActorName();
    registerPatient({
      name: form.name.trim(),
      phone: form.phone.trim(),
      phnNo: form.phnNo.trim(),
      clinicNumber: form.clinicNumber.trim(),
      dateOfBirth: form.dateOfBirth,
      address: form.address.trim(),
      diseaseCategories: form.diseaseCategories,
    });
    logAction({
      actionType: 'patient_registration',
      nurseName,
      patientName: form.name,
      phlNo: form.phnNo,
      description: `${nurseName} registered patient ${form.name} (PHN ${form.phnNo})`,
    });
    showToast('Patient Registered Successfully');
    setSuccess(true);
  };

  if (success) {
    return (
      <GlassCard glow className="max-w-lg mx-auto text-center !py-12 animate-fade-in">
        <h2 className="text-xl font-bold">Patient Registered</h2>
        <p className="text-sm text-text-secondary mt-2">{form.name} · PHN {form.phnNo}</p>
        <Button
          className="mt-6"
          onClick={() => {
            setSuccess(false);
            setForm({
              name: '',
              phone: '',
              phnNo: '',
              clinicNumber: '',
              dateOfBirth: '',
              address: '',
              diseaseCategories: [],
            });
          }}
        >
          Register Another
        </Button>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-5">
        <FloatingInput label="PHN Number (Barcode Scan)" name="phnNo" value={form.phnNo} onChange={(v) => update('phnNo', v)} error={errors.phnNo} required />
        <FloatingInput label="Clinic Number" name="clinicNumber" value={form.clinicNumber} onChange={(v) => update('clinicNumber', v)} error={errors.clinicNumber} required />
        <FloatingInput label="Full Name" name="name" value={form.name} onChange={(v) => update('name', v)} error={errors.name} required />
        <FloatingInput label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={(v) => update('dateOfBirth', v)} error={errors.dateOfBirth} required />
        <FloatingInput label="Contact Number" name="phone" value={form.phone} onChange={(v) => update('phone', v)} error={errors.phone} required />
        <FloatingInput label="Address" name="address" value={form.address} onChange={(v) => update('address', v)} error={errors.address} required />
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
                    : 'glass hover:bg-white/15'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <Button type="submit" size="lg">Register Patient</Button>
      </form>
    </GlassCard>
  );
}
