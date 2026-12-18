import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Download, ShieldCheck, BarChart3, Plus } from 'lucide-react';
import {
  collegeOnboardSchema,
  departmentCreateSchema,
  jobCreateSchema,
} from '@elqyra/shared';
import { apiRequest, getErrorMessage } from '../lib/api';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Field,
  PageHeader,
  PageSkeleton,
  inputClassName,
} from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

export function CollegeAdminPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const {
    data: collegeData,
    isLoading: collegeLoading,
    isError: collegeError,
    error: collegeErrObj,
    refetch,
  } = useQuery({
    queryKey: ['current-college'],
    queryFn: () => apiRequest<{ college: any }>('/colleges/current'),
  });

  const { data: usersData } = useQuery({
    queryKey: ['tenant-users'],
    queryFn: () => apiRequest<{ users: any[] }>('/users'),
  });

  const { data: auditData } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => apiRequest<{ logs: any[] }>('/users/audit-logs'),
  });

  const addDeptMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest('/colleges/departments', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-college'] });
      setDeptName('');
      setDeptCode('');
      setFormError(null);
      pushToast({ title: 'Department added', type: 'success' });
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  if (collegeLoading) return <PageSkeleton />;
  if (collegeError) {
    return (
      <ErrorBanner
        title="Could not load college configuration"
        message={getErrorMessage(collegeErrObj)}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="College Administration"
        description="Manage institutional departments, tenant users, and security audit logs."
      />

      {formError && <ErrorBanner title="Action failed" message={formError} />}

      <div className="grid md:grid-cols-2 gap-5">
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold">
            Departments ({collegeData?.college?.departments?.length ?? 0})
          </h2>
          <div className="flex flex-wrap gap-2">
            {(collegeData?.college?.departments || []).map((d: any) => (
              <Badge key={d.id} variant="indigo">
                {d.code} — {d.name}
              </Badge>
            ))}
          </div>
          <div className="grid sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <input
              value={deptCode}
              onChange={(e) => setDeptCode(e.target.value)}
              placeholder="Code (e.g. AI)"
              className={`${inputClassName} text-xs uppercase`}
            />
            <input
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="Department Name"
              className={`${inputClassName} text-xs`}
            />
            <Button
              size="sm"
              disabled={addDeptMutation.isPending}
              onClick={() => {
                const parsed = departmentCreateSchema.safeParse({
                  code: deptCode.trim().toUpperCase(),
                  name: deptName.trim(),
                });
                if (!parsed.success) {
                  setFormError(parsed.error.errors[0]?.message || 'Invalid department details.');
                  return;
                }
                addDeptMutation.mutate(parsed.data);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-semibold">
            Tenant Users ({usersData?.users?.length ?? 0})
          </h2>
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {(usersData?.users || []).map((u) => (
              <div key={u.id} className="py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{u.fullName}</p>
                  <p className="text-slate-500 truncate">{u.email}</p>
                </div>
                <Badge variant="default">{u.role}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-semibold">Recent Security Audit Logs</h2>
        <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {(auditData?.logs || []).length === 0 ? (
            <p className="text-slate-500 py-4">No audit events recorded yet.</p>
          ) : (
            auditData?.logs.map((l) => (
              <div key={l.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>{l.action}</strong> on {l.resource} • {l.user?.email || 'System'}
                </span>
                <span className="text-slate-400 tabular-nums">
                  {new Date(l.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}

export function SuperAdminPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [city, setCity] = useState('Chennai');
  const [state, setState] = useState('Tamil Nadu');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('Elqyra@2026');
  const [formError, setFormError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['all-colleges'],
    queryFn: () => apiRequest<{ colleges: any[] }>('/colleges'),
  });

  const onboardMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest('/colleges/onboard', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-colleges'] });
      setName('');
      setCode('');
      setAdminName('');
      setAdminEmail('');
      setFormError(null);
      pushToast({ title: 'College tenant onboarded', type: 'success' });
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  const handleOnboard = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = collegeOnboardSchema.safeParse({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      city: city.trim(),
      state: state.trim(),
      adminName: adminName.trim(),
      adminEmail: adminEmail.trim(),
      adminPassword,
    });
    if (!parsed.success) {
      setFormError(parsed.error.errors[0]?.message || 'Check college onboarding fields.');
      return;
    }
    setFormError(null);
    onboardMutation.mutate(parsed.data);
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin SaaS Control Panel"
        description="Onboard new college tenants, monitor AI/storage usage, and govern subscriptions."
      />

      {formError && <ErrorBanner title="Onboarding validation error" message={formError} />}
      {isError && (
        <ErrorBanner
          title="Could not load tenants"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      <Card className="p-5">
        <form onSubmit={handleOnboard} className="space-y-4">
          <h2 className="text-sm font-semibold">Onboard New College Tenant</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="College Name">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="SSN College of Engineering"
                className={`${inputClassName} text-xs`}
              />
            </Field>
            <Field label="College Code">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ELQ-SSN"
                className={`${inputClassName} text-xs uppercase`}
              />
            </Field>
            <Field label="City">
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={`${inputClassName} text-xs`}
              />
            </Field>
            <Field label="State">
              <input
                value={state}
                onChange={(e) => setState(e.target.value)}
                className={`${inputClassName} text-xs`}
              />
            </Field>
            <Field label="Admin Full Name">
              <input
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Dr. Priya Venkat"
                className={`${inputClassName} text-xs`}
              />
            </Field>
            <Field label="Admin Email">
              <input
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@ssn.elqyra.edu"
                className={`${inputClassName} text-xs`}
              />
            </Field>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-60">
              <Field label="Initial Admin Password">
                <input
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  type="password"
                  className={`${inputClassName} text-xs`}
                />
              </Field>
            </div>
            <Button type="submit" size="sm" disabled={onboardMutation.isPending}>
              {onboardMutation.isPending ? 'Onboarding...' : 'Onboard College Tenant'}
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {(data?.colleges || []).map((c) => (
          <Card key={c.id} className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-base">{c.name}</h3>
              <Badge variant="indigo" className="font-mono">
                {c.code}
              </Badge>
            </div>
            <p className="text-xs text-slate-500">
              {c.city}, {c.state} • Plan: {c.planTier} ({c.subscription?.status || 'ACTIVE'})
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
                <span className="text-slate-500 block">Users</span>
                <strong className="tabular-nums">{c._count.users}</strong>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
                <span className="text-slate-500 block">Departments</span>
                <strong className="tabular-nums">{c._count.departments}</strong>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
                <span className="text-slate-500 block">AI Tokens</span>
                <strong className="tabular-nums">
                  {c.subscription?.aiTokensUsed?.toLocaleString() ?? 0}
                </strong>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function RecruiterPortalPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Bengaluru');
  const [minCgpa, setMinCgpa] = useState(7.5);
  const [salaryMaxLpa, setSalaryMaxLpa] = useState(14);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const createJobMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest('/placements/jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      setTitle('');
      setDescription('');
      setFormError(null);
      pushToast({ title: 'Job opening published to partner colleges', type: 'success' });
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  const handlePublishJob = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = jobCreateSchema.safeParse({
      title: title.trim(),
      location: location.trim(),
      minCgpa: Number(minCgpa),
      salaryMinLpa: 8,
      salaryMaxLpa: Number(salaryMaxLpa),
      allowedDepartments: ['CSE', 'IT', 'ECE'],
      eligibleGraduationYears: [2027],
      description: description.trim(),
      deadline: '2027-04-01',
    });
    if (!parsed.success) {
      setFormError(parsed.error.errors[0]?.message || 'Check job posting details.');
      return;
    }
    setFormError(null);
    createJobMutation.mutate(parsed.data);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Recruiter Portal"
        description="Publish campus openings with transparent eligibility rules and review applicants in Placements."
      />

      {formError && <ErrorBanner title="Job validation error" message={formError} />}

      <Card className="p-5 max-w-2xl">
        <form onSubmit={handlePublishJob} className="space-y-4">
          <h2 className="text-sm font-semibold">Create Campus Job Opening</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Job Title">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Cloud Backend Engineer"
                className={`${inputClassName} text-xs`}
              />
            </Field>
            <Field label="Location">
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru"
                className={`${inputClassName} text-xs`}
              />
            </Field>
            <Field label="Minimum CGPA">
              <input
                type="number"
                step="0.1"
                value={minCgpa}
                onChange={(e) => setMinCgpa(Number(e.target.value))}
                className={`${inputClassName} text-xs`}
              />
            </Field>
            <Field label="Max CTC (LPA)">
              <input
                type="number"
                value={salaryMaxLpa}
                onChange={(e) => setSalaryMaxLpa(Number(e.target.value))}
                className={`${inputClassName} text-xs`}
              />
            </Field>
          </div>
          <Field label="Role Description (min 10 characters)">
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Role responsibilities and tech stack..."
              className={`${inputClassName} text-xs`}
            />
          </Field>
          <Button type="submit" disabled={createJobMutation.isPending}>
            {createJobMutation.isPending ? 'Publishing...' : 'Publish Job Opening'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function AnalyticsReportsPage() {
  const { pushToast } = useToast();
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['college-overview', departmentFilter],
    queryFn: () =>
      apiRequest<{ data: any; meta: any }>(
        `/analytics/college-overview?department=${encodeURIComponent(departmentFilter)}`
      ),
  });

  const downloadCsv = async () => {
    try {
      const csv = await apiRequest<string>('/analytics/export/csv');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'elqyra-college-report.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      pushToast({ title: 'Export failed', description: getErrorMessage(err), type: 'error' });
    }
  };

  if (isLoading) return <PageSkeleton />;
  if (isError) {
    return (
      <ErrorBanner
        title="Could not load institutional analytics"
        message={getErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  const data = res!.data;
  const interviewMetrics = data.interviewMetrics;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics & NIRF / NAAC Reports"
        description={data?.nirfNaacNotice}
        actions={
          <>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className={`${inputClassName} w-auto py-1.5 text-xs`}
              aria-label="Filter by department"
            >
              <option value="ALL">All Departments</option>
              {(data?.departmentBreakdown || []).map((d: any) => (
                <option key={d.code} value={d.code}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
            <Button size="sm" variant="outline" onClick={downloadCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Button size="sm" onClick={() => window.print()}>
              Print / PDF Report
            </Button>
          </>
        }
      />

      {/* Batch Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs text-slate-500">Scoped Students</span>
          <div className="text-2xl font-bold tabular-nums mt-1">{data.summary.totalStudents}</div>
          <p className="text-xs text-slate-500 mt-1">Avg CGPA: {data.summary.avgCgpa}</p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-slate-500">Placement Readiness</span>
          <div className="text-2xl font-bold tabular-nums mt-1">{data.summary.avgReadiness}%</div>
          <p className="text-xs text-slate-500 mt-1">
            {data.summary.shortlistedCount} shortlisted • {data.summary.offeredCount} offers
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-slate-500">Interview Readiness Avg</span>
          <div className="text-2xl font-bold tabular-nums text-indigo-600 mt-1">
            {interviewMetrics?.avgScorePct ?? 0}%
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {interviewMetrics?.completedSessions ?? 0} of {interviewMetrics?.totalSessions ?? 0} sessions completed
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs text-slate-500">Courses & Assessments</span>
          <div className="text-2xl font-bold tabular-nums mt-1">
            {data.summary.coursesCount} / {data.summary.assessmentsCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">{data.summary.drivesCount} active drives</p>
        </Card>
      </div>

      {/* Department-Wise Summary */}
      <Card className="p-5 overflow-x-auto">
        <h2 className="text-sm font-semibold mb-3">Department-Wise Academic & Placement Summary</h2>
        {(data?.departmentBreakdown || []).length === 0 ? (
          <EmptyState
            icon={<BarChart3 className="h-5 w-5" />}
            title="No department metrics yet"
            description="Add departments and student records to view analytics."
          />
        ) : (
          <table className="w-full min-w-[520px] text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-2 pr-4">Department</th>
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Students</th>
                <th className="py-2 pr-4">Avg CGPA</th>
                <th className="py-2">Avg Placement Readiness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.departmentBreakdown.map((d: any) => (
                <tr key={d.code}>
                  <td className="py-2.5 pr-4 font-medium">{d.name}</td>
                  <td className="py-2.5 pr-4 font-mono">{d.code}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{d.studentCount}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{d.avgCgpa}</td>
                  <td className="py-2.5 font-semibold text-indigo-600 tabular-nums">
                    {d.avgReadiness}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Batch AI Interview Readiness by Track */}
      {interviewMetrics && (
        <Card className="p-5 overflow-x-auto space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Batch AI Interview Training Readiness by Track</h2>
            <Badge variant="indigo">
              {interviewMetrics.completedSessions} Completed
            </Badge>
          </div>
          <table className="w-full min-w-[460px] text-xs text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-2 pr-4">Interview Track</th>
                <th className="py-2 pr-4">Completed Sessions</th>
                <th className="py-2">Average Readiness Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {interviewMetrics.byTrack.map((t: any) => (
                <tr key={t.track}>
                  <td className="py-2.5 pr-4 font-medium">{t.track}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{t.completed}</td>
                  <td className="py-2.5 font-semibold tabular-nums text-indigo-600">
                    {t.completed > 0 ? `${t.avgScore}%` : 'No data yet'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
