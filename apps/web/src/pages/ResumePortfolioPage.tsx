import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Printer, ExternalLink, Trash2, CheckCircle2 } from 'lucide-react';
import { projectCreateSchema } from '@elqyra/shared';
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
  PageSkeleton,
  inputClassName,
} from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

export function ResumePortfolioPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('Software Engineer Resume');
  const [template, setTemplate] = useState<'MODERN_INDIGO' | 'CLASSIC_EXECUTIVE' | 'MINIMAL_TECH'>('MODERN_INDIGO');
  const [summary, setSummary] = useState(
    'Computer Science undergraduate skilled in Java, TypeScript, React, and PostgreSQL with 2+ full-stack projects.'
  );
  const [skillsText, setSkillsText] = useState(
    'Java, Spring Boot, TypeScript, React, PostgreSQL, Docker'
  );
  const [experienceText, setExperienceText] = useState(
    'Software Engineering Intern — Built REST APIs & reduced latency by 35%'
  );

  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projStack, setProjStack] = useState('React, TypeScript, Node.js, PostgreSQL');
  const [projGithub, setProjGithub] = useState('');
  const [aiTips, setAiTips] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => apiRequest<{ resumes: any[]; projects: any[] }>('/resumes'),
  });

  const saveResumeMutation = useMutation({
    mutationFn: () =>
      apiRequest('/resumes', {
        method: 'POST',
        body: JSON.stringify({
          title,
          template,
          content: {
            summary,
            skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
            experience: experienceText ? [{ title: experienceText }] : [],
            projects: (data?.projects || []).map((p) => ({ title: p.title, stack: p.techStack })),
          },
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      setActionError(null);
      pushToast({ title: 'Resume version saved and ATS scored', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const addProjectMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest('/resumes/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      setProjTitle('');
      setProjDesc('');
      setProjGithub('');
      setActionError(null);
      pushToast({ title: 'Project added to portfolio', type: 'success' });
    },
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/resumes/projects/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['resumes'] }),
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const optimizeMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ reply: string }>('/ai/assist', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'RESUME_ASSISTANT',
          prompt: `Review resume summary: "${summary}" and skills: "${skillsText}" for ${title}`,
        }),
      }),
    onSuccess: (res) => setAiTips(res.reply),
    onError: (err) => setActionError(getErrorMessage(err)),
  });

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = projectCreateSchema.safeParse({
      title: projTitle.trim(),
      description: projDesc.trim(),
      techStack: projStack.split(',').map((s) => s.trim()).filter(Boolean),
      githubUrl: projGithub.trim(),
      isPublic: true,
    });
    if (!parsed.success) {
      setActionError(parsed.error.errors[0]?.message || 'Invalid project details');
      return;
    }
    setActionError(null);
    addProjectMutation.mutate(parsed.data);
  };

  if (isLoading) return <PageSkeleton />;
  if (isError) {
    return (
      <ErrorBanner
        title="Could not load resumes and portfolio"
        message={getErrorMessage(error)}
        onRetry={() => refetch()}
      />
    );
  }

  const latest = data?.resumes?.[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume & Portfolio Builder"
        description="ATS compatibility checks, version history, print-ready PDF export, and verified project showcase."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => optimizeMutation.mutate()}
              disabled={optimizeMutation.isPending}
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> ATS Tips
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" /> Export PDF
            </Button>
          </>
        }
      />

      {actionError && <ErrorBanner title="Action error" message={actionError} />}

      {aiTips && (
        <Card className="p-4 border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-950/30 text-xs whitespace-pre-line">
          <strong>Resume ATS Feedback:</strong>
          <div className="mt-1">{aiTips}</div>
        </Card>
      )}

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base">Resume Editor</h2>
            {latest && (
              <Badge variant="emerald">
                ATS {latest.atsScore}% • v{latest.version}
              </Badge>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Resume Title">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClassName}
              />
            </Field>
            <Field label="Template">
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value as any)}
                className={inputClassName}
              >
                <option value="MODERN_INDIGO">Modern Indigo</option>
                <option value="CLASSIC_EXECUTIVE">Classic Executive</option>
                <option value="MINIMAL_TECH">Minimal Tech</option>
              </select>
            </Field>
          </div>
          <Field label="Professional Summary">
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={`${inputClassName} text-xs`}
            />
          </Field>
          <Field label="Technical Skills (comma-separated)">
            <input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className={`${inputClassName} text-xs`}
            />
          </Field>
          <Field label="Experience / Internships">
            <input
              value={experienceText}
              onChange={(e) => setExperienceText(e.target.value)}
              className={`${inputClassName} text-xs`}
            />
          </Field>
          <Button
            onClick={() => saveResumeMutation.mutate()}
            disabled={saveResumeMutation.isPending}
          >
            {saveResumeMutation.isPending ? 'Saving...' : 'Save Version & Score ATS'}
          </Button>

          {(latest?.suggestions || []).length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs space-y-1">
              <strong className="text-amber-700 dark:text-amber-400">ATS Suggestions:</strong>
              {latest.suggestions.map((s: string) => (
                <p key={s}>• {s}</p>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-6 p-6 bg-white text-slate-900">
          <div className="border-b-2 border-indigo-600 pb-3 mb-4">
            <h2 className="text-xl font-bold">{user?.fullName}</h2>
            <p className="text-xs text-slate-600">
              {user?.email} • {user?.tenant?.name} ({user?.department?.code || 'Student'})
            </p>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <h3 className="font-bold uppercase text-indigo-700 tracking-wider mb-1">Summary</h3>
              <p>{summary}</p>
            </div>
            <div>
              <h3 className="font-bold uppercase text-indigo-700 tracking-wider mb-1">Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {skillsText
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((s) => (
                    <span key={s} className="rounded bg-slate-100 px-2 py-0.5 font-medium">
                      {s}
                    </span>
                  ))}
              </div>
            </div>
            <div>
              <h3 className="font-bold uppercase text-indigo-700 tracking-wider mb-1">
                Experience
              </h3>
              <p>{experienceText}</p>
            </div>
            <div>
              <h3 className="font-bold uppercase text-indigo-700 tracking-wider mb-1">
                Portfolio Projects ({data?.projects?.length ?? 0})
              </h3>
              {(data?.projects || []).map((p) => (
                <div key={p.id} className="mb-1.5">
                  <strong>{p.title}</strong> ({p.techStack.join(', ')}) — {p.description}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <h2 className="font-semibold text-base">Student Project Portfolio</h2>
        <form onSubmit={handleAddProject} className="space-y-3">
          <div className="grid sm:grid-cols-4 gap-3">
            <input
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project Title"
              className={`${inputClassName} text-xs`}
            />
            <input
              value={projStack}
              onChange={(e) => setProjStack(e.target.value)}
              placeholder="Tech Stack (comma-separated)"
              className={`${inputClassName} text-xs`}
            />
            <input
              value={projGithub}
              onChange={(e) => setProjGithub(e.target.value)}
              placeholder="GitHub URL (optional)"
              className={`${inputClassName} text-xs`}
            />
            <Button type="submit" size="sm" disabled={addProjectMutation.isPending}>
              <Plus className="h-4 w-4" /> Add Project
            </Button>
          </div>
          <input
            value={projDesc}
            onChange={(e) => setProjDesc(e.target.value)}
            placeholder="Describe architecture, problem solved, and measurable impact (min 10 chars)..."
            className={`${inputClassName} text-xs`}
          />
        </form>

        {(data?.projects || []).length === 0 ? (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No portfolio projects yet"
            description="Add a project above to include it automatically in your resume preview."
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data?.projects.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm">{p.title}</h3>
                  <button
                    type="button"
                    onClick={() => deleteProjectMutation.mutate(p.id)}
                    className="text-slate-400 hover:text-rose-500"
                    aria-label="Delete project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-slate-500">{p.description}</p>
                <div className="flex flex-wrap gap-1">
                  {p.techStack.map((tech: string) => (
                    <Badge key={tech} variant="indigo">
                      {tech}
                    </Badge>
                  ))}
                </div>
                {p.githubUrl && (
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                  >
                    GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
