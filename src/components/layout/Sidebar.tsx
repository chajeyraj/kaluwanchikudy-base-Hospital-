import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Calendar,
  BarChart3,
  Settings,
  Activity,
  Building2,
  UserRound,
  CalendarDays,
  Clock,
  Shield,
  ChevronDown,
  History,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Link } from 'react-router-dom';
import { formatDate, formatClockTime, formatDateTime, TIME_DISPLAY_CLASS } from '../../utils/dateFormat';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui/Button';
import { ConfirmModal } from '../ui/Modal';

const HOSPITAL_NAME = 'HCAMS Hospital';
const HOSPITAL_SUBTITLE = 'Clinic Appointment Management System';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patients', icon: Users, label: 'Patients', matchNested: true },
  { to: '/appointments', icon: Calendar, label: 'Appointments', matchNested: true },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  {
    to: '/admin/nurse-activity',
    icon: Activity,
    label: 'Nurse Activities',
    adminOnly: true,
  },
  { to: '/settings', icon: Settings, label: 'Settings', adminOnly: true },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

function LiveDateTime() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dateStr = formatDate(now.toISOString().slice(0, 10));
  const timeStr = formatClockTime(now);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-3 rounded-xl p-3.5 text-center gradient-border"
      style={{
        background: 'rgba(255,255,255,0.18)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 4px 20px rgba(33, 150, 243, 0.08)',
      }}
    >
      <div className="flex items-center justify-center gap-1.5 text-[9px] uppercase tracking-wider text-[#2196F3] font-semibold mb-2">
        <CalendarDays className="h-3.5 w-3.5" />
        Date & Time
      </div>
      <p className="text-xs font-medium text-text-primary">{dateStr}</p>
      <p className={`text-lg font-semibold gradient-text mt-1 flex items-center justify-center gap-1.5 ${TIME_DISPLAY_CLASS}`}>
        <Clock className="h-4 w-4 text-[#00C853]" />
        {timeStr}
      </p>
    </motion.div>
  );
}

function NavItem({
  to,
  icon: Icon,
  label,
  onNavigate,
  matchNested,
}: {
  to: string;
  icon: typeof LayoutDashboard;
  label: string;
  onNavigate?: () => void;
  matchNested?: boolean;
}) {
  return (
    <NavLink to={to} end={!matchNested} onClick={onNavigate} className="block">
      {({ isActive }) => (
        <div
          className={clsx(
            'relative flex h-[52px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition-all duration-200',
            isActive
              ? 'text-white shadow-md shadow-green-500/15 bg-gradient-to-r from-[#00C853] to-[#2196F3]'
              : 'text-text-secondary hover:text-text-primary hover:bg-white/12'
          )}
        >
          {isActive && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-white/90" />
          )}
          <Icon
            className={clsx(
              'relative z-10 h-[18px] w-[18px] shrink-0 transition-colors duration-200',
              isActive ? 'text-white' : 'text-[#2196F3]/80'
            )}
            strokeWidth={2}
          />
          <span className="relative z-10 truncate leading-none">{label}</span>
        </div>
      )}
    </NavLink>
  );
}

function SidebarProfile({ onNavigate }: { onNavigate?: () => void }) {
  const { user, nurseSession } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user || user.role !== 'nurse') return null;

  const displayName = nurseSession?.nurseName ?? 'Nurse';

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div className="shrink-0 px-3 pb-2">
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.12)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-white/10 transition-colors"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C853]/30 to-[#2196F3]/30 text-sm font-bold text-[#2196F3]">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] uppercase tracking-wider text-[#2196F3] font-semibold">
              Profile
            </p>
            <p className="text-sm font-semibold text-text-primary truncate">{displayName}</p>
            {nurseSession && (
              <p className="text-[11px] text-text-secondary mt-0.5 truncate">
                Started {formatDateTime(nurseSession.loginTime)}
              </p>
            )}
          </div>
          <ChevronDown
            className={clsx(
              'h-4 w-4 shrink-0 text-text-secondary transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>

        {open && (
          <div className="border-t border-white/12 px-2 py-2 space-y-0.5">
            <Link
              to="/my-profile"
              onClick={close}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-text-primary hover:bg-white/12"
            >
              <UserRound className="h-4 w-4 text-[#2196F3]" />
              My Profile
            </Link>
            <Link
              to="/my-activity"
              onClick={close}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-text-primary hover:bg-white/12"
            >
              <Activity className="h-4 w-4 text-[#2196F3]" />
              My Activity
            </Link>
            <Link
              to="/nurse-session-history"
              onClick={close}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-text-primary hover:bg-white/12"
            >
              <History className="h-4 w-4 text-[#2196F3]" />
              Nurse Session History
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, nurseSession, changeNurse, logoutAccount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showChangeConfirm, setShowChangeConfirm] = useState(false);

  const filteredNav = navItems.filter(
    (item) => !item.adminOnly || user?.role === 'admin'
  );
  const isAdmin = user?.role === 'admin';

  const handleChangeNurse = () => {
    setShowChangeConfirm(false);
    changeNurse();
    onNavigate?.();
    showToast('Nurse Changed Successfully');
    navigate('/nurse-session');
  };

  const handleAdminLogout = () => {
    logoutAccount();
    onNavigate?.();
    navigate('/login');
  };

  return (
    <>
      {/* Hospital branding */}
      <div className="shrink-0 p-4 pb-2">
        <div
          className="rounded-xl p-4 text-center gradient-border"
          style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.08) 100%)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C853] to-[#2196F3] shadow-lg shadow-green-500/20"
          >
            <Building2 className="h-7 w-7 text-white" strokeWidth={1.5} />
          </motion.div>
          <h2 className="text-sm font-semibold text-text-primary leading-tight">
            {HOSPITAL_NAME}
          </h2>
          <p className="text-[10px] text-text-secondary mt-1 leading-snug px-0.5">
            {HOSPITAL_SUBTITLE}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1.5 min-h-0">
        {filteredNav.map((item) => (
          <NavItem
            key={item.to}
            to={item.to}
            icon={item.icon}
            label={item.label}
            onNavigate={onNavigate}
            matchNested={'matchNested' in item ? item.matchNested : false}
          />
        ))}
      </nav>

      {/* Date & Time — nurses only */}
      {!isAdmin && (
        <div className="shrink-0 py-2">
          <LiveDateTime />
        </div>
      )}

      {/* Profile — nurses only */}
      {!isAdmin && <SidebarProfile onNavigate={onNavigate} />}

      {/* Footer actions */}
      <div className="shrink-0 border-t border-white/12 p-3 space-y-2 mt-auto">
        {user?.role === 'nurse' && (
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-center rounded-xl h-10 text-sm font-medium"
            onClick={() => setShowChangeConfirm(true)}
          >
            <UserRound className="h-3.5 w-3.5" />
            Change Nurse
          </Button>
        )}

        {user?.role === 'admin' && (
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-center rounded-xl h-10 text-sm font-medium text-red-500 hover:bg-red-500/10 border-red-500/20"
            onClick={handleAdminLogout}
          >
            <Shield className="h-3.5 w-3.5" />
            Admin Logout
          </Button>
        )}
      </div>

      <ConfirmModal
        open={showChangeConfirm}
        onClose={() => setShowChangeConfirm(false)}
        onConfirm={handleChangeNurse}
        title="Change Nurse?"
        confirmLabel="Confirm Change"
        cancelLabel="Cancel"
        message={
          <>
            Save <strong>{nurseSession?.nurseName}</strong>&apos;s session and return to the nurse
            name entry screen. The shared account stays logged in.
          </>
        }
      />
    </>
  );
}

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  return (
    <>
      <aside
        className="hidden lg:flex fixed left-0 top-0 z-40 h-screen w-[var(--sidebar-width)] flex-col border-r border-white/20"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.14) 100%)',
          backdropFilter: 'blur(32px)',
          WebkitBackdropFilter: 'blur(32px)',
          boxShadow: '4px 0 40px rgba(33, 150, 243, 0.06)',
        }}
      >
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="lg:hidden fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="lg:hidden fixed left-0 top-0 z-50 flex h-screen w-[var(--sidebar-width)] flex-col border-r border-white/20"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.12) 100%)',
                backdropFilter: 'blur(32px)',
                WebkitBackdropFilter: 'blur(32px)',
              }}
            >
              <SidebarContent onNavigate={onMobileClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function MobileNavToggle({
  onClick,
  open,
}: {
  onClick: () => void;
  open: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="lg:hidden flex h-10 w-10 items-center justify-center rounded-2xl glass"
      aria-label="Menu"
    >
      <span className="text-lg">{open ? '✕' : '☰'}</span>
    </button>
  );
}
