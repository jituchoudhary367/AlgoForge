import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';
import { Layout } from './components/Layout';

// Public pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { OAuthCallbackPage } from './pages/OAuthCallbackPage';
import { InviteAcceptPage } from './pages/InviteAcceptPage';
import { OnboardingPage } from './pages/OnboardingPage';

// Protected pages
import { Dashboard } from './components/Dashboard';
import { MyProjects } from './components/MyProjects';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage';
import { Experiments } from './components/Experiments';
import { Roadmap } from './components/Roadmap';
import { Learning } from './components/Learning';
import { Collaborations } from './components/Collaborations';
import { SettingsPage } from './pages/SettingsPage';
import { Explore } from './components/Explore';
import { ExploreProjectPage } from './pages/ExploreProjectPage';
import { AdminPage } from './pages/AdminPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  const initialize = useAuthStore((s) => s.initialize);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    initialize();
  }, []);

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'var(--background)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            border: '2px solid #262626',
            borderTopColor: 'var(--foreground)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/callback" element={<OAuthCallbackPage />} />
        <Route path="/invite/:token" element={<InviteAcceptPage />} />
        <Route path="/explore" element={<Layout><Explore /></Layout>} />
        <Route path="/explore/:slug" element={<Layout><ExploreProjectPage /></Layout>} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/projects" element={<MyProjects />} />
            <Route path="/projects/:slug" element={<ProjectWorkspacePage />} />
            <Route path="/experiments" element={<Experiments />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/learning" element={<Navigate to="/roadmap" replace />} />
            <Route path="/learning/:nodeSlug" element={<Learning />} />
            <Route path="/collaborations" element={<Collaborations />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile/:username" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route element={<AdminRoute />}>
          <Route element={<Layout />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}