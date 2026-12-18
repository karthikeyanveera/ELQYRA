import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Flame,
  Trophy,
  Target,
  BookOpen,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Award,
  Users,
  Building2,
  Briefcase,
} from 'lucide-react';
import { ROLE_LABELS } from '@elqyra/shared';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { apiRequest, getErrorMessage } from '../lib/api';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  PageHeader,
  PageSkeleton,
} from '../components/ui/Primitives';

export function DashboardPage() {
  const { user } = useAuth();
  const { t } = useI18n();

  const isStudent = user?.role === 'STUDENT';
  const isStaff = [
    'FACULTY',
    'HOD',
    'PRINCIPAL',
    'PLACEMENT_OFFICER',
    'COLLEGE_ADMIN',
    'SUPER_ADMIN',
  ].includes(user?.role || '');

  const {
    data: studentRes,
    isLoading: studentLoading,
    isError: studentIsError,
    error: studentError,
    refetch: refetchStudent,
  } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: () => apiRequest<{ data: any }>('/analytics/student-dashboard'),
    enabled: isStudent,
  });

  const {
    data: collegeRes,
    isLoading: staffLoading,
    isError: staffIsError,
    error: staffError,
    refetch: refetchStaff,
  } = useQuery({
    queryKey: ['college-overview'],
    queryFn: () => apiRequest<{ data: any }>('/analytics/college-overview'),
    enabled: isStaff,
  });

  const studentDash = studentRes?.data;
  const collegeDash = collegeRes?.data;

  if ((isStudent && studentLoading) || (isStaff && staffLoading)) {
    return <PageSkeleton />;
  }

  if (isStudent && studentIsError) {
    return (
      <ErrorBanner
        title="Unable to load student dashboard"
        message={getErrorMessage(studentError)}
        onRetry={() => refetchStudent()}
      />
    );
  }

  if (isStaff && staffIsError) {
    return (
      <ErrorBanner
        title="Unable to load college analytics"
        message={getErrorMessage(staffError)}
        onRetry={() => refetchStaff()}
      />
    );
  }

  if (isStudent && studentDash) {
    const sp = studentDash.student;
    const skillChartData = (sp?.studentSkills || []).map((s: any) => ({
      name: s.skill.name.split(' ')[0],
      score: s.proficiency,
    }));

    return (
      <div className="space-y-6">
        <PageHeader
          title={`${t.welcomeBack}, ${user?.fullName.split(' ')[0]}`}
          description={`${user?.tenant?.name || 'College'} • ${user?.department?.code || 'General'} • Semester ${sp?.currentSemester ?? 6} • Target: ${sp?.targetRole || 'Software Engineer'}`}
          actions={
            <>
              <Link to="/career">
                <Button variant="outline" size="sm">
                  AI Career Engine
                </Button>
              </Link>
              <Link to="/coding">
                <Button size="sm">
                  Practice Coding <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </>
          }
        />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.placementReadiness}</span>
              <Target className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">
              {sp?.placementReadiness ?? 60}%
            </div>
            <p className="text-xs text-slate-500 mt-1">
              CGPA {sp?.cgpa?.toFixed(2) ?? '0.00'} • {sp?.activeBacklogs ?? 0} backlogs
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.xpPoints}</span>
              <Trophy className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">{sp?.xpPoints ?? 0} XP</div>
            <p className="text-xs text-slate-500 mt-1">
              Level {sp?.level ?? 1} • Rank #{studentDash.leaderboardRank}
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.codingStreak}</span>
              <Flame className="h-4 w-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">
              {sp?.codingStreak ?? 0} days
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {studentDash.codingSolved} verified solutions
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{t.skillScore}</span>
              <Award className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">
              {studentDash.avgSkillScore}%
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Profile {sp?.profileCompleteness ?? 70}% complete
            </p>
          </Card>
        </div>

        {/* Skill Breakdown + Gaps */}
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Skill Proficiency Breakdown
              </h2>
              <Link to="/career" className="text-xs font-medium text-indigo-600 hover:underline">
                View roadmap →
              </Link>
            </div>
            {skillChartData.length === 0 ? (
              <EmptyState
                icon={<Target className="h-5 w-5" />}
                title="No skill benchmarks recorded yet"
                description="Complete an assessment or generate a career roadmap to track skill scores."
                action={
                  <Link to="/assessments">
                    <Button size="sm">Take Assessment</Button>
                  </Link>
                }
              />
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={skillChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="lg:col-span-5 p-5 space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Skill Gap Alerts
            </h2>
            {(studentDash.skillGaps || []).length === 0 ? (
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                All tracked skills meet the 75% target benchmark.
              </p>
            ) : (
              <div className="space-y-2.5">
                {studentDash.skillGaps.map((g: any) => (
                  <div
                    key={g.skill}
                    className="flex items-center justify-between rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 p-3"
                  >
                    <div>
                      <p className="text-xs font-semibold">{g.skill}</p>
                      <p className="text-[11px] text-slate-500">Target benchmark: 75%</p>
                    </div>
                    <Badge variant="amber">{g.proficiency}%</Badge>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Earned Badges
              </h3>
              {(studentDash.badges || []).length === 0 ? (
                <p className="text-xs text-slate-500">Complete courses or problems to unlock badges.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {studentDash.badges.map((b: any) => (
                    <Badge key={b.id} variant="indigo">
                      <Award className="h-3 w-3" /> {b.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Courses, Assessments & Drives */}
        <div className="grid md:grid-cols-3 gap-5">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-slate-500" /> Active Courses
              </h3>
              <Link to="/courses" className="text-xs text-indigo-600 hover:underline">
                All
              </Link>
            </div>
            {(studentDash.enrollments || []).length === 0 ? (
              <p className="text-xs text-slate-500">No active enrollments yet.</p>
            ) : (
              <div className="space-y-3">
                {studentDash.enrollments.map((e: any) => (
                  <div key={e.id} className="text-xs">
                    <div className="flex justify-between font-medium gap-2">
                      <span className="truncate">{e.course.title}</span>
                      <span className="tabular-nums shrink-0">{e.progressPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-1.5 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${e.progressPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-500" /> Assessments
              </h3>
              <Link to="/assessments" className="text-xs text-indigo-600 hover:underline">
                View all
              </Link>
            </div>
            {(studentDash.upcomingAssessments || []).length === 0 ? (
              <p className="text-xs text-slate-500">No published assessments.</p>
            ) : (
              <div className="space-y-2">
                {studentDash.upcomingAssessments.map((a: any) => (
                  <Link
                    key={a.id}
                    to="/assessments"
                    className="block rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 hover:border-indigo-500 transition-colors text-xs"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{a.title}</p>
                    <p className="text-slate-500 mt-0.5">
                      {a.category.replace(/_/g, ' ')} • {a.durationMinutes} mins
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-slate-500" /> Placement Drives
              </h3>
              <Link to="/placements" className="text-xs text-indigo-600 hover:underline">
                Explore
              </Link>
            </div>
            {(studentDash.upcomingDrives || []).length === 0 ? (
              <p className="text-xs text-slate-500">No upcoming drives scheduled.</p>
            ) : (
              <div className="space-y-2">
                {studentDash.upcomingDrives.map((d: any) => (
                  <Link
                    key={d.id}
                    to="/placements"
                    className="block rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 hover:border-indigo-500 transition-colors text-xs"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{d.company.name}</p>
                    <p className="text-slate-500 mt-0.5">
                      {d.job.title} • {new Date(d.driveDate).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  if (isStaff && collegeDash) {
    const s = collegeDash.summary;
    return (
      <div className="space-y-6">
        <PageHeader
          title={
            user?.role === 'SUPER_ADMIN'
              ? 'Platform SaaS Overview'
              : `${user?.tenant?.name || 'College'} Overview`
          }
          description={`Role: ${ROLE_LABELS[user!.role]} • Real-time institutional metrics`}
          actions={
            <Link to="/analytics">
              <Button size="sm">Analytics & Reports</Button>
            </Link>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Active Students</span>
              <Users className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">{s.totalStudents}</div>
            <p className="text-xs text-slate-500 mt-1">Avg CGPA: {s.avgCgpa}</p>
          </Card>
          <Card className="p-4">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Avg Placement Readiness</span>
              <Target className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">{s.avgReadiness}%</div>
            <p className="text-xs text-slate-500 mt-1">{s.drivesCount} campus drives</p>
          </Card>
          <Card className="p-4">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Applications / Offers</span>
              <Briefcase className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">
              {s.applicationsCount} / {s.offeredCount}
            </div>
            <p className="text-xs text-slate-500 mt-1">{s.shortlistedCount} shortlisted</p>
          </Card>
          <Card className="p-4">
            <div className="flex justify-between text-xs text-slate-500">
              <span>
                {collegeDash.saasMetrics ? 'Onboarded Colleges' : 'Departments & Faculty'}
              </span>
              <Building2 className="h-4 w-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold tabular-nums mt-2">
              {collegeDash.saasMetrics
                ? collegeDash.saasMetrics.totalTenants
                : `${s.departmentsCount} / ${s.totalFaculty}`}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {collegeDash.saasMetrics
                ? `${collegeDash.saasMetrics.totalAiTokensUsed.toLocaleString()} AI tokens`
                : `${s.coursesCount} active courses`}
            </p>
          </Card>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 p-5">
            <h2 className="text-sm font-semibold mb-4">Department Readiness Comparison</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={collegeDash.departmentBreakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="code" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar
                    dataKey="avgReadiness"
                    name="Avg Readiness %"
                    fill="#4F46E5"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-5 p-5 space-y-3">
            <h2 className="text-sm font-semibold">Students Needing Mentoring Attention</h2>
            {(collegeDash.weakStudents || []).length === 0 ? (
              <p className="text-xs text-slate-500">No students currently flagged below threshold.</p>
            ) : (
              <div className="space-y-2">
                {collegeDash.weakStudents.map((st: any) => (
                  <div
                    key={st.rollNumber}
                    className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold truncate">{st.name}</p>
                      <p className="text-slate-500">
                        {st.rollNumber} • {st.department} • CGPA {st.cgpa}
                      </p>
                    </div>
                    <Badge variant="amber">{st.readiness}% Ready</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${t.welcomeBack}, ${user?.fullName}`}
        description={`Signed in as ${user ? ROLE_LABELS[user.role] : 'Member'}`}
        actions={
          user?.role === 'COMPANY_RECRUITER' ? (
            <Link to="/recruiter">
              <Button size="sm">Open Recruiter Portal</Button>
            </Link>
          ) : (
            <Link to="/community">
              <Button size="sm">Open Community Hub</Button>
            </Link>
          )
        }
      />
      <Card className="p-6">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Use the sidebar navigation to review mentorship requests, job openings, and campus events.
        </p>
      </Card>
    </div>
  );
}
