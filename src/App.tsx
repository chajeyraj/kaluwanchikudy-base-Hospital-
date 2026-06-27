import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuditProvider } from './context/AuditContext';
import { TemplateProvider } from './context/TemplateContext';
import { ClinicProvider } from './context/ClinicContext';
import { SessionSettingsProvider } from './context/SessionSettingsContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, AdminRoute, NurseSessionRoute } from './components/auth/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';
import { LastRouteRedirect } from './components/routing/LastRouteRedirect';
import { LoginPage } from './pages/LoginPage';
import { NurseSessionPage } from './pages/NurseSessionPage';
import { DashboardPage } from './pages/DashboardPage';
import { PatientsPage } from './pages/PatientsPage';
import { PatientProfilePage } from './pages/PatientProfilePage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { TemplateBuilderPage } from './pages/TemplateBuilderPage';
import { NurseActivityPage } from './pages/NurseActivityPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { MyProfilePage } from './pages/MyProfilePage';
import { MyActivityPage } from './pages/MyActivityPage';
import { NurseSessionHistoryPage } from './pages/NurseSessionHistoryPage';

export default function App() {
  return (
    <AuditProvider>
      <TemplateProvider>
        <ClinicProvider>
          <SessionSettingsProvider>
          <AuthProvider>
            <ToastProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                  path="/nurse-session"
                  element={
                    <NurseSessionRoute>
                      <NurseSessionPage />
                    </NurseSessionRoute>
                  }
                />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <MainLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<LastRouteRedirect />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="patients" element={<PatientsPage />} />
                  <Route path="patients/:id" element={<PatientProfilePage />} />
                  <Route path="patients/register" element={<Navigate to="/patients" replace />} />
                  <Route path="patients/search" element={<Navigate to="/patients" replace />} />
                  <Route path="appointments" element={<AppointmentsPage />} />
                  <Route path="appointments/book" element={<Navigate to="/appointments" replace />} />
                  <Route path="my-profile" element={<MyProfilePage />} />
                  <Route path="my-activity" element={<MyActivityPage />} />
                  <Route path="nurse-session-history" element={<NurseSessionHistoryPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route
                    path="admin/templates"
                    element={
                      <AdminRoute>
                        <TemplateBuilderPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="admin/nurse-activity"
                    element={
                      <AdminRoute>
                        <NurseActivityPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="admin/audit-logs"
                    element={
                      <AdminRoute>
                        <AuditLogPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="settings"
                    element={
                      <AdminRoute>
                        <SettingsPage />
                      </AdminRoute>
                    }
                  />
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </BrowserRouter>
            </ToastProvider>
          </AuthProvider>
          </SessionSettingsProvider>
        </ClinicProvider>
      </TemplateProvider>
    </AuditProvider>
  );
}
