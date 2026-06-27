import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Shield, UserCog } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AnimatedBackground } from '../components/layout/AnimatedBackground';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingInput';
import type { UserRole } from '../types';

type LoginStep = 'credentials' | 'nurse-name';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('nurse');
  const [nurseName, setNurseNameLocal] = useState('');
  const [step, setStep] = useState<LoginStep>('credentials');
  const [error, setError] = useState('');
  const { user, nurseSession, login, setNurseName } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'nurse' && !nurseSession) {
      setStep('nurse-name');
    }
  }, [user, nurseSession]);

  if (user?.role === 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (user?.role === 'nurse' && nurseSession) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (login(username, password, role)) {
      if (role === 'nurse') {
        navigate('/nurse-session');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError('Invalid username or password');
    }
  };

  const handleNurseContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nurseName.trim()) {
      setError('Nurse name is required');
      return;
    }
    setNurseName(nurseName.trim());
    navigate('/dashboard');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <AnimatedBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#00C853] to-[#2196F3] shadow-xl shadow-green-500/30 mb-4"
          >
            <Heart className="h-8 w-8 text-white" fill="white" />
          </motion.div>
          <h1 className="text-3xl font-bold gradient-text">HCAMS</h1>
          <p className="mt-2 text-text-secondary">
            Hospital Clinic Appointment Management System
          </p>
        </div>

        <GlassCard glow className="!p-8">
          <AnimatePresence mode="wait">
            {step === 'credentials' ? (
              <motion.form
                key="credentials"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleLogin}
                className="space-y-5"
              >
                <div className="flex gap-2 p-1 glass rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setRole('nurse')}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-all ${
                      role === 'nurse'
                        ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-lg'
                        : 'text-text-secondary hover:bg-white/10'
                    }`}
                  >
                    <UserCog className="h-4 w-4" />
                    Nurse
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium transition-all ${
                      role === 'admin'
                        ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-lg'
                        : 'text-text-secondary hover:bg-white/10'
                    }`}
                  >
                    <Shield className="h-4 w-4" />
                    Admin
                  </button>
                </div>

                <FloatingInput
                  label="Username"
                  name="username"
                  value={username}
                  onChange={setUsername}
                  required
                  placeholder="Enter username"
                />
                <FloatingInput
                  label="Password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  required
                  placeholder="Enter password"
                />

                {error && (
                  <p className="text-sm text-red-500 text-center">{error}</p>
                )}

                <Button type="submit" className="w-full" size="lg">
                  Sign In
                </Button>

                <p className="text-xs text-center text-text-secondary">
                  Demo: nurse / nurse123 or admin / admin123
                </p>
              </motion.form>
            ) : (
              <motion.form
                key="nurse-name"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleNurseContinue}
                className="space-y-5"
              >
                <div className="text-center mb-2">
                  <h2 className="text-lg font-semibold text-text-primary">
                    Welcome, Nurse
                  </h2>
                  <p className="text-sm text-text-secondary mt-1">
                    Enter your name to start your session. Required for audit trail.
                  </p>
                </div>

                <FloatingInput
                  label="Nurse Name"
                  name="nurseName"
                  value={nurseName}
                  onChange={setNurseNameLocal}
                  required
                  placeholder="e.g. Jane Doe, RN"
                />

                {error && (
                  <p className="text-sm text-red-500 text-center">{error}</p>
                )}

                <Button type="submit" className="w-full" size="lg">
                  Start Session
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </GlassCard>
      </motion.div>
    </div>
  );
}
