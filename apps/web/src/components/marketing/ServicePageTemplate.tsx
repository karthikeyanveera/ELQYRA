import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { PublicLayout } from '../layout/PublicLayout';
import { Seo } from '../seo/Seo';
import { Button, Card } from '../ui/Primitives';

export interface ServicePageConfig {
  path: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  deliverables: Array<{ title: string; description: string }>;
  processSteps: Array<{ step: string; title: string; detail: string }>;
  capabilities: string[];
  outcomes: string[];
}

export function ServicePageTemplate({ config }: { config: ServicePageConfig }) {
  return (
    <PublicLayout>
      <Seo
        title={config.seoTitle}
        description={config.seoDescription}
        path={config.path}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: config.title,
          description: config.seoDescription,
          provider: {
            '@type': 'Organization',
            name: 'ELQYRA Technologies',
            url: 'https://elqyra.netlify.app',
          },
        }}
      />

      {/* Header */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-3xl space-y-5"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {config.icon}
              <span>{config.eyebrow}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              {config.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              {config.subtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/contact">
                <Button size="lg">
                  Request Project Consultation <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline" size="lg">
                  About ELQYRA
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Deliverables */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight">Core Capabilities &amp; Deliverables</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Structured engineering and design execution tailored to measurable business outcomes.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {config.deliverables.map((d) => (
            <Card key={d.title} className="p-5 space-y-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">{d.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {d.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Delivery Process & Stack */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">Execution Methodology</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {config.processSteps.map((p) => (
                <Card key={p.step} className="p-4 space-y-1.5">
                  <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                    {p.step}
                  </span>
                  <h3 className="text-sm font-semibold">{p.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {p.detail}
                  </p>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <Card className="p-6 space-y-4">
              <h3 className="text-base font-semibold">Technical Focus</h3>
              <div className="flex flex-wrap gap-2">
                {config.capabilities.map((cap) => (
                  <span
                    key={cap}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {cap}
                  </span>
                ))}
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Quality Standards
                </h4>
                {config.outcomes.map((out) => (
                  <p key={out} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{out}</span>
                  </p>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <Card className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold">Ready to start your project with ELQYRA?</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Share your scope and timeline to receive a structured architecture and delivery proposal.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/contact">
              <Button>Talk to Our Team</Button>
            </Link>
            <Link to="/it-academy">
              <Button variant="outline">Explore IT Academy</Button>
            </Link>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
}
