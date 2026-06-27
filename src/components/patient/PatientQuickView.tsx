import { Link } from 'react-router-dom';
import {
  Phone,
  MapPin,
  Calendar,
  Activity,
  CalendarPlus,
  CalendarClock,
  History,
} from 'lucide-react';
import type { Patient } from '../../types';
import type { PatientQuickViewData } from '../../utils/patientSearch';
import { getPhn } from '../../utils/patientId';
import { formatDate, DATE_DISPLAY_CLASS } from '../../data/mockData';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';

interface PatientQuickViewProps {
  patient: Patient;
  stats: PatientQuickViewData;
  showActions?: boolean;
  onReschedule?: () => void;
}

export function PatientQuickView({
  patient,
  stats,
  showActions = true,
  onReschedule,
}: PatientQuickViewProps) {
  return (
    <GlassCard glow className="!p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#2196F3] font-semibold mb-1">
            PHN {getPhn(patient)} · {patient.clinicNumber}
          </p>
          <h3 className="text-xl font-bold text-text-primary">{patient.name}</h3>
          {patient.diseaseCategories?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {patient.diseaseCategories.map((d) => (
                <span key={d} className="text-[10px] px-2 py-0.5 rounded-full glass">
                  {d}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
        {[
          { icon: Phone, label: 'Phone', value: patient.phone },
          { icon: MapPin, label: 'Address', value: patient.address },
          {
            icon: Calendar,
            label: 'Last Visit',
            value: stats.lastVisitDate ? formatDate(stats.lastVisitDate) : '—',
            date: true,
          },
          {
            icon: Calendar,
            label: 'Next Appointment',
            value: stats.nextAppointmentDate ? formatDate(stats.nextAppointmentDate) : '—',
            date: true,
          },
          { icon: Activity, label: 'Total Visits', value: String(stats.totalVisits) },
        ].map(({ icon: Icon, label, value, date }) => (
          <div key={label} className="glass rounded-xl px-3 py-2">
            <p className="text-[10px] uppercase text-text-secondary flex items-center gap-1">
              <Icon className="h-3 w-3" /> {label}
            </p>
            <p
              className={`text-sm font-medium text-text-primary mt-0.5 truncate ${
                date ? DATE_DISPLAY_CLASS : ''
              }`}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {showActions && (
        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/appointments"
            state={{ patientId: patient.id, action: 'book' }}
            className="flex-1"
          >
            <Button size="sm" className="w-full">
              <CalendarPlus className="h-3.5 w-3.5" />
              Book Appointment
            </Button>
          </Link>
          {onReschedule ? (
            <Button size="sm" variant="secondary" className="w-full" onClick={onReschedule}>
              <CalendarClock className="h-3.5 w-3.5" />
              Reschedule
            </Button>
          ) : (
            <Link
              to="/appointments"
              state={{ patientId: patient.id, action: 'reschedule' }}
              className="flex-1"
            >
              <Button size="sm" variant="secondary" className="w-full">
                <CalendarClock className="h-3.5 w-3.5" />
                Reschedule
              </Button>
            </Link>
          )}
          <Link
            to={`/patients/${patient.id}`}
            state={{ returnTo: '/appointments' }}
            className="flex-1"
          >
            <Button variant="secondary" size="sm" className="w-full">
              <History className="h-3.5 w-3.5" />
              View Profile
            </Button>
          </Link>
        </div>
      )}
    </GlassCard>
  );
}
