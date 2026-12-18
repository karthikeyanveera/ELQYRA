import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClipboardCheck, Clock, ShieldAlert, CheckCircle2, Plus } from 'lucide-react';
import { apiRequest, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Field,
  PageHeader,
  Skeleton,
  inputClassName,
} from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

export function AssessmentsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [activeExam, setActiveExam] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [proctorWarnings, setProctorWarnings] = useState(0);
  const [evalResult, setEvalResult] = useState<any>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('TECHNICAL_MCQ');
  const [qPrompt, setQPrompt] = useState('');
  const [qOpts, setQOpts] = useState('Option A, Option B, Option C, Option D');
  const [qCorrect, setQCorrect] = useState('Option A');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['assessments'],
    queryFn: () => apiRequest<{ assessments: any[] }>('/assessments'),
  });

  useEffect(() => {
    if (!activeExam || secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [activeExam, secondsLeft]);

  useEffect(() => {
    if (!activeExam?.proctoringEnabled) return;
    const onBlur = () => setProctorWarnings((w) => w + 1);
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [activeExam]);

  const startExam = async (id: string) => {
    setActionError(null);
    try {
      const res = await apiRequest<{ assessment: any }>(`/assessments/${id}`);
      setActiveExam(res.assessment);
      setAnswers({});
      setProctorWarnings(0);
      setEvalResult(null);
      setSecondsLeft((res.assessment.durationMinutes || 20) * 60);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  const submitMutation = useMutation({
    mutationFn: () =>
      apiRequest<any>(`/assessments/${activeExam.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answers,
          proctorWarnings,
          timeSpentSec: activeExam.durationMinutes * 60 - secondsLeft,
        }),
      }),
    onSuccess: (res) => {
      setEvalResult(res);
      setActiveExam(null);
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      pushToast({
        title: `Assessment submitted: ${res.submission.percentage}%`,
        type: 'success',
      });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/assessments', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          durationMinutes: 20,
          negativeMarking: 0.25,
          randomizeQuestions: true,
          proctoringEnabled: true,
          questions: [
            {
              prompt: qPrompt.trim(),
              topic: 'General',
              options: qOpts.split(',').map((s) => s.trim()).filter(Boolean),
              correctAnswer: qCorrect.trim(),
              marks: 2,
            },
          ],
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      setShowBuilder(false);
      setNewTitle('');
      setQPrompt('');
      setActionError(null);
      pushToast({ title: 'Assessment published', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const canCreate = ['FACULTY', 'HOD', 'PLACEMENT_OFFICER', 'COLLEGE_ADMIN'].includes(
    user?.role || ''
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Aptitude & Assessment Engine"
        description="Timed examinations, negative marking configuration, proctoring warnings, and weak-area diagnostics."
        actions={
          canCreate && (
            <Button size="sm" onClick={() => setShowBuilder((p) => !p)}>
              <Plus className="h-4 w-4" /> {showBuilder ? 'Close Builder' : 'Create Assessment'}
            </Button>
          )
        }
      />

      {actionError && <ErrorBanner title="Action failed" message={actionError} />}

      {showBuilder && (
        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-semibold">Faculty Assessment Builder</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Assessment Title">
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Data Structures Quiz 2"
                className={inputClassName}
              />
            </Field>
            <Field label="Category">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className={inputClassName}
              >
                <option value="QUANTITATIVE_APTITUDE">Quantitative Aptitude</option>
                <option value="LOGICAL_REASONING">Logical Reasoning</option>
                <option value="VERBAL_ABILITY">Verbal Ability</option>
                <option value="TECHNICAL_MCQ">Technical MCQ</option>
                <option value="CUSTOM_FACULTY">Custom Faculty Test</option>
              </select>
            </Field>
          </div>
          <Field label="Question Prompt">
            <input
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              placeholder="Enter question prompt (min 5 characters)"
              className={inputClassName}
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Options (comma-separated)">
              <input
                value={qOpts}
                onChange={(e) => setQOpts(e.target.value)}
                className={inputClassName}
              />
            </Field>
            <Field label="Correct Option">
              <input
                value={qCorrect}
                onChange={(e) => setQCorrect(e.target.value)}
                className={inputClassName}
              />
            </Field>
          </div>
          <Button
            size="sm"
            onClick={() => createMutation.mutate()}
            disabled={!newTitle.trim() || !qPrompt.trim() || createMutation.isPending}
          >
            {createMutation.isPending ? 'Publishing...' : 'Publish Assessment'}
          </Button>
        </Card>
      )}

      {activeExam && (
        <Card className="p-6 border-indigo-400 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold">{activeExam.title}</h2>
              <p className="text-xs text-slate-500">
                Negative marking: -{activeExam.negativeMarking} • Proctoring:{' '}
                {activeExam.proctoringEnabled
                  ? `Active (${proctorWarnings} tab warnings)`
                  : 'Off'}
              </p>
            </div>
            <Badge variant="amber" className="text-xs px-3 py-1 tabular-nums">
              <Clock className="h-3.5 w-3.5" />
              {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
            </Badge>
          </div>

          <div className="space-y-4">
            {activeExam.questions.map((q: any, idx: number) => (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Topic: {q.topic}</span>
                  <span>{q.marks} Marks</span>
                </div>
                <p className="font-semibold text-sm">
                  Q{idx + 1}. {q.prompt}
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {(q.options as string[]).map((opt) => (
                    <label
                      key={opt}
                      className={`flex items-center gap-2 rounded-lg border p-2.5 text-xs cursor-pointer transition-colors ${
                        answers[q.id] === opt
                          ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 font-semibold'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === opt}
                        onChange={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setActiveExam(null)}>
              Cancel
            </Button>
            <Button onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
              {submitMutation.isPending ? 'Submitting...' : 'Submit Examination'}
            </Button>
          </div>
        </Card>
      )}

      {evalResult && (
        <Card className="p-5 border-emerald-300 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-base flex items-center gap-2 tabular-nums">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Score: {evalResult.submission.score} / {evalResult.submission.maxScore} (
              {evalResult.submission.percentage}%)
            </h2>
            {evalResult.weakAreas?.length > 0 && (
              <Badge variant="amber">
                <ShieldAlert className="h-3 w-3" /> Weak Areas: {evalResult.weakAreas.join(', ')}
              </Badge>
            )}
          </div>
          <div className="space-y-2">
            {evalResult.detailedReview.map((r: any, i: number) => (
              <div
                key={r.questionId}
                className="text-xs rounded-lg border border-slate-200 dark:border-slate-800 p-3"
              >
                <p className="font-semibold">
                  {i + 1}. {r.prompt}
                </p>
                <p className={r.isCorrect ? 'text-emerald-600 mt-1' : 'text-rose-600 mt-1'}>
                  Your answer: {r.selected || 'Skipped'} • Correct: {r.correctAnswer}
                </p>
                {r.explanation && <p className="text-slate-500 mt-0.5">{r.explanation}</p>}
              </div>
            ))}
          </div>
        </Card>
      )}

      {isError && (
        <ErrorBanner
          title="Could not load assessments"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : (data?.assessments || []).length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-5 w-5" />}
          title="No assessments published"
          description="Published aptitude and technical tests for your college will appear here."
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.assessments.map((a) => (
            <Card key={a.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="indigo">{a.category.replace(/_/g, ' ')}</Badge>
                  {a.proctoringEnabled && <Badge variant="default">Proctored</Badge>}
                </div>
                <h3 className="font-semibold text-base">{a.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {a._count.questions} questions • {a.durationMinutes} mins • -{a.negativeMarking}{' '}
                  negative
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                {a.submissions?.[0] ? (
                  <Badge variant="emerald">Last: {a.submissions[0].percentage}%</Badge>
                ) : (
                  <span className="text-xs text-slate-500">Not attempted</span>
                )}
                <Button size="sm" onClick={() => startExam(a.id)}>
                  Start Test
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
