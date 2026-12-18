import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Building2, Search, ArrowRight } from 'lucide-react';
import { CollegeDirectoryItem } from '@elqyra/shared';
import { apiRequest, getErrorMessage } from '../lib/api';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Seo } from '../components/seo/Seo';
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

export function DirectoryPage() {
  const [query, setQuery] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['college-directory'],
    queryFn: () => apiRequest<{ colleges: CollegeDirectoryItem[] }>('/colleges/directory'),
  });

  const colleges = (data?.colleges || []).filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q)
    );
  });

  return (
    <PublicLayout>
      <Seo
        title="Partner College Directory | ELQYRA"
        description="Browse onboarded colleges, departments, and academic workspaces on the ELQYRA multi-college platform."
        path="/directory"
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <PageHeader
          title="Partner College Directory"
          description="Select your institution to create an account or sign in to your college workspace."
          actions={
            <Link to="/login">
              <Button variant="outline" size="sm">
                Sign In
              </Button>
            </Link>
          }
        />

        <div className="relative max-w-md">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by college name, code, or city..."
            className={`${inputClassName} pl-9`}
          />
        </div>

        {isError && (
          <ErrorBanner
            title="Could not load college directory"
            message={getErrorMessage(error)}
            onRetry={() => refetch()}
          />
        )}

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
        ) : colleges.length === 0 ? (
          <EmptyState
            icon={<Building2 className="h-5 w-5" />}
            title="No matching colleges"
            description="Adjust your search filter or register as an external company recruiter."
            action={
              <Button variant="outline" size="sm" onClick={() => setQuery('')}>
                Clear Search
              </Button>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {colleges.map((c) => (
              <Card key={c.id} className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="default" className="font-mono">
                      {c.code}
                    </Badge>
                    {c.isDemo && <Badge variant="amber">Demo</Badge>}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {c.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {c.city}, {c.state}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {c.departments.map((d) => (
                      <Badge key={d.id} variant="indigo">
                        {d.code}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <Link
                    to={`/login?college=${encodeURIComponent(c.code)}`}
                    className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Sign In
                  </Link>
                  <Link to={`/register?college=${encodeURIComponent(c.code)}`}>
                    <Button size="sm">
                      Join College <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
