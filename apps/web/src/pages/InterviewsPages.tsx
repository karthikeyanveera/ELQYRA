import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  INTERVIEW_DIFFICULTIES,
  INTERVIEW_TRACKS,
  InterviewDifficulty,
  InterviewTrack,
  InterviewTurnDto,
  createInterviewSessionSchema,
  submitInterviewAnswerSchema,
} from '@elqyra/shared';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  FileText,
  Mic,
  Play,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  fetchInterviewSessionDetail,
  fetchInterviewSessions,
  startInterviewSession,
  submitInterviewAnswer,
} from '../lib/interviewsApi';
import { getErrorMessage } from '../lib/api';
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

const TRACK_DESCRIPTIONS: Record<InterviewTrack, string> = {
  'DSA & Problem Solving': 'Arrays, sliding window, trees/graphs, dynamic programming, and complexity analysis.',
  'Full-Stack Web': 'React state, REST/JWT auth, SQL query tuning, validation, and security.',
  'Core CS / OS & DBMS': 'Processes vs threads, deadlocks, ACID/MVCC, B-Tree indexing, and TCP/UDP.',
  'System Design': 'Rate limiting, caching, async queues, horizontal sharding, and fault tolerance.',
  'HR & Behavioral': 'STAR storytelling, ownership, conflict resolution, and 90-day onboarding impact.',
};

export function InterviewsHubPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const [selectedTrack, setSelectedTrack] = useState<InterviewTrack>('DSA & Problem Solving');
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>('Intermediate');
  const [targetRole, setTargetRole] = useState('Software Development Engineer');
  const [focusSkillsInput, setFocusSkillsInput] = useState('Arrays, HashMaps, REST APIs');
  const [formError, setFormError] = useState<string | null>(null);

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['interview-training-sessions'],
    queryFn: fetchInterviewSessions,
  });

  const startMutation = useMutation({
    mutationFn: startInterviewSession,
    onSuccess: (created) => {
      setFormError(null);
      pushToast({ title: 'Mock interview session started', type: 'success' });
      navigate(`/interviews/session/${created.data.session.id}`);
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const focusSkills = focusSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = createInterviewSessionSchema.safeParse({
      track: selectedTrack,
      difficulty,
      targetRole: targetRole.trim(),
      focusSkills,
    });
    if (!parsed.success) {
      setFormError(parsed.error.errors[0]?.message || 'Check interview setup fields.');
      return;
    }
    setFormError(null);
    startMutation.mutate(parsed.data);
  };

  if (isLoading) return <PageSkeleton />;
  if (isError) {
    return (
      <ErrorBanner
        title="Could not load AI Interview Training"
        message={getErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  const payload = res!.data;
  const { sessions, analytics, departmentSummary } = payload;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Interview Training"
        description="Structured 5-question adaptive mock interviews with rubric scoring (0–10), improvement hints, and readiness tracking."
      />

      {formError && <ErrorBanner title="Session setup error" message={formError} />}

      {/* Readiness Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Average Readiness</span>
            <Target className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold tabular-nums mt-2">
            {analytics.avgReadinessScore}%
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Across {analytics.completedSessions} completed sessions
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Sessions</span>
            <Mic className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold tabular-nums mt-2">{analytics.totalSessions}</div>
          <p className="text-xs text-slate-500 mt-1">5 adaptive questions per session</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Active Tracks</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold tabular-nums mt-2">
            {analytics.byTrack.filter((t) => t.attempts > 0).length} / {INTERVIEW_TRACKS.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">Technical + Behavioral coverage</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{departmentSummary ? 'Batch Avg Readiness' : 'Focus Areas'}</span>
            <CheckCircle2 className="h-4 w-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold tabular-nums mt-2">
            {departmentSummary ? `${departmentSummary.avgReadinessScore}%` : analytics.weakTopics.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {departmentSummary
              ? `${departmentSummary.completedSessions} college sessions completed`
              : 'Flagged for targeted practice'}
          </p>
        </Card>
      </div>

      {/* Configure & Start Session */}
      <Card className="p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold">Start a New Mock Interview</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select an interview track, difficulty tier, and target role to launch Question 1.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {INTERVIEW_TRACKS.map((track) => {
            const active = selectedTrack === track;
            return (
              <button
                key={track}
                type="button"
                onClick={() => setSelectedTrack(track)}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{track}</p>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  {TRACK_DESCRIPTIONS[track]}
                </p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleStart} className="grid sm:grid-cols-3 gap-4 items-end">
          <Field label="Difficulty Level">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as InterviewDifficulty)}
              className={inputClassName}
            >
              {INTERVIEW_DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Target Role">
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Backend Java Engineer"
              className={inputClassName}
            />
          </Field>

          <Field label="Focus Skills (comma-separated)">
            <input
              value={focusSkillsInput}
              onChange={(e) => setFocusSkillsInput(e.target.value)}
              placeholder="e.g. Trees, SQL Indexing, JWT"
              className={inputClassName}
            />
          </Field>

          <div className="sm:col-span-3 flex justify-end">
            <Button type="submit" disabled={startMutation.isPending}>
              <Play className="h-4 w-4" />
              {startMutation.isPending ? 'Preparing Interview...' : `Start ${selectedTrack} Interview`}
            </Button>
          </div>
        </form>
      </Card>

      {/* Weak Area Breakdown */}
      {analytics.weakTopics.length > 0 && (
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-semibold">Recent Improvement Priorities</h2>
          <div className="space-y-2">
            {analytics.weakTopics.map((topic) => (
              <div
                key={topic}
                className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
              >
                {topic}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Session History Table */}
      <Card className="p-5 space-y-4">
        <h2 className="text-sm font-semibold">Recent Interview Sessions</h2>
        {sessions.length === 0 ? (
          <EmptyState
            icon={<Mic className="h-5 w-5" />}
            title="No mock interview sessions yet"
            description="Choose a track above and complete your first 5-question interview to get your readiness scorecard."
            action={
              <Button size="sm" onClick={() => startMutation.mutate({
                track: selectedTrack,
                difficulty,
                targetRole: targetRole.trim() || 'Software Engineer',
                focusSkills: [],
              })}>
                Start First Session
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Track</th>
                  <th className="py-2 pr-4">Target Role</th>
                  <th className="py-2 pr-4">Difficulty</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                      {s.track}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{s.targetRole}</td>
                    <td className="py-3 pr-4">{s.difficulty}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={s.status === 'COMPLETED' ? 'emerald' : 'amber'}>
                        {s.status === 'COMPLETED' ? 'Completed' : 'In Progress'}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 font-semibold tabular-nums">
                      {s.overallScore !== null ? `${s.overallScore}%` : '—'}
                    </td>
                    <td className="py-3 pr-4 text-slate-500 tabular-nums">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      {s.status === 'COMPLETED' ? (
                        <Link to={`/interviews/session/${s.id}/report`}>
                          <Button size="sm" variant="outline">
                            View Report
                          </Button>
                        </Link>
                      ) : (
                        <Link to={`/interviews/session/${s.id}`}>
                          <Button size="sm">Resume</Button>
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export function InterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const [answer, setAnswer] = useState('');
  const [codeMode, setCodeMode] = useState(false);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [evaluatedResult, setEvaluatedResult] = useState<{
    evaluatedTurn: InterviewTurnDto;
    nextTurn: InterviewTurnDto | null;
    isCompleted: boolean;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['interview-session', id],
    queryFn: () => fetchInterviewSessionDetail(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (!timerEnabled || evaluatedResult || secondsLeft <= 0) return;
    const interval = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(interval);
  }, [timerEnabled, evaluatedResult, secondsLeft]);

  const submitMutation = useMutation({
    mutationFn: (payload: { turnId?: string; answer: string }) =>
      submitInterviewAnswer(id!, payload),
    onSuccess: (response) => {
      setEvaluatedResult({
        evaluatedTurn: response.data.evaluatedTurn,
        nextTurn: response.data.nextTurn,
        isCompleted: response.data.isCompleted,
      });
      setFormError(null);
      queryClient.invalidateQueries({ queryKey: ['interview-training-sessions'] });
      if (response.data.isCompleted) {
        pushToast({ title: 'Interview completed — scorecard ready', type: 'success' });
      }
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError) {
    return (
      <ErrorBanner
        title="Could not load interview session"
        message={getErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  const session = res!.data.session;
  const totalQuestions = res!.meta.totalQuestions || 5;

  if (session.status === 'COMPLETED' && !evaluatedResult) {
    navigate(`/interviews/session/${session.id}/report`, { replace: true });
    return null;
  }

  const activeTurn =
    session.turns.find((t) => !t.candidateAnswer) ?? session.turns[session.turns.length - 1];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = submitInterviewAnswerSchema.safeParse({
      turnId: activeTurn?.id,
      answer: answer.trim(),
    });
    if (!parsed.success) {
      setFormError(parsed.error.errors[0]?.message || 'Enter a detailed answer (min 10 chars).');
      return;
    }
    setFormError(null);
    submitMutation.mutate(parsed.data);
  };

  const handleProceed = async () => {
    if (evaluatedResult?.isCompleted) {
      navigate(`/interviews/session/${session.id}/report`);
      return;
    }
    setEvaluatedResult(null);
    setAnswer('');
    setSecondsLeft(180);
    await refetch();
  };

  const currentNumber = evaluatedResult
    ? evaluatedResult.evaluatedTurn.questionIndex
    : activeTurn?.questionIndex || 1;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title={`${session.track} — Mock Interview`}
        description={`${session.difficulty} • Target Role: ${session.targetRole}`}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTimerEnabled((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
            >
              <Clock className="h-3.5 w-3.5" />
              {timerEnabled
                ? `Pace: ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`
                : 'Enable 3m Timer'}
            </button>
            <Link to="/interviews">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" /> Exit Room
              </Button>
            </Link>
          </div>
        }
      />

      {/* Question Progress Bar */}
      <Card className="p-4 flex items-center justify-between gap-4">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
          Question {currentNumber} of {totalQuestions}
        </span>
        <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${(currentNumber / totalQuestions) * 100}%` }}
          />
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          {Math.round((currentNumber / totalQuestions) * 100)}%
        </span>
      </Card>

      {formError && <ErrorBanner title="Submission error" message={formError} />}

      {/* Question Card */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="indigo">Prompt {currentNumber}</Badge>
          <span className="text-xs text-slate-500">Aim for structure, edge cases, and concrete examples</span>
        </div>
        <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
          {evaluatedResult ? evaluatedResult.evaluatedTurn.questionText : activeTurn?.questionText}
        </p>

        {!evaluatedResult ? (
          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Your Response
              </span>
              <button
                type="button"
                onClick={() => setCodeMode((p) => !p)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline"
              >
                {codeMode ? (
                  <>
                    <FileText className="h-3.5 w-3.5" /> Switch to Prose Mode
                  </>
                ) : (
                  <>
                    <Code2 className="h-3.5 w-3.5" /> Switch to Code Mode
                  </>
                )}
              </button>
            </div>

            <textarea
              rows={9}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={
                codeMode
                  ? '// Write pseudo-code or implementation + time/space complexity...'
                  : 'Structure your explanation clearly: core approach, trade-offs, edge cases, and concrete example...'
              }
              className={`${inputClassName} ${codeMode ? 'font-mono text-xs bg-slate-950 text-slate-100 border-slate-700' : ''}`}
            />

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-500 tabular-nums">
                {answer.trim() ? answer.trim().split(/\s+/).length : 0} words
              </span>
              <Button type="submit" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? 'Evaluating Answer...' : 'Submit & Evaluate Answer'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Turn Evaluation Feedback
              </h3>
              <Badge
                variant={
                  (evaluatedResult.evaluatedTurn.score ?? 0) >= 7.5
                    ? 'emerald'
                    : (evaluatedResult.evaluatedTurn.score ?? 0) >= 5
                      ? 'amber'
                      : 'rose'
                }
                className="text-xs px-2.5 py-1 tabular-nums"
              >
                Score: {evaluatedResult.evaluatedTurn.score ?? 0} / 10
              </Badge>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 space-y-1.5">
                <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                  What went well
                </p>
                {evaluatedResult.evaluatedTurn.strengths.map((s) => (
                  <p key={s}>• {s}</p>
                ))}
              </div>
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-1.5">
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  How to improve
                </p>
                {evaluatedResult.evaluatedTurn.improvements.map((imp) => (
                  <p key={imp}>• {imp}</p>
                ))}
              </div>
            </div>

            {evaluatedResult.evaluatedTurn.idealAnswerHint && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs">
                <strong className="text-slate-900 dark:text-white">Ideal Answer Hint: </strong>
                <span className="text-slate-600 dark:text-slate-400">
                  {evaluatedResult.evaluatedTurn.idealAnswerHint}
                </span>
              </div>
            )}

            <div className="flex justify-end">
              <Button onClick={handleProceed}>
                {evaluatedResult.isCompleted ? 'View Final Scorecard' : `Next Question (${currentNumber + 1} of ${totalQuestions})`}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

export function InterviewReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const [retakeError, setRetakeError] = useState<string | null>(null);

  const { data: res, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['interview-report', id],
    queryFn: () => fetchInterviewSessionDetail(id!),
    enabled: !!id,
  });

  const retakeMutation = useMutation({
    mutationFn: startInterviewSession,
    onSuccess: (created) => {
      pushToast({ title: 'Targeted retake session launched', type: 'success' });
      navigate(`/interviews/session/${created.data.session.id}`);
    },
    onError: (err) => setRetakeError(getErrorMessage(err)),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError) {
    return (
      <ErrorBanner
        title="Could not load interview scorecard"
        message={getErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  const { session, weakTopics, actionPlan } = res!.data;

  const handleRetakeWeakTopics = () => {
    setRetakeError(null);
    retakeMutation.mutate({
      track: (INTERVIEW_TRACKS.includes(session.track as InterviewTrack)
        ? session.track
        : 'DSA & Problem Solving') as InterviewTrack,
      difficulty: (INTERVIEW_DIFFICULTIES.includes(session.difficulty as InterviewDifficulty)
        ? session.difficulty
        : 'Intermediate') as InterviewDifficulty,
      targetRole: session.targetRole,
      focusSkills: weakTopics.flatMap((w) => w.improvements).slice(0, 3),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Interview Readiness Scorecard"
        description={`${session.track} • ${session.difficulty} • Target Role: ${session.targetRole}`}
        actions={
          <>
            <Link to="/interviews">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" /> Training Hub
              </Button>
            </Link>
            <Button size="sm" onClick={handleRetakeWeakTopics} disabled={retakeMutation.isPending}>
              <RotateCcw className="h-3.5 w-3.5" />
              {retakeMutation.isPending ? 'Starting...' : 'Retake Weak Topics'}
            </Button>
          </>
        }
      />

      {retakeError && <ErrorBanner title="Could not launch retake" message={retakeError} />}

      {/* Overall Score & Summary */}
      <div className="grid sm:grid-cols-12 gap-4">
        <Card className="sm:col-span-4 p-5 flex flex-col justify-center">
          <span className="text-xs text-slate-500">Overall Readiness Score</span>
          <div className="text-4xl font-bold text-indigo-600 tabular-nums mt-2">
            {session.overallScore ?? 0}%
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Completed {session.turns.length} questions
          </p>
        </Card>

        <Card className="sm:col-span-8 p-5 space-y-3">
          <h2 className="text-sm font-semibold">Performance Summary & Action Plan</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {session.summaryFeedback || 'Interview completed. Review your question-by-question rubric feedback below.'}
          </p>
          <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
            {actionPlan.map((step) => (
              <p key={step} className="text-slate-700 dark:text-slate-300">
                • {step}
              </p>
            ))}
          </div>
        </Card>
      </div>

      {/* Question-by-Question Review */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold">Question-by-Question Rubric Review</h2>
        {session.turns.map((t) => (
          <Card key={t.id} className="p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-indigo-600">
                Question {t.questionIndex}
              </span>
              <Badge
                variant={
                  (t.score ?? 0) >= 7.5 ? 'emerald' : (t.score ?? 0) >= 5 ? 'amber' : 'rose'
                }
                className="tabular-nums"
              >
                {t.score ?? 0} / 10
              </Badge>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.questionText}
            </p>
            {t.candidateAnswer && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs whitespace-pre-wrap">
                <strong className="block text-slate-500 mb-1">Your Answer:</strong>
                {t.candidateAnswer}
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 p-3 space-y-1">
                <strong className="text-emerald-700 dark:text-emerald-300">What went well</strong>
                {t.strengths.map((s) => (
                  <p key={s}>• {s}</p>
                ))}
              </div>
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 p-3 space-y-1">
                <strong className="text-amber-700 dark:text-amber-300">How to improve</strong>
                {t.improvements.map((imp) => (
                  <p key={imp}>• {imp}</p>
                ))}
              </div>
            </div>
            {t.idealAnswerHint && (
              <p className="text-xs text-slate-500">
                <strong>Model Hint:</strong> {t.idealAnswerHint}
              </p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
