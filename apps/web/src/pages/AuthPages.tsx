import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import {
  CollegeDirectoryItem,
  getDefaultRouteForRole,
  loginSchema,
} from '@elqyra/shared';
import { useAuth } from '../context/AuthContext';
import { apiRequest, getErrorMessage } from '../lib/api';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Seo } from '../components/seo/Seo';
import { Button, Card, ErrorBanner, Field, inputClassName } from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

const DEMO_ACCOUNTS = [
  { label: 'Student (MIT CSE)', email: 'student@mit.elqyra.edu' },
  { label: 'Faculty (MIT)', email: 'faculty@mit.elqyra.edu' },
  { label: 'HOD (MIT CSE)', email: 'hod.cse@mit.elqyra.edu' },
  { label: 'Placement Officer', email: 'placement@mit.elqyra.edu' },
  { label: 'College Admin (MIT)', email: 'admin@mit.elqyra.edu' },
  { label: 'Principal (MIT)', email: 'principal@mit.elqyra.edu' },
  { label: 'Super Admin (SaaS)', email: 'superadmin@elqyra.edu' },
  { label: 'Alumni (Zoho)', email: 'alumni@mit.elqyra.edu' },
  { label: 'Company Recruiter', email: 'recruiter@techcorp.com' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { pushToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showDemoList, setShowDemoList] = useState(false);

  const initialCollege = searchParams.get('college') || '';
  const redirectFrom = (location.state as { from?: { pathname: string } } | null)?.from?.pathname;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { collegeCode: initialCollege },
  });

  const performLogin = async (email: string, password: string, collegeCode?: string) => {
    setServerError(null);
    try {
      const signedInUser = await login(email, password, collegeCode);
      pushToast({ title: 'Signed in', description: signedInUser.email, type: 'success' });
      navigate(redirectFrom || getDefaultRouteForRole(signedInUser.role), { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Invalid email or password.'));
    }
  };

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    await performLogin(values.email, values.password, values.collegeCode);
  };

  return (
    <PublicLayout>
      <Seo
        title="Sign In | ELQYRA"
        description="Sign in to your ELQYRA college, faculty, placement, recruiter, or student workspace."
        path="/login"
      />
      <div className="max-w-md mx-auto px-4 py-12">
        <Card className="p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sign in to ELQYRA</h1>
            <p className="text-xs text-slate-500 mt-1">
              Access your college workspace, courses, assessments, and placement hub.
            </p>
          </div>

          {serverError && <ErrorBanner title="Sign in failed" message={serverError} />}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field label="Email Address" error={errors.email?.message}>
              <input
                {...register('email')}
                type="email"
                placeholder="student@mit.elqyra.edu"
                className={inputClassName}
              />
            </Field>

            <Field label="Password" error={errors.password?.message}>
              <input
                {...register('password')}
                type="password"
                placeholder="Enter your password"
                className={inputClassName}
              />
            </Field>

            <Field
              label="College Code (optional)"
              hint="Specify only if scoping login to a particular college."
              error={errors.collegeCode?.message}
            >
              <input
                {...register('collegeCode')}
                placeholder="e.g. ELQ-MIT"
                className={`${inputClassName} uppercase`}
              />
            </Field>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <Link to="/forgot-password" className="hover:text-indigo-600">
              Forgot password?
            </Link>
            <Link to="/register" className="text-indigo-600 font-semibold hover:underline">
              Create account
            </Link>
          </div>

          {/* Collapsible Demo Accounts Helper */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => setShowDemoList((p) => !p)}
              className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600"
            >
              {showDemoList ? 'Hide demo accounts' : 'Sign in with a seeded demo account →'}
            </button>

            {showDemoList && (
              <div className="mt-3 space-y-2">
                <p className="text-[11px] text-slate-500">
                  Demo password: <code className="font-mono">Elqyra@2026</code>
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setValue('email', acc.email);
                        setValue('password', 'Elqyra@2026');
                        setValue('collegeCode', '');
                        void performLogin(acc.email, 'Elqyra@2026');
                      }}
                      className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-left text-xs hover:border-indigo-500 transition-colors"
                    >
                      <span className="font-medium text-slate-900 dark:text-white">
                        {acc.label}
                      </span>
                      <span className="text-slate-500 truncate ml-2">{acc.email}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}

const registerFormSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  role: z.enum(['STUDENT', 'ALUMNI', 'FACULTY', 'COMPANY_RECRUITER']),
  collegeCode: z.string().optional(),
  departmentCode: z.string().optional(),
  graduationYear: z.coerce.number().int().min(2000).max(2035).optional(),
  rollNumber: z.string().optional(),
  companyName: z.string().optional(),
});

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { pushToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const initialCollege = searchParams.get('college') || 'ELQ-MIT';

  const {
    data: dirData,
    isError: dirError,
    error: dirErrObj,
    refetch,
  } = useQuery({
    queryKey: ['college-directory'],
    queryFn: () => apiRequest<{ colleges: CollegeDirectoryItem[] }>('/colleges/directory'),
  });

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerFormSchema>>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      role: 'STUDENT',
      collegeCode: initialCollege,
      departmentCode: 'CSE',
      graduationYear: 2027,
    },
  });

  const selectedRole = watch('role');
  const selectedCollegeCode = watch('collegeCode');
  const selectedCollege = dirData?.colleges.find((c) => c.code === selectedCollegeCode);

  const onSubmit = async (values: z.infer<typeof registerFormSchema>) => {
    setServerError(null);
    try {
      const createdUser = await registerUser(values);
      pushToast({
        title: 'Account created',
        description: 'Your ELQYRA workspace is ready.',
        type: 'success',
      });
      navigate(getDefaultRouteForRole(createdUser.role), { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Registration failed.'));
    }
  };

  return (
    <PublicLayout>
      <Seo
        title="Create Account | ELQYRA"
        description="Register for ELQYRA IT Academy, student workspaces, alumni mentorship, or recruiter access."
        path="/register"
      />
      <div className="max-w-lg mx-auto px-4 py-10">
        <Card className="p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Create your ELQYRA account
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Join an onboarded college tenant or register as an industry recruiter.
            </p>
          </div>

          {dirError && (
            <ErrorBanner
              title="College directory unavailable"
              message={getErrorMessage(dirErrObj)}
              onRetry={() => refetch()}
            />
          )}

          {serverError && <ErrorBanner title="Registration error" message={serverError} />}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Full Name" error={errors.fullName?.message}>
                <input
                  {...register('fullName')}
                  placeholder="Priya Dharshini"
                  className={inputClassName}
                />
              </Field>
              <Field label="Account Role" error={errors.role?.message}>
                <select {...register('role')} className={inputClassName}>
                  <option value="STUDENT">Student</option>
                  <option value="ALUMNI">Alumni</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="COMPANY_RECRUITER">Company Recruiter</option>
                </select>
              </Field>
            </div>

            <Field label="Email Address" error={errors.email?.message}>
              <input
                {...register('email')}
                type="email"
                placeholder="priya@mit.elqyra.edu"
                className={inputClassName}
              />
            </Field>

            <Field
              label="Password"
              hint="Minimum 8 characters with at least one uppercase letter and one number."
              error={errors.password?.message}
            >
              <input
                {...register('password')}
                type="password"
                placeholder="Create a strong password"
                className={inputClassName}
              />
            </Field>

            {selectedRole !== 'COMPANY_RECRUITER' ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="College" error={errors.collegeCode?.message}>
                  <select {...register('collegeCode')} className={inputClassName}>
                    {(dirData?.colleges || []).map((c) => (
                      <option key={c.id} value={c.code}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Department" error={errors.departmentCode?.message}>
                  <select {...register('departmentCode')} className={inputClassName}>
                    {(
                      selectedCollege?.departments || [
                        { code: 'CSE', name: 'Computer Science and Engineering' },
                      ]
                    ).map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            ) : (
              <Field label="Company Name" error={errors.companyName?.message}>
                <input
                  {...register('companyName')}
                  placeholder="Acme Cloud Technologies"
                  className={inputClassName}
                />
              </Field>
            )}

            {selectedRole === 'STUDENT' && (
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Roll Number" error={errors.rollNumber?.message}>
                  <input
                    {...register('rollNumber')}
                    placeholder="2023CSE088"
                    className={inputClassName}
                  />
                </Field>
                <Field label="Graduation Year" error={errors.graduationYear?.message}>
                  <input
                    {...register('graduationYear')}
                    type="number"
                    className={inputClassName}
                  />
                </Field>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [previewToken, setPreviewToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ message: string; resetTokenPreview?: string }>(
        '/auth/forgot-password',
        { method: 'POST', body: JSON.stringify({ email }) }
      );
      pushToast({ title: 'Reset instructions issued', description: res.message, type: 'info' });
      if (res.resetTokenPreview) setPreviewToken(res.resetTokenPreview);
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  const confirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: previewToken, password: newPassword }),
      });
      pushToast({ title: 'Password updated', type: 'success' });
      navigate('/login');
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  return (
    <PublicLayout>
      <Seo
        title="Sign In | ELQYRA"
        description="Sign in to your ELQYRA college, faculty, placement, recruiter, or student workspace."
        path="/login"
      />
      <div className="max-w-md mx-auto px-4 py-12">
        <Card className="p-6 space-y-4">
          <Link to="/login" className="text-xs text-slate-500 hover:text-indigo-600">
            ← Back to Sign In
          </Link>
          <h1 className="text-xl font-bold">Reset Password</h1>
          {errorMsg && <ErrorBanner title="Reset error" message={errorMsg} />}

          <form onSubmit={requestReset} className="space-y-3">
            <Field label="Registered Email">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                placeholder="Enter your email"
                className={inputClassName}
              />
            </Field>
            <Button type="submit" className="w-full">
              Request Reset Token
            </Button>
          </form>

          {previewToken && (
            <form
              onSubmit={confirmReset}
              className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800"
            >
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Dev preview token: <code className="font-mono">{previewToken}</code>
              </p>
              <Field label="New Password">
                <input
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  type="password"
                  required
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  className={inputClassName}
                />
              </Field>
              <Button type="submit" variant="secondary" className="w-full">
                Confirm New Password
              </Button>
            </form>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
}

export function VerifyEmailPage() {
  const [token, setToken] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await apiRequest('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
      pushToast({ title: 'Email verified', type: 'success' });
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  return (
    <PublicLayout>
      <Seo
        title="Sign In | ELQYRA"
        description="Sign in to your ELQYRA college, faculty, placement, recruiter, or student workspace."
        path="/login"
      />
      <div className="max-w-md mx-auto px-4 py-12">
        <Card className="p-6 space-y-4">
          <h1 className="text-xl font-bold">Verify Email Address</h1>
          {errorMsg && <ErrorBanner title="Verification failed" message={errorMsg} />}
          <form onSubmit={handleVerify} className="space-y-3">
            <Field label="Verification Token">
              <input
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
                placeholder="Paste verification token"
                className={inputClassName}
              />
            </Field>
            <Button type="submit" className="w-full">
              Verify Email
            </Button>
          </form>
        </Card>
      </div>
    </PublicLayout>
  );
}
