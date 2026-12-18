import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Mic, MicOff, Trash2, Play, CheckCircle2 } from 'lucide-react';
import { apiRequest, getErrorMessage } from '../lib/api';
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

export function AiInterviewPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [interviewType, setInterviewType] = useState('TECHNICAL');
  const [targetRole, setTargetRole] = useState('Full-Stack Java Developer');
  const [companyName, setCompanyName] = useState('');
  const [consentRecorded, setConsentRecorded] = useState(false);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [listeningIdx, setListeningIdx] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['interviews'],
    queryFn: () => apiRequest<{ sessions: any[] }>('/ai/interviews'),
  });

  const startMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ session: any }>('/ai/interviews/start', {
        method: 'POST',
        body: JSON.stringify({ interviewType, targetRole, companyName, consentRecorded }),
      }),
    onSuccess: (res) => {
      setActiveSession(res.session);
      setAnswers(new Array(res.session.questionsAndTurns.length).fill(''));
      setActionError(null);
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const evalMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ session: any }>(`/ai/interviews/${activeSession.id}/evaluate`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      }),
    onSuccess: (res) => {
      setActiveSession(res.session);
      setActionError(null);
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      pushToast({ title: 'Mock interview evaluated', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/ai/interviews/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviews'] });
      setActiveSession(null);
      pushToast({ title: 'Interview session deleted', type: 'info' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const startDictation = (idx: number) => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      pushToast({
        title: 'Voice dictation unavailable in this browser',
        description: 'Type your answer directly in the response box.',
        type: 'info',
      });
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    setListeningIdx(idx);
    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setAnswers((prev) => {
        const next = [...prev];
        next[idx] = `${next[idx]} ${transcript}`.trim();
        return next;
      });
      setListeningIdx(null);
    };
    rec.onerror = () => setListeningIdx(null);
    rec.onend = () => setListeningIdx(null);
    rec.start();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Mock Interview Simulator"
        description="Voice and text interview coaching scored across 5 objective dimensions. Facial traits are never analyzed, and sessions can be deleted anytime."
      />

      {actionError && <ErrorBanner title="Interview error" message={actionError} />}

      <Card className="p-5 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Interview Type">
            <select
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className={inputClassName}
            >
              <option value="TECHNICAL">Technical Interview</option>
              <option value="HR">HR Interview</option>
              <option value="BEHAVIORAL">Behavioral Interview</option>
              <option value="CODING">Coding Walkthrough</option>
              <option value="COMPANY_SPECIFIC">Company-Specific</option>
              <option value="COMMUNICATION">Communication Assessment</option>
            </select>
          </Field>
          <Field label="Target Role">
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="Target Role"
              className={inputClassName}
            />
          </Field>
          <Field label="Company (optional)">
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Zoho"
              className={inputClassName}
            />
          </Field>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={consentRecorded}
              onChange={(e) => setConsentRecorded(e.target.checked)}
            />
            Store this session transcript for coaching review (deletable anytime).
          </label>
          <Button
            onClick={() => startMutation.mutate()}
            disabled={!targetRole.trim() || startMutation.isPending}
          >
            <Play className="h-4 w-4" />
            {startMutation.isPending ? 'Starting...' : 'Start Mock Interview'}
          </Button>
        </div>
      </Card>

      {activeSession && (
        <Card className="p-5 space-y-4 border-indigo-300 dark:border-indigo-800">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base">
              {activeSession.interviewType} Interview — {activeSession.targetRole}
            </h2>
            <Badge variant={activeSession.status === 'COMPLETED' ? 'emerald' : 'indigo'}>
              {activeSession.status}
            </Badge>
          </div>

          {activeSession.status === 'IN_PROGRESS' ? (
            <div className="space-y-4">
              {activeSession.questionsAndTurns.map((t: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-sm">
                      Q{idx + 1}. {t.question}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      onClick={() => startDictation(idx)}
                    >
                      {listeningIdx === idx ? (
                        <MicOff className="h-3.5 w-3.5 text-rose-500" />
                      ) : (
                        <Mic className="h-3.5 w-3.5" />
                      )}
                      {listeningIdx === idx ? 'Listening...' : 'Voice Input'}
                    </Button>
                  </div>
                  <textarea
                    rows={3}
                    value={answers[idx] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => {
                        const next = [...prev];
                        next[idx] = e.target.value;
                        return next;
                      })
                    }
                    placeholder="Type or dictate your structured answer..."
                    className={`${inputClassName} text-xs`}
                  />
                </div>
              ))}
              <Button
                onClick={() => evalMutation.mutate()}
                disabled={answers.some((a) => !a.trim()) || evalMutation.isPending}
              >
                <CheckCircle2 className="h-4 w-4" />
                {evalMutation.isPending ? 'Evaluating...' : 'Evaluate Responses'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  ['Technical', activeSession.technicalScore],
                  ['Communication', activeSession.communicationScore],
                  ['Relevance', activeSession.relevanceScore],
                  ['Problem Solving', activeSession.problemSolvingScore],
                  ['Clarity', activeSession.clarityScore],
                ].map(([label, score]) => (
                  <div
                    key={String(label)}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-center"
                  >
                    <p className="text-[11px] text-slate-500">{label}</p>
                    <p className="text-xl font-bold text-indigo-600 tabular-nums">{score}%</p>
                  </div>
                ))}
              </div>
              <p className="text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                {activeSession.overallFeedback}
              </p>
              {activeSession.questionsAndTurns.map((t: any, i: number) => (
                <div
                  key={i}
                  className="text-xs border-t border-slate-200 dark:border-slate-800 pt-2.5"
                >
                  <p className="font-semibold">
                    Q{i + 1}: {t.question}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">Feedback: {t.feedback}</p>
                  <p className="text-indigo-600 mt-0.5">{t.followUp}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Card className="p-5 space-y-3">
        <h2 className="font-semibold text-base">Interview History & Retention Controls</h2>
        {isError && (
          <ErrorBanner
            title="Could not load interview history"
            message={getErrorMessage(error)}
            onRetry={() => refetch()}
          />
        )}
        {isLoading ? (
          <Skeleton className="h-24" />
        ) : (data?.sessions || []).length === 0 ? (
          <EmptyState
            icon={<Mic className="h-5 w-5" />}
            title="No mock interviews yet"
            description="Start an interview session above to receive structured feedback."
          />
        ) : (
          <div className="space-y-2.5">
            {data?.sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold">
                    {s.interviewType} • {s.targetRole}
                  </p>
                  <p className="text-slate-500 tabular-nums">
                    {new Date(s.createdAt).toLocaleString()} • Tech {s.technicalScore}% • Comm{' '}
                    {s.communicationScore}%
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setActiveSession(s)}>
                    Review
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => deleteMutation.mutate(s.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
