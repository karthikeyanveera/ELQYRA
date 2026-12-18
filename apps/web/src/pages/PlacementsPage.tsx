import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Briefcase, Calendar, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { apiRequest, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  PageHeader,
  PageSkeleton,
  inputClassName,
} from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

export function PlacementsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState<'ALL' | 'FULL_TIME' | 'INTERNSHIP'>('ALL');
  const [logSummary, setLogSummary] = useState('');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: jobsData,
    isLoading: jobsLoading,
    isError: jobsError,
    error: jobsErrObj,
    refetch: refetchJobs,
  } = useQuery({
    queryKey: ['jobs', filterType],
    queryFn: () => apiRequest<{ jobs: any[] }>(`/placements/jobs?jobType=${filterType}`),
  });

  const { data: appsData, isError: appsError, error: appsErrObj } = useQuery({
    queryKey: ['applications'],
    queryFn: () => apiRequest<{ applications: any[] }>('/placements/applications'),
  });

  const { data: drivesData } = useQuery({
    queryKey: ['drives'],
    queryFn: () => apiRequest<{ drives: any[] }>('/placements/drives'),
  });

  const applyMutation = useMutation({
    mutationFn: (jobId: string) =>
      apiRequest(`/placements/jobs/${jobId}/apply`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setActionError(null);
      pushToast({ title: 'Application submitted', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/placements/applications/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setActionError(null);
      pushToast({ title: 'Candidate status updated', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const addLogMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/placements/applications/${selectedAppId}/logbooks`, {
        method: 'POST',
        body: JSON.stringify({ weekNumber: 1, hoursWorked: 40, summary: logSummary.trim() }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setLogSummary('');
      setSelectedAppId(null);
      setActionError(null);
      pushToast({ title: 'Internship logbook recorded', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  if (jobsLoading) return <PageSkeleton />;

  const isStaffOrRecruiter = ['PLACEMENT_OFFICER', 'COLLEGE_ADMIN', 'COMPANY_RECRUITER'].includes(
    user?.role || ''
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company & Placement Hub"
        description="Transparent CGPA, backlog, and branch eligibility evaluation, drive schedules, and application tracking."
        actions={
          <div className="flex gap-1.5">
            {(['ALL', 'FULL_TIME', 'INTERNSHIP'] as const).map((t) => (
              <Button
                key={t}
                size="sm"
                variant={filterType === t ? 'primary' : 'outline'}
                onClick={() => setFilterType(t)}
              >
                {t.replace(/_/g, ' ')}
              </Button>
            ))}
          </div>
        }
      />

      {actionError && <ErrorBanner title="Placement action error" message={actionError} />}

      {jobsError && (
        <ErrorBanner
          title="Could not load job openings"
          message={getErrorMessage(jobsErrObj)}
          onRetry={() => refetchJobs()}
        />
      )}

      {appsError && (
        <ErrorBanner title="Could not load applications" message={getErrorMessage(appsErrObj)} />
      )}

      {(drivesData?.drives || []).length > 0 && (
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-600" /> Campus Placement Drive Calendar
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {drivesData!.drives.map((d) => (
              <div
                key={d.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs"
              >
                <Badge variant="indigo">{new Date(d.driveDate).toLocaleDateString()}</Badge>
                <p className="font-semibold text-sm mt-1.5">{d.company.name}</p>
                <p className="text-slate-500">{d.job.title}</p>
                <p className="text-slate-400 mt-1">Venue: {d.venue}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(jobsData?.jobs || []).length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-5 w-5" />}
          title="No openings match this filter"
          description="Try switching between Full Time and Internship openings."
          action={
            <Button size="sm" variant="outline" onClick={() => setFilterType('ALL')}>
              Show All Openings
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {jobsData?.jobs.map((job) => {
            const elig = job.eligibility;
            const applied = job.applications?.length > 0;
            return (
              <Card key={job.id} className="p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <Badge variant={job.jobType === 'INTERNSHIP' ? 'violet' : 'indigo'}>
                      {job.jobType.replace(/_/g, ' ')}
                    </Badge>
                    {elig && (
                      <Badge
                        variant={
                          elig.status === 'ELIGIBLE'
                            ? 'emerald'
                            : elig.status === 'ELIGIBILITY_PENDING_VERIFICATION'
                              ? 'amber'
                              : 'rose'
                        }
                      >
                        {elig.status === 'ELIGIBLE' && <CheckCircle2 className="h-3 w-3" />}
                        {elig.status === 'ELIGIBILITY_PENDING_VERIFICATION' && (
                          <Clock className="h-3 w-3" />
                        )}
                        {elig.status === 'NOT_ELIGIBLE' && <AlertCircle className="h-3 w-3" />}
                        {elig.status.replace(/_/g, ' ')}
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-semibold text-base">{job.title}</h3>
                  <p className="text-xs font-medium text-indigo-600">{job.company.name}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {job.location} •{' '}
                    {job.jobType === 'INTERNSHIP'
                      ? `Stipend INR ${job.stipendMonthly?.toLocaleString()}/mo (${job.durationMonths}m)`
                      : `CTC ${job.salaryMinLpa}–${job.salaryMaxLpa} LPA`}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                    {job.description}
                  </p>

                  <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs space-y-1">
                    <p className="font-semibold">
                      Min CGPA {job.minCgpa} • Max Backlogs {job.maxBacklogs} • Branches:{' '}
                      {job.allowedDepartments.join(', ') || 'All'}
                    </p>
                    {elig?.reasons?.map((r: string) => (
                      <p key={r} className="text-slate-500">
                        • {r}
                      </p>
                    ))}
                    {elig?.requiredImprovements?.map((imp: string) => (
                      <p key={imp} className="text-amber-600 font-medium">
                        Improvement needed: {imp}
                      </p>
                    ))}
                  </div>
                </div>

                {user?.role === 'STUDENT' && (
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xs text-slate-500">
                      Deadline: {new Date(job.deadline).toLocaleDateString()}
                    </span>
                    <Button
                      size="sm"
                      disabled={applied || elig?.status === 'NOT_ELIGIBLE' || applyMutation.isPending}
                      onClick={() => applyMutation.mutate(job.id)}
                    >
                      {applied ? 'Applied' : 'Apply Now'}
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-base">
          {isStaffOrRecruiter
            ? 'Candidate Applications & Shortlisting'
            : 'My Applications & Internship Logbooks'}
        </h2>
        {(appsData?.applications || []).length === 0 ? (
          <p className="text-xs text-slate-500">No applications submitted yet.</p>
        ) : (
          <div className="space-y-2.5">
            {appsData?.applications.map((app) => (
              <div
                key={app.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm">
                    {app.job.title} — {app.job.company.name}
                  </p>
                  <p className="text-slate-500">
                    Candidate: {app.user.fullName} ({app.user.studentProfile?.rollNumber}, CGPA{' '}
                    {app.user.studentProfile?.cgpa}) • Round: {app.currentRound}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      app.status === 'OFFERED'
                        ? 'emerald'
                        : app.status === 'REJECTED'
                          ? 'rose'
                          : 'indigo'
                    }
                  >
                    {app.status}
                  </Badge>
                  {user?.role === 'STUDENT' && app.job.jobType === 'INTERNSHIP' && (
                    <Button size="sm" variant="outline" onClick={() => setSelectedAppId(app.id)}>
                      Add Logbook
                    </Button>
                  )}
                  {isStaffOrRecruiter && (
                    <select
                      value={app.status}
                      onChange={(e) =>
                        statusMutation.mutate({ id: app.id, status: e.target.value })
                      }
                      className={`${inputClassName} w-auto py-1 text-xs`}
                    >
                      <option value="APPLIED">APPLIED</option>
                      <option value="SHORTLISTED">SHORTLISTED</option>
                      <option value="INTERVIEW_SCHEDULED">INTERVIEW SCHEDULED</option>
                      <option value="OFFERED">OFFERED</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedAppId && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
            <input
              value={logSummary}
              onChange={(e) => setLogSummary(e.target.value)}
              placeholder="Week 1 internship progress summary (min 10 chars)..."
              className={`${inputClassName} flex-1 text-xs`}
            />
            <Button
              size="sm"
              onClick={() => addLogMutation.mutate()}
              disabled={logSummary.trim().length < 10 || addLogMutation.isPending}
            >
              Save Logbook
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
