import React from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { getDefaultRouteForRole, RoleName } from '@elqyra/shared';
import { ThemeProvider } from './context/ThemeContext';
import { I18nProvider } from './context/I18nContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/ui/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { Button, PageSkeleton, PermissionDenied } from './components/ui/Primitives';
import { LandingPage } from './pages/LandingPage';
import { AboutPage } from './pages/AboutPage';
import { WebsiteDevelopmentPage } from './pages/services/WebsiteDevelopmentPage';
import { SoftwareDevelopmentPage } from './pages/services/SoftwareDevelopmentPage';
import { AppDevelopmentPage } from './pages/services/AppDevelopmentPage';
import { DigitalMarketingPage } from './pages/services/DigitalMarketingPage';
import { GraphicDesignPage } from './pages/services/GraphicDesignPage';
import { ItAcademyPage } from './pages/ItAcademyPage';
import { ContactPage } from './pages/ContactPage';
import { DirectoryPage } from './pages/DirectoryPage';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  VerifyEmailPage,
} from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { CoursesPage } from './pages/CoursesPage';
import { CodingArenaPage } from './pages/CodingArenaPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { CareerEnginePage } from './pages/CareerEnginePage';
import {
  InterviewsHubPage,
  InterviewSessionPage,
  InterviewReportPage,
} from './pages/InterviewsPages';
import { ResumePortfolioPage } from './pages/ResumePortfolioPage';
import { PlacementsPage } from './pages/PlacementsPage';
import {
  CommunityPage,
  HackathonsPage,
  CertificatesPage,
} from './pages/CommunityHackathonsPage';
import {
  CollegeAdminPage,
  SuperAdminPage,
  RecruiterPortalPage,
  AnalyticsReportsPage,
} from './pages/AdminPortalsPage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 15000,
    },
  },
});

function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles?: RoleName[];
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 max-w-5xl mx-auto">
        <PageSkeleton />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <AppShell>
        <PermissionDenied
          message={`This page is restricted to: ${allowedRoles.join(', ').replace(/_/g, ' ')}.`}
          action={
            <Link to={getDefaultRouteForRole(user.role)}>
              <Button size="sm">Return to Dashboard</Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  return <AppShell>{children}</AppShell>;
}

export function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <I18nProvider>
            <ToastProvider>
              <AuthProvider>
                <BrowserRouter>
                  <Routes>
                    {/* Public Corporate & Entry Routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/services/website-development" element={<WebsiteDevelopmentPage />} />
                    <Route path="/services/software-development" element={<SoftwareDevelopmentPage />} />
                    <Route path="/services/app-development" element={<AppDevelopmentPage />} />
                    <Route path="/services/digital-marketing" element={<DigitalMarketingPage />} />
                    <Route path="/services/graphic-design" element={<GraphicDesignPage />} />
                    <Route path="/it-academy" element={<ItAcademyPage />} />
                    <Route path="/directory" element={<DirectoryPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/verify-email" element={<VerifyEmailPage />} />

                  {/* Authenticated Role-Guarded Routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/courses"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'SUPER_ADMIN']}>
                        <CoursesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/coding"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY']}>
                        <CodingArenaPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/assessments"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'HOD', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN']}>
                        <AssessmentsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/career"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT']}>
                        <CareerEnginePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/interviews"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'HOD', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN']}>
                        <InterviewsHubPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/interviews/session/:id"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'HOD', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN']}>
                        <InterviewSessionPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/interviews/session/:id/report"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'HOD', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN']}>
                        <InterviewReportPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/interview" element={<Navigate to="/interviews" replace />} />
                  <Route
                    path="/resume"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT']}>
                        <ResumePortfolioPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/placements"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'COMPANY_RECRUITER', 'SUPER_ADMIN']}>
                        <PlacementsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/community"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'ALUMNI', 'FACULTY', 'HOD', 'COLLEGE_ADMIN']}>
                        <CommunityPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/hackathons"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'ALUMNI', 'FACULTY', 'HOD', 'COLLEGE_ADMIN', 'SUPER_ADMIN']}>
                        <HackathonsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/certificates"
                    element={
                      <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'COLLEGE_ADMIN', 'PLACEMENT_OFFICER']}>
                        <CertificatesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/analytics"
                    element={
                      <ProtectedRoute allowedRoles={['FACULTY', 'HOD', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN']}>
                        <AnalyticsReportsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/college"
                    element={
                      <ProtectedRoute allowedRoles={['COLLEGE_ADMIN', 'PRINCIPAL', 'HOD']}>
                        <CollegeAdminPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/super"
                    element={
                      <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                        <SuperAdminPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/recruiter"
                    element={
                      <ProtectedRoute allowedRoles={['COMPANY_RECRUITER']}>
                        <RecruiterPortalPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </BrowserRouter>
              </AuthProvider>
            </ToastProvider>
          </I18nProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
