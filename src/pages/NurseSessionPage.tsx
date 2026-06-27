import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserCog, Shield, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AnimatedBackground } from '../components/layout/AnimatedBackground';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingInput';

export function NurseSessionPage() {
  const [nurseName, setNurseNameLocal] = useState('');
  const [error, setError] = useState('');
  const { setNurseName, logoutAccount } = useAuth();
  const navigate = useNavigate();

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nurseName.trim()) {
      setError('Nurse name is required');
      return;
    }
    setNurseName(nurseName.trim());
    navigate('/dashboard');
  };

  const handleAdminLogout = () => {
    logoutAccount();
    navigate('/login');
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatedBackground />

      {/* Top-right Admin Logout */}
      <div className="relative z-10 flex justify-end p-4 sm:p-6">
        <Button
          variant="secondary"
          onClick={handleAdminLogout}
          className="rounded-[20px] px-5 py-2.5 font-semibold text-red-500 hover:bg-red-500/10 border-red-500/25 shadow-lg"
        >
          <Lock className="h-4 w-4" />
          Admin Logout
        </Button>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center p-4 pb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ y: -20 }}
              animate={{ y: 0 }}
              className="inline-flex h-20 w-20 items-center justify-center rounded-[24px] bg-gradient-to-br from-[#00C853] to-[#2196F3] shadow-xl shadow-green-500/30 mb-5"
            >
              <UserCog className="h-10 w-10 text-white" />
            </motion.div>
            <h1 className="text-2xl font-bold gradient-text">Enter Nurse Name</h1>
            <p className="mt-3 text-text-secondary text-sm leading-relaxed max-w-sm mx-auto">
              The shared nurse account is active. Enter your name to start your session.
              Your working hours will be tracked individually.
            </p>
          </div>

          <GlassCard glow className="!p-8 rounded-[28px]">
            <form onSubmit={handleContinue} className="space-y-5">
              <FloatingInput
                label="Nurse Name"
                name="nurseName"
                value={nurseName}
                onChange={setNurseNameLocal}
                required
                placeholder="e.g. Jane Doe, RN"
              />

              {error && <p className="text-sm text-red-500 text-center">{error}</p>}

              <Button type="submit" className="w-full rounded-[20px]" size="lg">
                Start Session
              </Button>
            </form>
          </GlassCard>

          <p className="text-center text-xs text-text-secondary mt-6 flex items-center justify-center gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            Use Admin Logout (top right) to completely exit the system
          </p>
        </motion.div>
      </div>
    </div>
  );
}
