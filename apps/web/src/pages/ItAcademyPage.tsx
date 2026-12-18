import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  Compass,
  GraduationCap,
  Mic,
} from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Seo } from '../components/seo/Seo';
import { Badge, Button, Card } from '../components/ui/Primitives';

const TRACKS = [
  {
    title: 'Full-Stack Java & Cloud Engineering',
    level: '16 Weeks • Project-Based',
    topics: ['Java 21 & OOP', 'Spring Boot REST APIs', 'PostgreSQL & Indexing', 'React + TypeScript'],
  },
  {
    title: 'MERN / TypeScript Web Engineering',
    level: '14 Weeks • Project-Based',
    topics: ['TypeScript', 'React & TanStack Query', 'Node.js & Express', 'Docker & Deployment'],
  },
  {
    title: 'Data Structures, Algorithms & Aptitude',
    level: '12 Weeks • Placement Track',
    topics: ['Arrays, Trees & Graphs', 'Dynamic Programming', 'Timed Coding Contests', 'Quant & Reasoning'],
  },
  {
    title: 'AI Engineering & Data Analytics',
    level: '12 Weeks • Applied Labs',
    topics: ['Python & SQL', 'Machine Learning Basics', 'Gemini LLM Integration', 'Structured Outputs'],
  },
];

export function ItAcademyPage() {
  return (
    <PublicLayout>
      <Seo
        title="ELQYRA IT Academy | Practical IT Training & Placement Preparation"
        description="Industry-aligned IT training, sandboxed coding practice, real engineering projects, AI mock interviews, and campus placement guidance through ELQYRA IT Academy."
        path="/it-academy"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'EducationalOrganization',
          name: 'ELQYRA IT Academy',
          url: 'https://elqyra.netlify.app/it-academy',
          description:
            'Professional IT training, practical engineering labs, career roadmaps, and placement readiness programs.',
        }}
      />

      {/* Hero */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-7 space-y-5"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <GraduationCap className="h-4 w-4" />
              <span>ELQYRA IT Academy</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Practical IT training, real projects, and structured placement readiness.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              Built for college cohorts and aspiring software engineers—combining guided LMS modules, isolated coding arenas, timed aptitude diagnostics, AI mock interviews, and verified alumni mentorship.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/register">
                <Button size="lg">
                  Join Academy Workspace <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/directory">
                <Button variant="outline" size="lg">
                  Browse Partner Colleges
                </Button>
              </Link>
            </div>
          </motion.div>

          <div className="lg:col-span-5">
            <Card className="p-6 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Integrated Learning Ecosystem
              </h2>
              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
                {[
                  {
                    icon: <BookOpen className="h-4 w-4 text-indigo-600" />,
                    title: 'Structured LMS & Certificates',
                    desc: '12 core engineering & aptitude categories with verifiable completion codes.',
                  },
                  {
                    icon: <Code2 className="h-4 w-4 text-indigo-600" />,
                    title: 'Sandboxed Coding Practice',
                    desc: 'Automated visible & hidden test case evaluation with runtime metrics.',
                  },
                  {
                    icon: <Mic className="h-4 w-4 text-indigo-600" />,
                    title: 'AI Interview Training',
                    desc: '5-question adaptive sessions across DSA, Full-Stack, System Design & HR.',
                  },
                  {
                    icon: <Briefcase className="h-4 w-4 text-indigo-600" />,
                    title: 'Transparent Placement Matching',
                    desc: 'Real-time CGPA, backlog, and branch eligibility clarity for campus drives.',
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">{item.icon}</div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                      <p className="mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Training Tracks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight">Career-Focused Training Programs</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Every program pairs foundational theory with hands-on repository projects and readiness diagnostics.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {TRACKS.map((track) => (
            <Card key={track.title} className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{track.title}</h3>
                <Badge variant="indigo">{track.level}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
                {track.topics.map((topic) => (
                  <span key={topic} className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{topic}</span>
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Placement Guidance & Institutional Partnership */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid md:grid-cols-3 gap-5">
          <Card className="p-5 space-y-2">
            <Compass className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-semibold">Skill-Gap Diagnostics</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Students receive explainable roadmaps and weekly improvement plans based on assessment and coding scores.
            </p>
          </Card>
          <Card className="p-5 space-y-2">
            <Award className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-semibold">Portfolio &amp; ATS Resume Readiness</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Build ATS-scored resumes alongside verified GitHub project showcases and digital certificates.
            </p>
          </Card>
          <Card className="p-5 space-y-2">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            <h3 className="text-sm font-semibold">Campus Training Collaborations</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Colleges can onboard dedicated multi-tenant workspaces for faculty, HODs, and placement officers.
            </p>
          </Card>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
          <Card className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold">Bring ELQYRA IT Academy to your campus or cohort</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Enroll as a student or connect with our team to schedule institutional technical training.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/register">
                <Button>Get Started</Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline">Institutional Enquiry</Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
