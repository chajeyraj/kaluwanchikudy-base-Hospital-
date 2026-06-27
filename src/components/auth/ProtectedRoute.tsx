import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { ReactNode } from 'react';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, needsNurseSession } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (needsNurseSession) {
    return <Navigate to="/nurse-session" replace />;
  }

  return <>{children}</>;
}

/** Allows nurse account without an active nurse-name session (enter-name screen). */
export function NurseSessionRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, user, needsNurseSession } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'nurse') {
    return <Navigate to="/dashboard" replace />;
  }

  if (!needsNurseSession) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}
