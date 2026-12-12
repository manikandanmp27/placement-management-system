import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2, RefreshCw } from 'lucide-react';

import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { BackendStatusProvider, useBackendStatus } from './contexts/BackendStatusContext';
import { AuthProvider } from './contexts/AuthContext';

import { useAuth } from './contexts/AuthContext';

import ProtectedRoute from './components/auth/ProtectedRoute';
import ServerWarmupScreen from './components/common/ServerWarmupScreen';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import CompaniesPage from './pages/CompaniesPage';
import JobsPage from './pages/JobsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import InterviewsPage from './pages/InterviewsPage';
import PlacementsPage from './pages/PlacementsPage';
import StatisticsPage from './pages/StatisticsPage';

import StudentApplicationsPage from './pages/StudentApplicationsPage';
import StudentInterviewsPage from './pages/StudentInterviewsPage';
import StudentPlacementPage from './pages/StudentPlacementPage';
import StudentProfilePage from './pages/StudentProfilePage';
import OfficerAccountsPage from './pages/OfficerAccountsPage';
import DepartmentsPage from './pages/DepartmentsPage';
import ReportsPage from './pages/ReportsPage';


function ApplicationsRoute() {
  const { isStudent } = useAuth();
  return isStudent ? <Navigate to="/my-applications" replace /> : <ApplicationsPage />;
}

function InterviewsRoute() {
  const { isStudent } = useAuth();
  return isStudent ? <Navigate to="/my-interviews" replace /> : <InterviewsPage />;
}

function PlacementsRoute() {
  const { isStudent } = useAuth();
  return isStudent ? <Navigate to="/my-placement" replace /> : <PlacementsPage />;
}

function BackendWarmupGate({ children }) {
  const { isChecking, isWaking, bypassed, elapsedSeconds, attempt, retryNow } = useBackendStatus();

  if (isChecking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--color-page-bg)',
        }}
        aria-label="Checking backend connection"
      >
        <Loader2 size={32} className="spin" style={{ color: 'var(--color-primary)' }} />
      </div>
    );
  }

  if (isWaking && !bypassed) {
    return <ServerWarmupScreen />;
  }

  return (
    <>
      {isWaking && bypassed && (
        <div
          role="status"
          style={{
            backgroundColor: 'var(--color-warning-bg, #FEF3C7)',
            color: 'var(--color-warning-text, #92400E)',
            borderBottom: '1px solid var(--color-border)',
            padding: 'var(--space-2) var(--space-4)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'var(--space-3)',
            flexWrap: 'wrap',
            zIndex: 'var(--z-sticky)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
            <Loader2 size={14} className="spin" />
            <span>
              Waking up backend server ({elapsedSeconds}s, attempt #{Math.max(1, attempt)}) — login and data requests will connect once ready.
            </span>
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={retryNow}
            style={{ padding: '2px 10px', height: '26px', fontSize: 'var(--text-xs)' }}
          >
            <RefreshCw size={12} />
            <span>Check Now</span>
          </button>
        </div>
      )}
      {children}
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BackendStatusProvider>
          <AuthProvider>
            <BackendWarmupGate>
              <BrowserRouter>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  <Route
                    path="/"
                    element={
                      <ProtectedRoute>
                        <AppLayout />
                      </ProtectedRoute>
                    }
                  >
                <Route index element={<DashboardPage />} />
                <Route
                  path="students"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_PLACEMENT_OFFICER', 'ROLE_ADMIN']}>
                      <StudentsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="departments"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_PLACEMENT_OFFICER', 'ROLE_ADMIN']}>
                      <DepartmentsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="officers"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                      <OfficerAccountsPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="companies" element={<CompaniesPage />} />

                <Route path="jobs" element={<JobsPage />} />

                {/* Role-adaptive / dedicated routes */}
                <Route path="applications" element={<ApplicationsRoute />} />
                <Route path="interviews" element={<InterviewsRoute />} />
                <Route path="placements" element={<PlacementsRoute />} />
                <Route path="statistics" element={<StatisticsPage />} />
                <Route
                  path="reports"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_PLACEMENT_OFFICER', 'ROLE_ADMIN']}>
                      <ReportsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Student Portal Dedicated Views */}
                <Route
                  path="my-applications"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                      <StudentApplicationsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="my-interviews"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                      <StudentInterviewsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="my-placement"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                      <StudentPlacementPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="my-profile"
                  element={
                    <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
                      <StudentProfilePage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
                </Routes>
              </BrowserRouter>
            </BackendWarmupGate>
          </AuthProvider>
        </BackendStatusProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;

