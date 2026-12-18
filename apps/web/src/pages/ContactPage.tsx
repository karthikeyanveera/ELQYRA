import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Seo } from '../components/seo/Seo';
import { apiRequest, getErrorMessage } from '../lib/api';
import { Button, Card, ErrorBanner, Field, inputClassName } from '../components/ui/Primitives';
import { useToast } from '../components/ui/ToastContext';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  topic: z.string().min(2, 'Select an enquiry topic'),
  message: z.string().min(10, 'Please share at least 10 characters about your enquiry'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { pushToast } = useToast();
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: 'Website & Software Development' },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setServerError(null);
    try {
      const res = await apiRequest<{ data: { id: string } }>('/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setSubmittedId(res.data.id);
      reset({ topic: values.topic });
      pushToast({
        title: 'Enquiry received',
        description: 'Our team will respond within 1 business day.',
        type: 'success',
      });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Unable to submit enquiry right now.'));
    }
  };

  return (
    <PublicLayout>
      <Seo
        title="Contact ELQYRA | Project & Academy Enquiries"
        description="Get in touch with ELQYRA Technologies & IT Academy for website development, custom software, mobile apps, digital marketing, design, or college training partnerships."
        path="/contact"
      />

      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Contact ELQYRA
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Start a conversation with our team
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Whether you need an enterprise web/software build or want to partner with ELQYRA IT Academy for campus readiness programs, reach out below.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <Card className="p-6 sm:p-8 space-y-5">
            <h2 className="text-lg font-bold">Send an Enquiry</h2>

            {serverError && <ErrorBanner title="Submission failed" message={serverError} />}

            {submittedId && (
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-4 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Thank you — your enquiry has been recorded.</p>
                  <p className="mt-0.5">Reference ID: <code className="font-mono">{submittedId}</code></p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name" error={errors.name?.message}>
                  <input
                    {...register('name')}
                    placeholder="Karthik Subramanian"
                    className={inputClassName}
                  />
                </Field>
                <Field label="Work or Academic Email" error={errors.email?.message}>
                  <input
                    {...register('email')}
                    type="email"
                    placeholder="you@company.com"
                    className={inputClassName}
                  />
                </Field>
              </div>

              <Field label="Enquiry Topic" error={errors.topic?.message}>
                <select {...register('topic')} className={inputClassName}>
                  <option value="Website & Software Development">
                    Website &amp; Software Development
                  </option>
                  <option value="Mobile App Development">Mobile App Development</option>
                  <option value="Digital Marketing & SEO">Digital Marketing &amp; SEO</option>
                  <option value="Graphic Design & UI/UX">Graphic Design &amp; UI/UX</option>
                  <option value="ELQYRA IT Academy Training">ELQYRA IT Academy Training</option>
                  <option value="College Campus Partnership">College Campus Partnership</option>
                </select>
              </Field>

              <Field label="Project or Training Details" error={errors.message?.message}>
                <textarea
                  {...register('message')}
                  rows={5}
                  placeholder="Share your goals, timeline, or student cohort requirements..."
                  className={inputClassName}
                />
              </Field>

              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-bold">Company Contact Information</h2>
            <div className="space-y-3.5 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-indigo-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    ELQYRA Technologies &amp; IT Academy
                  </p>
                  <p className="text-xs mt-0.5">Coimbatore, Tamil Nadu, India</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-indigo-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Email</p>
                  <p className="text-xs mt-0.5">contact@elqyra.edu</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-indigo-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Consultations</p>
                  <p className="text-xs mt-0.5">Scheduled via enquiry form within 24 hours</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-indigo-600 shrink-0 mt-1" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Working Hours</p>
                  <p className="text-xs mt-0.5">Monday – Saturday, 9:30 AM – 6:30 PM IST</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-3">
            <h3 className="text-sm font-semibold">Looking for your college workspace?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Browse onboarded partner colleges or sign in directly to your student, faculty, or placement portal.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link to="/directory">
                <Button size="sm" variant="outline">
                  College Directory
                </Button>
              </Link>
              <Link to="/login">
                <Button size="sm">Sign In</Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
