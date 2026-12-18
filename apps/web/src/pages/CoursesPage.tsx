import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LMS_CATEGORIES } from '@elqyra/shared';
import { BookOpen, Bookmark, CheckCircle2, Clock, Plus, Search, Star } from 'lucide-react';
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

export function CoursesPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [showCreator, setShowCreator] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<string>('Programming');
  const [newDesc, setNewDesc] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonBody, setLessonBody] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['courses', search, category],
    queryFn: () =>
      apiRequest<{ courses: any[] }>(
        `/lms/courses?q=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`
      ),
  });

  const {
    data: activeCourseData,
    isError: detailIsError,
    error: detailError,
  } = useQuery({
    queryKey: ['course-detail', selectedCourseId],
    queryFn: () => apiRequest<{ course: any }>(`/lms/courses/${selectedCourseId}`),
    enabled: !!selectedCourseId,
  });

  const enrollMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/lms/courses/${id}/enroll`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course-detail'] });
      pushToast({ title: 'Enrolled in course', type: 'success' });
    },
    onError: (err) => pushToast({ title: 'Enrollment failed', description: getErrorMessage(err), type: 'error' }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/lms/courses/${id}/bookmark`, { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses'] }),
    onError: (err) => pushToast({ title: 'Bookmark failed', description: getErrorMessage(err), type: 'error' }),
  });

  const completeLessonMutation = useMutation({
    mutationFn: ({ courseId, lessonId }: { courseId: string; lessonId: string }) =>
      apiRequest<any>(`/lms/courses/${courseId}/lessons/${lessonId}/complete`, { method: 'POST' }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course-detail'] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
      if (res.certificate) {
        pushToast({
          title: 'Course completed — certificate issued',
          description: `Verification code: ${res.certificate.verificationCode}`,
          type: 'success',
        });
      } else {
        pushToast({ title: 'Lesson marked complete (+20 XP)', type: 'success' });
      }
    },
    onError: (err) => pushToast({ title: 'Update failed', description: getErrorMessage(err), type: 'error' }),
  });

  const createCourseMutation = useMutation({
    mutationFn: () =>
      apiRequest('/lms/courses', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          description: newDesc.trim(),
          lessons: [
            {
              title: lessonTitle.trim() || 'Module 1: Core Concepts',
              contentType: 'INTERACTIVE',
              contentMarkdown: lessonBody.trim() || '## Overview\nInteractive module content.',
              durationMinutes: 25,
              orderIndex: 0,
            },
          ],
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setShowCreator(false);
      setNewTitle('');
      setNewDesc('');
      setLessonTitle('');
      setLessonBody('');
      setFormError(null);
      pushToast({ title: 'Course published', type: 'success' });
    },
    onError: (err) => setFormError(getErrorMessage(err)),
  });

  const canCreate = ['FACULTY', 'HOD', 'COLLEGE_ADMIN', 'SUPER_ADMIN'].includes(user?.role || '');
  const activeCourse = activeCourseData?.course;
  const activeEnrollment = activeCourse?.enrollments?.[0];

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 3 || newDesc.trim().length < 10) {
      setFormError('Title (min 3 chars) and description (min 10 chars) are required.');
      return;
    }
    setFormError(null);
    createCourseMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning Management System"
        description="Structured courses, lesson progress tracking, bookmarks, and verifiable completion certificates."
        actions={
          canCreate && (
            <Button size="sm" onClick={() => setShowCreator((p) => !p)}>
              <Plus className="h-4 w-4" /> {showCreator ? 'Close Form' : 'Create Course'}
            </Button>
          )
        }
      />

      {showCreator && (
        <Card className="p-5">
          <form onSubmit={handlePublish} className="space-y-4">
            <h2 className="text-sm font-semibold">Publish New Course</h2>
            {formError && <ErrorBanner title="Validation error" message={formError} />}
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Course Title">
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Distributed Systems in Java"
                  className={inputClassName}
                />
              </Field>
              <Field label="Category">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className={inputClassName}
                >
                  {LMS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Description">
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Summarize course objectives and prerequisites..."
                rows={2}
                className={inputClassName}
              />
            </Field>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="First Lesson Title">
                <input
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="Module 1: Introduction"
                  className={inputClassName}
                />
              </Field>
              <Field label="Lesson Summary">
                <input
                  value={lessonBody}
                  onChange={(e) => setLessonBody(e.target.value)}
                  placeholder="Key topics covered in module 1"
                  className={inputClassName}
                />
              </Field>
            </div>
            <Button type="submit" size="sm" disabled={createCourseMutation.isPending}>
              {createCourseMutation.isPending ? 'Publishing...' : 'Publish Course'}
            </Button>
          </form>
        </Card>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title or keyword..."
            className={`${inputClassName} pl-9`}
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputClassName} sm:w-56`}
        >
          <option value="ALL">All Categories</option>
          {LMS_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {isError && (
        <ErrorBanner
          title="Could not load courses"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
        />
      )}

      {detailIsError && (
        <ErrorBanner title="Could not load course details" message={getErrorMessage(detailError)} />
      )}

      {activeCourse && (
        <Card className="p-6 space-y-4 border-indigo-300 dark:border-indigo-800">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge variant="indigo">{activeCourse.category}</Badge>
              <h2 className="text-lg font-bold mt-1.5">{activeCourse.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Instructor: {activeCourse.instructor?.fullName} • Progress:{' '}
                {activeEnrollment?.progressPct ?? 0}%
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setSelectedCourseId(null)}>
              Close Viewer
            </Button>
          </div>

          <div className="space-y-2.5">
            {activeCourse.lessons.map((lesson: any, idx: number) => {
              const done = activeEnrollment?.completedLessons?.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={done ? 'emerald' : 'default'}>{lesson.contentType}</Badge>
                      <span className="font-semibold text-sm">
                        {idx + 1}. {lesson.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 whitespace-pre-line">
                      {lesson.contentMarkdown}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={done ? 'outline' : 'primary'}
                    disabled={completeLessonMutation.isPending}
                    onClick={() =>
                      completeLessonMutation.mutate({
                        courseId: activeCourse.id,
                        lessonId: lesson.id,
                      })
                    }
                    className="shrink-0"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {done ? 'Completed' : 'Mark Complete'}
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : (data?.courses || []).length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No matching courses"
          description="Clear your search or category filter to view all available courses."
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.courses.map((c) => {
            const enr = c.enrollments?.[0];
            return (
              <Card key={c.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <Badge variant="indigo">{c.category}</Badge>
                    <button
                      type="button"
                      onClick={() => bookmarkMutation.mutate(c.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        enr?.isBookmarked
                          ? 'text-amber-500'
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                      aria-label="Bookmark course"
                    >
                      <Bookmark className="h-4 w-4" />
                    </button>
                  </div>
                  <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-3">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {c.estimatedHours}h
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-amber-500" /> {c.ratingAvg}
                    </span>
                    <span>{c.lessons.length} lessons</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  {enr ? (
                    <span className="text-xs font-semibold text-emerald-600 tabular-nums">
                      {enr.progressPct}% Complete
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">{c.difficulty}</span>
                  )}
                  <div className="flex gap-2">
                    {!enr && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => enrollMutation.mutate(c.id)}
                      >
                        Enroll
                      </Button>
                    )}
                    <Button size="sm" onClick={() => setSelectedCourseId(c.id)}>
                      Open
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
