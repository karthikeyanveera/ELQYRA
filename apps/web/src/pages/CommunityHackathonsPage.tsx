import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Trophy, Award, MessageSquare, CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  certificateCreateSchema,
  forumPostCreateSchema,
  hackathonRegisterSchema,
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

export function CommunityPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postCategory, setPostCategory] = useState<'DOUBT' | 'REFERRAL' | 'PROJECT_COLLAB' | 'SUCCESS_STORY'>('DOUBT');
  const [mentorMsg, setMentorMsg] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const {
    data: forumData,
    isLoading: forumLoading,
    isError: forumError,
    error: forumErrObj,
    refetch: refetchForum,
  } = useQuery({
    queryKey: ['forum'],
    queryFn: () => apiRequest<{ posts: any[] }>('/engagement/forum'),
  });

  const { data: alumniData, isError: alumniError, error: alumniErrObj } = useQuery({
    queryKey: ['alumni'],
    queryFn: () => apiRequest<{ alumni: any[]; mentorships: any[] }>('/engagement/alumni'),
  });

  const createPostMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest('/engagement/forum', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forum'] });
      setPostTitle('');
      setPostBody('');
      setFormError(null);
      pushToast({ title: 'Published to community forum', type: 'success' });
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  const requestMentorMutation = useMutation({
    mutationFn: (mentorId: string) =>
      apiRequest('/engagement/mentorships', {
        method: 'POST',
        body: JSON.stringify({
          mentorId,
          topic: 'Career & Interview Guidance',
          message: mentorMsg.trim() || 'Would appreciate guidance on product engineering interviews.',
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alumni'] });
      setMentorMsg('');
      setFormError(null);
      pushToast({ title: 'Mentorship request sent', type: 'success' });
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = forumPostCreateSchema.safeParse({
      category: postCategory,
      title: postTitle.trim(),
      body: postBody.trim(),
    });
    if (!parsed.success) {
      setFormError(parsed.error.errors[0]?.message || 'Check post title and body.');
      return;
    }
    setFormError(null);
    createPostMutation.mutate(parsed.data);
  };

  if (forumLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alumni & Student Community"
        description="Verified alumni mentorship requests, referral board, doubt solving, and project collaboration."
      />

      {formError && <ErrorBanner title="Submission error" message={formError} />}
      {forumError && (
        <ErrorBanner
          title="Could not load forum"
          message={getErrorMessage(forumErrObj)}
          onRetry={() => refetchForum()}
        />
      )}
      {alumniError && (
        <ErrorBanner title="Could not load alumni directory" message={getErrorMessage(alumniErrObj)} />
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 p-5 space-y-4">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-indigo-600" /> Discussion & Referral Forum
          </h2>
          <form
            onSubmit={handleCreatePost}
            className="space-y-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5"
          >
            <div className="grid sm:grid-cols-3 gap-2">
              <input
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Topic title..."
                className={`${inputClassName} sm:col-span-2 text-xs`}
              />
              <select
                value={postCategory}
                onChange={(e) => setPostCategory(e.target.value as any)}
                className={`${inputClassName} text-xs`}
              >
                <option value="DOUBT">Doubt Solving</option>
                <option value="REFERRAL">Referral Board</option>
                <option value="PROJECT_COLLAB">Project Collab</option>
                <option value="SUCCESS_STORY">Success Story</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={postBody}
              onChange={(e) => setPostBody(e.target.value)}
              placeholder="Share a question, referral opportunity, or team call..."
              className={`${inputClassName} text-xs`}
            />
            <Button type="submit" size="sm" disabled={createPostMutation.isPending}>
              {createPostMutation.isPending ? 'Posting...' : 'Post to Community'}
            </Button>
          </form>

          {(forumData?.posts || []).length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="h-5 w-5" />}
              title="No community posts yet"
              description="Start a discussion thread or ask a technical question above."
            />
          ) : (
            <div className="space-y-3">
              {forumData?.posts.map((p) => (
                <div
                  key={p.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <Badge variant="indigo">{p.category}</Badge>
                    <span className="text-slate-500">
                      {p.author.fullName} ({p.author.role})
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm">{p.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">{p.body}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5 space-y-4">
          <h2 className="text-sm font-semibold">Verified Alumni Mentors</h2>
          <Field label="Optional message for mentor">
            <input
              value={mentorMsg}
              onChange={(e) => setMentorMsg(e.target.value)}
              placeholder="Share what guidance you are looking for..."
              className={`${inputClassName} text-xs`}
            />
          </Field>
          {(alumniData?.alumni || []).length === 0 ? (
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No alumni mentors listed"
              description="Verified alumni from your college will appear here."
            />
          ) : (
            <div className="space-y-3">
              {alumniData?.alumni.map((a) => (
                <div
                  key={a.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">{a.user.fullName}</p>
                      <p className="text-slate-500">
                        {a.currentRole} @ {a.currentCompany} • Batch {a.graduationYear}
                      </p>
                    </div>
                    {a.isVerified && <Badge variant="emerald">Verified</Badge>}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={requestMentorMutation.isPending}
                    onClick={() => requestMentorMutation.mutate(a.user.id)}
                  >
                    Request Mentorship
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export function HackathonsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Record<string, { teamName: string; pitch: string }>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['hackathons'],
    queryFn: () => apiRequest<{ hackathons: any[] }>('/engagement/hackathons'),
  });

  const regMutation = useMutation({
    mutationFn: ({
      hackathonId,
      teamName,
      pitchSummary,
    }: {
      hackathonId: string;
      teamName: string;
      pitchSummary: string;
    }) =>
      apiRequest(`/engagement/hackathons/${hackathonId}/register`, {
        method: 'POST',
        body: JSON.stringify({ teamName, pitchSummary }),
      }),
    onSuccess: (_res, vars) => {
      queryClient.invalidateQueries({ queryKey: ['hackathons'] });
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[vars.hackathonId];
        return next;
      });
      setFormError(null);
      pushToast({ title: 'Team registered for hackathon', type: 'success' });
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hackathons & Competitions"
        description="College and national competitions, team formation, problem statements, and project submissions."
      />

      {formError && <ErrorBanner title="Registration error" message={formError} />}
      {isError && (
        <ErrorBanner
          title="Could not load hackathons"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      {(data?.hackathons || []).length === 0 ? (
        <EmptyState
          icon={<Trophy className="h-5 w-5" />}
          title="No active hackathons"
          description="Upcoming campus and national hackathons will appear here."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {data?.hackathons.map((h) => {
            const draft = drafts[h.id] || { teamName: '', pitch: '' };
            const updateDraft = (patch: Partial<{ teamName: string; pitch: string }>) =>
              setDrafts((prev) => ({ ...prev, [h.id]: { ...draft, ...patch } }));

            return (
              <Card key={h.id} className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="indigo">{h.scope}</Badge>
                  <Badge variant="emerald">{h.status.replace(/_/g, ' ')}</Badge>
                </div>
                <div>
                  <h2 className="text-base font-bold">{h.title}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Theme: {h.theme} • Prize: <strong>{h.prizePool}</strong>
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs space-y-1">
                  <strong>Problem Statements:</strong>
                  {(h.problemStatements as string[]).map((ps) => (
                    <p key={ps}>• {ps}</p>
                  ))}
                </div>
                <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      value={draft.teamName}
                      onChange={(e) => updateDraft({ teamName: e.target.value })}
                      placeholder="Team Name"
                      className={`${inputClassName} text-xs`}
                    />
                    <input
                      value={draft.pitch}
                      onChange={(e) => updateDraft({ pitch: e.target.value })}
                      placeholder="Pitch summary (optional)"
                      className={`${inputClassName} text-xs`}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {h.teams.length} teams registered
                    </span>
                    <Button
                      size="sm"
                      disabled={regMutation.isPending}
                      onClick={() => {
                        const parsed = hackathonRegisterSchema.safeParse({
                          teamName: draft.teamName.trim(),
                          pitchSummary: draft.pitch.trim(),
                        });
                        if (!parsed.success) {
                          setFormError(parsed.error.errors[0]?.message || 'Team name required.');
                          return;
                        }
                        regMutation.mutate({
                          hackathonId: h.id,
                          teamName: parsed.data.teamName,
                          pitchSummary: parsed.data.pitchSummary || '',
                        });
                      }}
                    >
                      Register Team
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CertificatesPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [verifyCode, setVerifyCode] = useState('');
  const [verifiedDoc, setVerifiedDoc] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => apiRequest<{ certificates: any[]; badges: any[] }>('/engagement/certificates'),
  });

  const addMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest('/engagement/certificates', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      setTitle('');
      setIssuer('');
      setActionError(null);
      pushToast({ title: 'Certificate added to vault', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    if (!verifyCode.trim()) return;
    try {
      const res = await apiRequest<any>(
        `/engagement/certificates/verify/${encodeURIComponent(verifyCode.trim())}`
      );
      setVerifiedDoc(res.certificate);
    } catch (err) {
      setVerifiedDoc(null);
      setActionError(getErrorMessage(err, 'Verification code not found.'));
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certificates & Document Vault"
        description="Tamper-verifiable course, internship, hackathon, and achievement credentials."
      />

      {actionError && <ErrorBanner title="Certificate error" message={actionError} />}
      {isError && (
        <ErrorBanner
          title="Could not load certificates"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      <div className="grid md:grid-cols-2 gap-5">
        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Verify Credential
          </h2>
          <form onSubmit={handleVerify} className="flex gap-2">
            <input
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="Enter ELQ-XXXX verification code"
              className={`${inputClassName} flex-1 text-xs uppercase font-mono`}
            />
            <Button type="submit" size="sm">
              Verify
            </Button>
          </form>
          {verifiedDoc && (
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-3 text-xs">
              <p className="font-semibold flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Authentic Certificate
              </p>
              <p className="mt-1">
                {verifiedDoc.title} — Holder: {verifiedDoc.user.fullName}
              </p>
            </div>
          )}
        </Card>

        <Card className="p-5 space-y-3">
          <h2 className="text-sm font-semibold">Add External Achievement to Vault</h2>
          <div className="grid sm:grid-cols-2 gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Certificate Title"
              className={`${inputClassName} text-xs`}
            />
            <input
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
              placeholder="Issuing Organization"
              className={`${inputClassName} text-xs`}
            />
          </div>
          <Button
            size="sm"
            disabled={addMutation.isPending}
            onClick={() => {
              const parsed = certificateCreateSchema.safeParse({
                title: title.trim(),
                issuer: issuer.trim(),
                certType: 'ACHIEVEMENT',
                isPublic: true,
              });
              if (!parsed.success) {
                setActionError(parsed.error.errors[0]?.message || 'Enter title and issuer.');
                return;
              }
              addMutation.mutate(parsed.data);
            }}
          >
            Store in Vault
          </Button>
        </Card>
      </div>

      {(data?.certificates || []).length === 0 ? (
        <EmptyState
          icon={<Award className="h-5 w-5" />}
          title="No certificates stored yet"
          description="Complete a course or add an external certificate above to store it in your vault."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.certificates.map((c) => (
            <Card key={c.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="indigo">{c.certType}</Badge>
                <span className="font-mono text-[11px] text-slate-500">
                  {c.verificationCode}
                </span>
              </div>
              <h3 className="font-semibold text-sm">{c.title}</h3>
              <p className="text-xs text-slate-500">
                Issued by {c.issuer} • {new Date(c.issuedAt).toLocaleDateString()}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
