import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SUPPORTED_CODING_LANGUAGES } from '@elqyra/shared';
import { Code2, Play, Trophy, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import { apiRequest, getErrorMessage } from '../lib/api';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  PageHeader,
  Skeleton,
  inputClassName,
} from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

export function CodingArenaPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>('javascript');
  const [code, setCode] = useState<string>('');
  const [result, setResult] = useState<any>(null);
  const [aiHint, setAiHint] = useState<string>('');
  const [boardScope, setBoardScope] = useState<'COLLEGE' | 'INTER_COLLEGE'>('COLLEGE');

  const {
    data: listData,
    isLoading: listLoading,
    isError: listError,
    error: listErrObj,
    refetch: refetchProblems,
  } = useQuery({
    queryKey: ['coding-problems'],
    queryFn: () => apiRequest<{ problems: any[] }>('/coding/problems'),
  });

  useEffect(() => {
    if (!selectedId && listData?.problems?.length) {
      setSelectedId(listData.problems[0].id);
    }
  }, [listData, selectedId]);

  const { data: detailData, isError: detailError, error: detailErrObj } = useQuery({
    queryKey: ['coding-problem', selectedId],
    queryFn: () => apiRequest<{ problem: any; history: any[] }>(`/coding/problems/${selectedId}`),
    enabled: !!selectedId,
  });

  useEffect(() => {
    if (detailData?.problem?.starterCode) {
      setCode(detailData.problem.starterCode[language] || '// Write solution');
      setResult(null);
      setAiHint('');
    }
  }, [detailData?.problem?.id, language]);

  const { data: leaderData } = useQuery({
    queryKey: ['coding-leaderboard', boardScope],
    queryFn: () => apiRequest<{ leaders: any[] }>(`/coding/leaderboard?scope=${boardScope}`),
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      apiRequest<any>('/coding/submit', {
        method: 'POST',
        body: JSON.stringify({ problemId: selectedId, language, sourceCode: code }),
      }),
    onSuccess: (res) => {
      setResult(res.execution);
      queryClient.invalidateQueries({ queryKey: ['coding-problems'] });
      queryClient.invalidateQueries({ queryKey: ['coding-problem', selectedId] });
      queryClient.invalidateQueries({ queryKey: ['coding-leaderboard'] });
      if (res.execution.verdict === 'ACCEPTED') {
        pushToast({
          title: 'All test cases passed',
          description: res.xpAwarded ? `+${res.xpAwarded} XP awarded` : 'Accepted',
          type: 'success',
        });
      } else {
        pushToast({
          title: res.execution.verdict.replace(/_/g, ' '),
          description: `${res.execution.passedCount}/${res.execution.totalCount} test cases passed`,
          type: 'error',
        });
      }
    },
    onError: (err) =>
      pushToast({ title: 'Submission failed', description: getErrorMessage(err), type: 'error' }),
  });

  const explainMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ reply: string }>('/ai/assist', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'CODING_EXPLAINER',
          prompt: `Explain optimal approach for "${detailData?.problem?.title}": ${detailData?.problem?.description}`,
        }),
      }),
    onSuccess: (res) => setAiHint(res.reply),
    onError: (err) =>
      pushToast({ title: 'Could not load AI hint', description: getErrorMessage(err), type: 'error' }),
  });

  const problem = detailData?.problem;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coding Practice Arena"
        description="Isolated sandbox evaluation with visible and hidden test cases, runtime metrics, and leaderboards."
      />

      {listError && (
        <ErrorBanner
          title="Could not load coding challenges"
          message={getErrorMessage(listErrObj)}
          onRetry={() => refetchProblems()}
        />
      )}

      {detailError && (
        <ErrorBanner title="Could not load problem details" message={getErrorMessage(detailErrObj)} />
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 p-4 space-y-2 max-h-[640px] overflow-y-auto">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-1 mb-2">
            Challenges
          </h2>
          {listLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : (listData?.problems || []).length === 0 ? (
            <EmptyState
              icon={<Code2 className="h-5 w-5" />}
              title="No coding problems available"
              description="Check back soon for new DSA and SQL challenges."
            />
          ) : (
            listData?.problems.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${
                  selectedId === p.id
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm truncate">{p.title}</span>
                  <Badge
                    variant={
                      p.difficulty === 'EASY'
                        ? 'emerald'
                        : p.difficulty === 'MEDIUM'
                          ? 'amber'
                          : 'rose'
                    }
                  >
                    {p.difficulty}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-500">
                  <span>{p.topic}</span>
                  {p.isDaily && <Badge variant="indigo">Daily</Badge>}
                  {p.submissions?.[0]?.verdict === 'ACCEPTED' && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 ml-auto" />
                  )}
                </div>
              </button>
            ))
          )}
        </Card>

        <Card className="lg:col-span-8 p-5 space-y-4">
          {!problem ? (
            <Skeleton className="h-96" />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{problem.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Companies: {problem.companyTags?.join(', ')} • {problem.totalTestCases} test cases
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className={`${inputClassName} w-auto text-xs py-1.5`}
                  >
                    {SUPPORTED_CODING_LANGUAGES.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => explainMutation.mutate()}
                    disabled={explainMutation.isPending}
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> Approach Hint
                  </Button>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 text-xs space-y-1">
                <p>{problem.description}</p>
                <p className="text-slate-500">Constraints: {problem.constraints}</p>
              </div>

              {aiHint && (
                <div className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/30 p-3.5 text-xs whitespace-pre-line">
                  <strong>Approach Guide:</strong>
                  <div className="mt-1">{aiHint}</div>
                </div>
              )}

              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={12}
                spellCheck={false}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs p-4 leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  Sample tests: {problem.testCases?.length ?? 0} visible
                </span>
                <Button onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
                  <Play className="h-4 w-4" />
                  {submitMutation.isPending ? 'Evaluating...' : 'Run & Submit Code'}
                </Button>
              </div>

              {result && (
                <div
                  className={`rounded-lg border p-4 text-xs space-y-2 ${
                    result.verdict === 'ACCEPTED'
                      ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30'
                      : 'border-rose-300 bg-rose-50/70 dark:bg-rose-950/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {result.verdict === 'ACCEPTED' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" />
                      )}
                      {result.verdict.replace(/_/g, ' ')}
                    </span>
                    <span className="tabular-nums">
                      {result.passedCount}/{result.totalCount} Passed • {result.runtimeMs} ms •{' '}
                      {result.memoryKb} KB
                    </span>
                  </div>
                  {result.stderr && (
                    <pre className="text-rose-700 dark:text-rose-300 whitespace-pre-wrap">
                      {result.stderr}
                    </pre>
                  )}
                </div>
              )}
            </>
          )}
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" /> Coding & XP Leaderboard
          </h2>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={boardScope === 'COLLEGE' ? 'primary' : 'outline'}
              onClick={() => setBoardScope('COLLEGE')}
            >
              My College
            </Button>
            <Button
              size="sm"
              variant={boardScope === 'INTER_COLLEGE' ? 'primary' : 'outline'}
              onClick={() => setBoardScope('INTER_COLLEGE')}
            >
              Inter-College
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-xs text-left">
            <thead className="text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-4">Rank</th>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">College</th>
                <th className="py-2 pr-4">Branch</th>
                <th className="py-2 pr-4">Streak</th>
                <th className="py-2 text-right">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(leaderData?.leaders || []).map((l, idx) => (
                <tr key={l.id}>
                  <td className="py-2.5 pr-4 font-semibold tabular-nums">#{idx + 1}</td>
                  <td className="py-2.5 pr-4 font-medium">{l.user.fullName}</td>
                  <td className="py-2.5 pr-4 font-mono">{l.user.tenant?.code || 'ELQ'}</td>
                  <td className="py-2.5 pr-4">{l.user.department?.code || 'N/A'}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{l.codingStreak}d</td>
                  <td className="py-2.5 text-right font-semibold text-indigo-600 tabular-nums">
                    {l.xpPoints} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
