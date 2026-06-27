import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react';
import { Search, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { searchPatients } from '../../utils/patientSearch';
import { getPhn } from '../../utils/patientId';
import { MobileNavToggle } from './Sidebar';

const HOSPITAL_NAME = 'kaluwanchikudy base hospital';

interface TopBarProps {
  onMenuClick: () => void;
  menuOpen: boolean;
}

export function TopBar({ onMenuClick, menuOpen }: TopBarProps) {
  const { user, nurseSession } = useAuth();
  const { patients } = useClinic();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const nurseName = nurseSession?.nurseName;
  const isNurseAccount = user?.role === 'nurse';
  const isAdmin = user?.role === 'admin';
  const displayName = isNurseAccount && nurseName ? nurseName : isAdmin ? 'Administrator' : 'Staff';
  const searchResults = searchQuery.trim() ? searchPatients(searchQuery, patients).slice(0, 6) : [];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function goToPatient(patientId: string, phnNo: string) {
    setSearchOpen(false);
    setSearchQuery('');
    navigate(`/patients/${patientId}`, {
      state: { returnTo: '/patients', phlNo: phnNo },
    });
  }

  function handleSearchSubmit(e?: FormEvent) {
    e?.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    const results = searchPatients(q, patients);
    if (results.length === 1) {
      goToPatient(results[0].id, getPhn(results[0]));
      return;
    }

    setSearchOpen(false);
    navigate(`/patients?q=${encodeURIComponent(q)}`);
    setSearchQuery('');
  }

  function handleSearchKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
    if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  }

  return (
    <header className="app-header fixed top-0 left-0 right-0 z-50 lg:left-[var(--sidebar-width)]">
      <div
        className={`grid h-[var(--header-height)] items-center gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8 ${
          isAdmin
            ? 'grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'
            : 'grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)]'
        }`}
      >
        {/* Left — System name */}
        <div className="flex min-w-0 items-center gap-2">
          <MobileNavToggle onClick={onMenuClick} open={menuOpen} />
          <div className="hidden md:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C853]/25 to-[#2196F3]/25">
            <Building2 className="h-4 w-4 text-[#2196F3]" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold capitalize text-text-primary sm:text-sm">
              {HOSPITAL_NAME}
            </p>
          </div>
        </div>

        {/* Center — Global PHN search */}
        <div ref={searchRef} className={`relative min-w-0 w-full max-w-md lg:max-w-xl ${isAdmin ? 'justify-self-end' : 'justify-self-center'}`}>
          <form onSubmit={handleSearchSubmit}>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2196F3]/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={handleSearchKeyDown}
              placeholder="PHN Number search..."
              aria-label="Global patient search by PHN number"
              className="glass-input h-10 w-full rounded-2xl pl-9 pr-3 text-sm sm:h-11 sm:pl-10 sm:pr-4"
            />
          </form>
          {searchOpen && searchQuery.trim() && searchResults.length > 0 && (
            <div
              className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-[60] overflow-hidden rounded-2xl border border-white/25 shadow-xl animate-fade-in"
              style={{
                background: 'rgba(255,255,255,0.24)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
            >
              {searchResults.map((patient) => (
                <button
                  key={patient.id}
                  type="button"
                  onClick={() => goToPatient(patient.id, getPhn(patient))}
                  className="flex w-full items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-left last:border-b-0 hover:bg-white/15"
                >
                  <span className="truncate text-sm font-medium text-text-primary">{patient.name}</span>
                  <span className="shrink-0 font-mono text-xs text-[#2196F3]">{getPhn(patient)}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right — nurse name only (admin header stays minimal) */}
        {!isAdmin && (
          <div className="flex min-w-0 items-center justify-end">
            <div className="min-w-0 text-right">
              <p className="truncate text-[10px] uppercase tracking-wide text-text-secondary">
                {isNurseAccount ? 'Current Nurse' : 'Signed in as'}
              </p>
              <p className="truncate text-sm font-semibold text-text-primary max-w-[140px] sm:max-w-[180px]">
                {displayName}
              </p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
