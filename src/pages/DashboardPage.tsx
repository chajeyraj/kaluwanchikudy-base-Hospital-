import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  UserCheck,
  UserX,
  RefreshCw,
  TrendingUp,
  Clock,
  UserPlus,
  FileText,
  Settings,
  Droplets,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { PageTransition } from '../components/ui/PageTransition';
import { StatCard } from '../components/ui/StatCard';
import { GlassCard } from '../components/ui/GlassCard';
import { ChartSkeleton, LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { useInitialSkeleton } from '../hooks/useInitialSkeleton';
import {
  monthlyTrendData,
  dailyAppointmentData,
  attendanceRateData,
  formatTime,
  formatClockTime,
  TIME_DISPLAY_CLASS,
} from '../data/mockData';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useClinic } from '../context/ClinicContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';

const tooltipStyle = {
  backgroundColor: 'rgba(255,255,255,0.9)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.3)',
  borderRadius: '12px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
};

export function DashboardPage() {
  const { appointments, patients, getClinicVisitStats, getBloodCollectionStats } = useClinic();
  const { sessions, getNurseStats } = useAudit();
  const { user } = useAuth();
  const loading = useInitialSkeleton();
  const today = '2026-06-12';
  const todayAppts = appointments.filter((a) => a.date === today);
  const nurseStats = getNurseStats();
  const isAdmin = user?.role === 'admin';
  const clinicStats = getClinicVisitStats(today, today);
  const bloodStats = getBloodCollectionStats(today, today);

  const hubLinks = [
    { to: '/patients', label: 'Patient Registration', desc: 'Register & search by PHN', icon: UserPlus, color: 'from-[#00C853] to-[#4CAF50]' },
    { to: '/appointments', label: 'Check Appointment', desc: 'Confirm visits & queue', icon: CalendarCheck, color: 'from-[#2196F3] to-[#4B7BEC]' },
    { to: '/patients', label: 'View Patient Profile', desc: 'Full records & history', icon: Users, color: 'from-[#4B7BEC] to-[#2196F3]' },
    { to: '/reports', label: 'Reports', desc: 'Clinic & blood summaries', icon: FileText, color: 'from-[#4CAF50] to-[#00C853]' },
    ...(isAdmin
      ? [{ to: '/settings', label: 'Administrative Functions', desc: 'Settings & admin tools', icon: Settings, color: 'from-gray-600 to-gray-800' }]
      : []),
  ];

  if (loading) {
    return (
      <PageTransition instant>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <LoadingSkeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition instant>
      <GlassCard glow className="mb-8">
        <h2 className="text-lg font-semibold text-text-primary mb-1">Kaluwanchikudy Base Hospital</h2>
        <p className="text-sm text-text-secondary mb-5">Central navigation — select a module to begin</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {hubLinks.map(({ to, label, desc, icon: Icon, color }) => (
            <Link
              key={label}
              to={to}
              className="group rounded-2xl p-4 glass hover:bg-white/15 transition-all duration-200 border border-white/20 hover:border-[#2196F3]/30"
            >
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${color} shadow-md`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <p className="font-semibold text-sm text-text-primary group-hover:text-[#2196F3]">{label}</p>
              <p className="text-xs text-text-secondary mt-1">{desc}</p>
            </Link>
          ))}
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <GlassCard className="!p-4">
          <p className="text-xs text-text-secondary">Today Clinic Visits</p>
          <p className="text-2xl font-bold mt-1">{clinicStats.totalVisits}</p>
          <p className="text-xs text-primary-green mt-1">{clinicStats.attendedPatients} attended</p>
        </GlassCard>
        <GlassCard className="!p-4">
          <p className="text-xs text-text-secondary flex items-center gap-1"><Droplets className="h-3 w-3" /> Blood Collections</p>
          <p className="text-2xl font-bold mt-1">{bloodStats.totalPatients}</p>
          <p className="text-xs text-primary-green mt-1">{bloodStats.attendedPatients} attended</p>
        </GlassCard>
        <GlassCard className="!p-4">
          <p className="text-xs text-text-secondary">Total Patients</p>
          <p className="text-2xl font-bold mt-1">{patients.length}</p>
        </GlassCard>
        <GlassCard className="!p-4">
          <p className="text-xs text-text-secondary">In Queue Today</p>
          <p className="text-2xl font-bold mt-1">
            {todayAppts.filter((a) => a.queueNumber && a.status === 'present').length}
          </p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
        <StatCard title="Total Patients" value={patients.length} icon={Users} gradient="from-[#00C853] to-[#4CAF50]" />
        <StatCard title="Today's Appointments" value={todayAppts.length} icon={CalendarCheck} gradient="from-[#2196F3] to-[#4B7BEC]" />
        <StatCard title="Present Today" value={todayAppts.filter((a) => ['present', 'completed'].includes(a.status)).length} icon={UserCheck} gradient="from-[#00C853] to-[#2196F3]" />
        <StatCard title="Absent Today" value={todayAppts.filter((a) => a.status === 'absent').length} icon={UserX} gradient="from-red-400 to-orange-400" />
        <StatCard title="Clinic Days (Today)" value={clinicStats.clinicsHeld} icon={RefreshCw} gradient="from-[#4B7BEC] to-[#2196F3]" />
        <StatCard title="Blood Days (Today)" value={bloodStats.collectionDays} icon={TrendingUp} gradient="from-[#4CAF50] to-[#00C853]" />
      </div>

      {isAdmin && (
        <GlassCard glow className="mb-8">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#2196F3]" />
            Nurse Activity Overview
          </h3>
          <div className="max-h-[320px] overflow-auto scroll-smooth">
            <table className="w-full min-w-[720px]">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-white/20 glass-strong">
                  {['Nurse', 'Login', 'Logout', 'Hours', 'Registered', 'Bookings', 'Present', 'Summaries'].map((h) => (
                    <th key={h} className="px-3 py-2 text-left text-xs font-semibold uppercase text-text-secondary">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {nurseStats.map((s, i) => {
                  const session = sessions.find((x) => x.nurseName === s.nurseName);
                  return (
                    <tr key={s.nurseName} className={`border-b border-white/10 hover:bg-white/5 ${i % 2 === 1 ? 'bg-white/[0.04]' : ''}`}>
                      <td className="px-3 py-3 text-sm font-medium">{s.nurseName}</td>
                      <td className={`px-3 py-3 text-xs text-text-secondary ${TIME_DISPLAY_CLASS}`}>
                        {session ? formatClockTime(new Date(session.loginTime)) : '—'}
                      </td>
                      <td className={`px-3 py-3 text-xs text-text-secondary ${TIME_DISPLAY_CLASS}`}>
                        {session?.logoutTime
                          ? formatClockTime(new Date(session.logoutTime))
                          : session ? 'Active' : '—'}
                      </td>
                      <td className="px-3 py-3 text-sm text-primary-blue">{s.totalWorkingHours.toFixed(1)}h</td>
                      <td className="px-3 py-3 text-sm">{s.patientsRegistered}</td>
                      <td className="px-3 py-3 text-sm">{s.appointmentsBooked}</td>
                      <td className="px-3 py-3 text-sm">{s.presentMarkings}</td>
                      <td className="px-3 py-3 text-sm">{s.treatmentSummaries}</td>
                    </tr>
                  );
                })}
                {nurseStats.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-3 py-8 text-center text-text-secondary text-sm">
                      Nurse activity will appear after nurses log in and work
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Monthly Trends</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={monthlyTrendData}>
              <defs>
                <linearGradient id="colorAppt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2196F3" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2196F3" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00C853" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00C853" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#6B7280" />
              <YAxis tick={{ fontSize: 12 }} stroke="#6B7280" />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Area type="monotone" dataKey="appointments" stroke="#2196F3" fill="url(#colorAppt)" strokeWidth={2} />
              <Area type="monotone" dataKey="attendance" stroke="#00C853" fill="url(#colorAtt)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard>
          <h3 className="text-lg font-semibold text-text-primary mb-4">Daily Appointments</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={dailyAppointmentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#6B7280" />
              <YAxis tick={{ fontSize: 12 }} stroke="#6B7280" />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00C853" />
                  <stop offset="100%" stopColor="#2196F3" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="lg:col-span-1">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Attendance Rate</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={attendanceRateData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                {attendanceRateData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Today's Schedule</h3>
          <div className="space-y-3">
            {todayAppts.map((appt) => (
              <div key={appt.id} className="flex items-center justify-between glass rounded-2xl px-4 py-3 hover:bg-white/10 transition-colors duration-200">
                <div>
                  <p className="font-medium text-text-primary">{appt.patientName}</p>
                  <p className="text-xs text-text-secondary">
                    Session 0{appt.session} · {appt.bookedBy ? `Booked by ${appt.bookedBy}` : 'Clinic visit'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-medium text-primary-blue ${TIME_DISPLAY_CLASS}`}>{formatTime(appt.time)}</span>
                  <StatusBadge status={appt.status} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  );
}
