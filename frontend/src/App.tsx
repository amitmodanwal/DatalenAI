import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { telemetry } from './services/telemetry';
import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './pages/DashboardPage';
import { UploadPage } from './pages/UploadPage';
import { AnalysisWorkspace } from './pages/AnalysisWorkspace';
import { MyAnalysesPage } from './pages/MyAnalysesPage';
import { AssistantPage } from './pages/AssistantPage';
import { ReportsPage } from './pages/ReportsPage';
import { PricingPage } from './pages/PricingPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';

// Route Tracker for Telemetry
const TelemetryRouteTracker: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    telemetry.trackPageView(location.pathname);
  }, [location.pathname]);

  return null;
};

// Protected Route wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#070B14] text-xs text-slate-500">
        Loading session...
      </div>
    );
  }
  // Allow guest access with default demo if not logged in, or redirect to login
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <TelemetryRouteTracker />
        <Routes>
          {/* Public Marketing Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          {/* Direct Analysis without login or signup */}
          <Route path="/login" element={<Navigate to="/app/upload" replace />} />
          <Route path="/signup" element={<Navigate to="/app/upload" replace />} />

          {/* App Dashboard Routes */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/app/analyses" replace />} />
            <Route path="upload" element={<UploadPage />} />
            <Route path="analysis/:id" element={<AnalysisWorkspace />} />
            <Route path="analyses" element={<MyAnalysesPage />} />
            <Route path="assistant" element={<AssistantPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="pricing" element={<PricingPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="admin" element={<AdminPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};
export default App;
