import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Compass, Target, CheckCircle2, Send } from 'lucide-react';
import { apiRequest, getErrorMessage } from '../lib/api';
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

export function CareerEnginePage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [targetRole, setTargetRole] = useState('Java Developer');
  const [mentorMode, setMentorMode] = useState<'CAREER_MENTOR' | 'STUDY_PLANNER' | 'PROJECT_ASSISTANT'>('CAREER_MENTOR');
  const [mentorInput, setMentorInput] = useState('');
  const [mentorReply, setMentorReply] = useState('');
  const [goalTitle, setGoalTitle] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['career-overview'],
    queryFn: () => apiRequest<any>('/careers/overview'),
  });

  const generateMutation = useMutation({
    mutationFn: () =>
      apiRequest('/careers/roadmaps/generate', {
        method: 'POST',
        body: JSON.stringify({ targetRole }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['career-overview'] });
      setActionError(null);
      pushToast({ title: 'Career roadmap generated', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const askMentorMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ reply: string; provider: string }>('/ai/assist', {
        method: 'POST',
        body: JSON.stringify({ mode: mentorMode, prompt: mentorInput }),
      }),
    onSuccess: (res) => {
      setMentorReply(res.reply);
      setActionError(null);
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const addGoalMutation = useMutation({
    mutationFn: () =>
      apiRequest('/careers/goals', {
        method: 'POST',
        body: JSON.stringify({ title: goalTitle.trim(), targetRole }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['career-overview'] });
      setGoalTitle('');
      setActionError(null);
      pushToast({ title: 'Career goal added', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError) {
    return (
      <ErrorBanner
        title="Unable to load career engine"
        message={getErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  const latestRoadmap = data?.roadmaps?.[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Career Growth Engine"
        description="Explainable career roadmaps, skill-gap diagnostics, readiness signals, and weekly execution plans."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className={`${inputClassName} w-auto py-1.5 text-xs`}
            >
              <option value="Java Developer">Java Developer</option>
              <option value="Full-Stack Developer">Full-Stack Developer</option>
              <option value="AI / Data Engineer">AI / Data Engineer</option>
            </select>
            <Button
              size="sm"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              <Compass className="h-3.5 w-3.5" />
              {generateMutation.isPending ? 'Generating...' : 'Generate Roadmap'}
            </Button>
          </div>
        }
      />

      {actionError && <ErrorBanner title="Action error" message={actionError} />}

      <div className="grid md:grid-cols-3 gap-4">
        {(data?.roleRecommendations || []).map((rec: any) => (
          <Card key={rec.role} className="p-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-sm">{rec.role}</span>
              <Badge variant="indigo">{rec.fitScore}% Fit</Badge>
            </div>
            <p className="text-xs text-slate-500">{rec.reason}</p>
          </Card>
        ))}
      </div>

      {!latestRoadmap ? (
        <EmptyState
          icon={<Compass className="h-5 w-5" />}
          title="No career roadmap generated yet"
          description="Select a target role above to generate a personalized learning roadmap and skill-gap breakdown."
          action={
            <Button size="sm" onClick={() => generateMutation.mutate()}>
              Generate {targetRole} Roadmap
            </Button>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-base">Roadmap: {latestRoadmap.targetRole}</h2>
              <Badge variant="default">Provider: {latestRoadmap.aiProvider}</Badge>
            </div>
            <div className="rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/30 p-3 text-xs">
              <strong>Why recommended:</strong> {latestRoadmap.reasoning}
            </div>

            <div className="space-y-2.5">
              {(latestRoadmap.milestones as any[]).map((m, idx) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">
                      Step {idx + 1}: {m.title}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      Resources: {m.resources?.join(', ')} • ~{m.estimatedWeeks} weeks
                    </p>
                  </div>
                  <Badge
                    variant={
                      m.status === 'COMPLETED'
                        ? 'emerald'
                        : m.status === 'IN_PROGRESS'
                          ? 'indigo'
                          : 'default'
                    }
                  >
                    {m.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5 p-5 space-y-4">
            <h2 className="font-semibold text-base">Skill Gap Analyzer & Weekly Plan</h2>
            <div className="space-y-2.5">
              {(latestRoadmap.skillGaps as any[]).map((g) => (
                <div key={g.skill} className="text-xs">
                  <div className="flex justify-between font-medium">
                    <span>{g.skill}</span>
                    <span className="tabular-nums">
                      {g.current}% / {g.required}% ({g.priority})
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-1 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${g.current}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                4-Week Plan
              </h3>
              {(latestRoadmap.weeklyPlan as any[]).map((w) => (
                <div
                  key={w.week}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 text-xs"
                >
                  <strong>Week {w.week}:</strong> {w.focus} — {w.tasks.join(' • ')}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-base">ELQYRA Career Assistant</h2>
            <select
              value={mentorMode}
              onChange={(e) => setMentorMode(e.target.value as any)}
              className={`${inputClassName} w-auto py-1.5 text-xs`}
            >
              <option value="CAREER_MENTOR">Career Mentor</option>
              <option value="STUDY_PLANNER">Study Planner</option>
              <option value="PROJECT_ASSISTANT">Project Assistant</option>
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={mentorInput}
              onChange={(e) => setMentorInput(e.target.value)}
              placeholder="Ask e.g. 'How should I prepare for Java backend interviews in 4 weeks?'"
              className={`${inputClassName} flex-1`}
            />
            <Button
              onClick={() => askMentorMutation.mutate()}
              disabled={mentorInput.trim().length < 3 || askMentorMutation.isPending}
            >
              <Send className="h-4 w-4" /> Ask
            </Button>
          </div>
          {mentorReply && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs whitespace-pre-line">
              {mentorReply}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-3">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <Target className="h-4 w-4 text-emerald-600" /> Career Goal Tracker
          </h2>
          <div className="flex gap-2">
            <input
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="e.g. Build Spring Boot REST Project"
              className={`${inputClassName} flex-1 text-xs`}
            />
            <Button
              size="sm"
              onClick={() => addGoalMutation.mutate()}
              disabled={goalTitle.trim().length < 3 || addGoalMutation.isPending}
            >
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {(data?.goals || []).map((g: any) => (
              <div
                key={g.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 text-xs"
              >
                <span className="font-medium">{g.title}</span>
                <Badge variant={g.status === 'COMPLETED' ? 'emerald' : 'indigo'}>
                  <CheckCircle2 className="h-3 w-3" /> {g.progressPct}%
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
