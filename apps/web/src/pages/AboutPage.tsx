import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Compass, GraduationCap, ShieldCheck, Target, Users } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Seo } from '../components/seo/Seo';
import { Button, Card } from '../components/ui/Primitives';

export function AboutPage() {
  return (
    <PublicLayout>
      <Seo
        title="About ELQYRA | Technology Solutions & IT Academy"
        description="Learn about ELQYRA Technologies and ELQYRA IT Academy — our mission, vision, values, and dual commitment to enterprise engineering and career-ready IT training."
        path="/about"
        includeGlobalSchemas
      />

      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            About ELQYRA
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight max-w-3xl text-slate-900 dark:text-white">
            Building reliable digital products and preparing the next generation of engineers.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            ELQYRA unites two complementary pillars: <strong>ELQYRA Technologies</strong>, a full-cycle software, web, app, digital marketing, and design studio; and <strong>ELQYRA IT Academy</strong>, an industry-aligned training and multi-college career readiness ecosystem.
          </p>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold">Our Vision</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            To become a trusted technology and talent partner where businesses launch resilient digital platforms and college graduates transition confidently into high-impact engineering careers.
          </p>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold">Our Mission</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Deliver clean, maintainable software and brand experiences for growing organizations while equipping students with hands-on labs, sandboxed coding practice, AI mock interviews, and transparent placement workflows.
          </p>
        </Card>
      </section>

      {/* Core Values */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight">Core Values</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Principles that guide every client engagement, curriculum module, and platform release.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                title: 'Engineering Rigor',
                desc: 'Clean architecture, automated testing, security isolation, and long-term maintainability over shortcuts.',
              },
              {
                icon: <GraduationCap className="h-5 w-5" />,
                title: 'Applied Learning',
                desc: 'Every concept in ELQYRA IT Academy is reinforced through real code, diagnostics, and portfolio projects.',
              },
              {
                icon: <Users className="h-5 w-5" />,
                title: 'Transparent Collaboration',
                desc: 'Clear milestones for clients and explainable skill & eligibility insights for students and institutions.',
              },
              {
                icon: <Building2 className="h-5 w-5" />,
                title: 'Institutional Scale',
                desc: 'Multi-tenant isolation designed to serve individual startups as well as multi-college university ecosystems.',
              },
            ].map((val) => (
              <Card key={val.title} className="p-5 space-y-2.5">
                <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  {val.icon}
                </div>
                <h3 className="text-sm font-semibold">{val.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {val.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <Card className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold">Partner with ELQYRA</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Engage our engineering studio for your product roadmap or onboard your college onto the ELQYRA platform.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact">
              <Button>Contact Us</Button>
            </Link>
            <Link to="/directory">
              <Button variant="outline">View College Directory</Button>
            </Link>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
}
