import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Code2,
  ClipboardCheck,
  Compass,
  Mic,
  FileText,
  Briefcase,
  Building2,
  Users,
  Trophy,
  Award,
  BarChart3,
  Settings,
  ShieldCheck,
  LogOut,
  Bell,
  Sun,
  Moon,
  Languages,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ROLE_LABELS, RoleName } from '@elqyra/shared';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useI18n } from '../../context/I18nContext';
import { apiRequest } from '../../lib/api';
import { Badge, BrandMark } from '../ui/Primitives';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles?: RoleName[];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t, toggleLang } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(
    () => localStorage.getItem('elqyra_sidebar_collapsed') === '1'
  );

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('elqyra_sidebar_collapsed', next ? '1' : '0');
      return next;
    });
  };

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest<{ notifications: any[]; unreadCount: number }>('/notifications'),
    enabled: !!user,
    refetchInterval: 30000,
  });

  const markAllRead = useMutation({
    mutationFn: () => apiRequest('/notifications/read-all', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  if (!user) return <>{children}</>;

  const allNavItems: NavItem[] = [
    { to: '/dashboard', label: t.dashboard, icon: <LayoutDashboard className="h-4 w-4 shrink-0" /> },
    {
      to: '/courses',
      label: t.courses,
      icon: <BookOpen className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'FACULTY', 'HOD', 'COLLEGE_ADMIN'],
    },
    {
      to: '/coding',
      label: t.coding,
      icon: <Code2 className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'FACULTY'],
    },
    {
      to: '/assessments',
      label: t.assessments,
      icon: <ClipboardCheck className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'FACULTY', 'HOD', 'PLACEMENT_OFFICER'],
    },
    {
      to: '/interviews',
      label: t.aiInterview,
      icon: <Mic className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'FACULTY', 'HOD', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN'],
    },
    {
      to: '/career',
      label: t.careerEngine,
      icon: <Compass className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT'],
    },
    {
      to: '/resume',
      label: t.resumePortfolio,
      icon: <FileText className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT'],
    },
    {
      to: '/placements',
      label: t.placements,
      icon: <Briefcase className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'COMPANY_RECRUITER'],
    },
    {
      to: '/community',
      label: t.community,
      icon: <Users className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'ALUMNI', 'FACULTY', 'HOD', 'COLLEGE_ADMIN'],
    },
    {
      to: '/hackathons',
      label: t.hackathons,
      icon: <Trophy className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'ALUMNI', 'FACULTY', 'COLLEGE_ADMIN'],
    },
    {
      to: '/certificates',
      label: t.certificates,
      icon: <Award className="h-4 w-4 shrink-0" />,
      roles: ['STUDENT', 'FACULTY', 'COLLEGE_ADMIN', 'PLACEMENT_OFFICER'],
    },
    {
      to: '/analytics',
      label: t.analytics,
      icon: <BarChart3 className="h-4 w-4 shrink-0" />,
      roles: ['FACULTY', 'HOD', 'PRINCIPAL', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'SUPER_ADMIN'],
    },
    {
      to: '/admin/college',
      label: t.collegeAdmin,
      icon: <Building2 className="h-4 w-4 shrink-0" />,
      roles: ['COLLEGE_ADMIN', 'PRINCIPAL', 'HOD'],
    },
    {
      to: '/admin/super',
      label: t.superAdmin,
      icon: <ShieldCheck className="h-4 w-4 shrink-0" />,
      roles: ['SUPER_ADMIN'],
    },
    {
      to: '/recruiter',
      label: t.recruiterPortal,
      icon: <Building2 className="h-4 w-4 shrink-0" />,
      roles: ['COMPANY_RECRUITER'],
    },
    { to: '/settings', label: t.settings, icon: <Settings className="h-4 w-4 shrink-0" /> },
  ];

  const navItems = allNavItems.filter((item) => !item.roles || item.roles.includes(user.role));
  const currentNav = navItems.find(
    (item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)
  );

  const renderSidebar = (isCompact: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div>
        <div className="flex items-center justify-between px-2 py-2 mb-2">
          <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
            <BrandMark compact={isCompact} />
          </Link>
          {!isMobile && (
            <button
              type="button"
              onClick={toggleCollapsed}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCompact ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <nav className="space-y-0.5" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                title={isCompact ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                } ${isCompact ? 'justify-center px-2' : ''}`}
              >
                {item.icon}
                {!isCompact && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-4 space-y-2">
        {!isCompact && (
          <div className="rounded-lg bg-slate-100 dark:bg-slate-800/70 p-2.5">
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
              {user.fullName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            <Badge variant="indigo" className="mt-1.5 text-[10px]">
              {ROLE_LABELS[user.role]}
            </Badge>
          </div>
        )}
        <button
          type="button"
          title={isCompact ? t.logout : undefined}
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
          className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors ${
            isCompact ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCompact && <span>{t.logout}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:block shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen overflow-y-auto transition-all duration-150 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderSidebar(collapsed)}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full overflow-y-auto z-10 border-r border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3.5 right-3.5 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebar(false, true)}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {user.isDemo && (
          <div className="bg-slate-900 dark:bg-slate-900 text-slate-200 border-b border-slate-800 text-xs px-4 py-1.5 text-center">
            {t.demoBanner}
          </div>
        )}

        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-3 px-4 lg:px-6">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="md:hidden rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Breadcrumbs + Tenant Context */}
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
                <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[140px] sm:max-w-[240px]">
                  {user.tenant?.name || 'ELQYRA Platform'}
                </span>
                {user.tenant?.code && (
                  <Badge variant="default" className="hidden sm:inline-flex font-mono text-[11px]">
                    {user.tenant.code}
                  </Badge>
                )}
                {user.department && (
                  <Badge variant="indigo" className="hidden lg:inline-flex text-[11px]">
                    {user.department.code}
                  </Badge>
                )}
                {currentNav && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0 hidden sm:block" />
                    <span className="text-slate-600 dark:text-slate-400 truncate hidden sm:block">
                      {currentNav.label}
                    </span>
                  </>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-2 relative shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Switch Language (English / Tamil)"
              >
                <Languages className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.languageLabel}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Toggle Dark Mode"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                className="relative rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {(notifData?.unreadCount ?? 0) > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                    {notifData?.unreadCount}
                  </span>
                )}
              </button>

              <Link
                to="/settings"
                className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="h-5 w-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.fullName.split(' ')[0]}</span>
              </Link>

              {notifOpen && (
                <div className="absolute right-0 top-11 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-semibold">Notifications</span>
                    <button
                      type="button"
                      onClick={() => markAllRead.mutate()}
                      className="text-xs text-indigo-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {(notifData?.notifications || []).length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">All caught up.</p>
                    ) : (
                      (notifData?.notifications || []).map((n) => (
                        <div
                          key={n.id}
                          className={`py-2.5 text-xs ${n.isRead ? 'opacity-65' : 'font-medium'}`}
                        >
                          <p className="text-slate-900 dark:text-white">{n.title}</p>
                          <p className="text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
