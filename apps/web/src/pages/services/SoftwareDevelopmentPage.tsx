import React from 'react';
import { Server } from 'lucide-react';
import { ServicePageTemplate } from '../../components/marketing/ServicePageTemplate';

export function SoftwareDevelopmentPage() {
  return (
    <ServicePageTemplate
      config={{
        path: '/services/software-development',
        seoTitle: 'Custom Software Development | ELQYRA Technologies',
        seoDescription:
          'Custom enterprise software, multi-tenant SaaS platforms, ERP/CRM workflows, and secure API backends built by ELQYRA Technologies.',
        eyebrow: 'ELQYRA Technologies • Enterprise Systems',
        title: 'Software Development',
        subtitle:
          'Customized business software, multi-tenant SaaS platforms, and secure API backends designed to automate operations and scale reliably.',
        icon: <Server className="h-4 w-4" />,
        deliverables: [
          {
            title: 'Multi-Tenant SaaS Platforms',
            description:
              'Tenant-isolated architectures with PostgreSQL Row Level Security, RBAC permissions, and subscription controls.',
          },
          {
            title: 'Internal ERP & Workflow Tools',
            description:
              'Custom inventory, billing, academic administration, and operations portals replacing brittle spreadsheets.',
          },
          {
            title: 'AI & Automation Integrations',
            description:
              'Structured LLM workflows, document assistants, and automated reporting integrated behind secure backend APIs.',
          },
          {
            title: 'API Modernization & Microservices',
            description:
              'Clean REST APIs with Zod validation, JWT refresh rotation, rate limiting, and audit logging.',
          },
          {
            title: 'Database Architecture & Migration',
            description:
              'Normalized PostgreSQL schemas, indexing optimization, Prisma ORM migrations, and Redis caching.',
          },
          {
            title: 'Automated Testing & DevOps',
            description:
              'End-to-end integration test suites, Docker Compose environments, and production observability.',
          },
        ],
        processSteps: [
          {
            step: '01 / ARCHITECTURE',
            title: 'Domain & Data Modeling',
            detail: 'Define entities, role permissions, tenant boundaries, and integration contracts.',
          },
          {
            step: '02 / FOUNDATION',
            title: 'Secure Core & Auth',
            detail: 'Implement authentication, RBAC guards, validation, and database migrations.',
          },
          {
            step: '03 / ITERATION',
            title: 'Incremental Module Delivery',
            detail: 'Ship tested features phase by phase with stakeholder verification at each milestone.',
          },
          {
            step: '04 / HARDENING',
            title: 'QA & Production Rollout',
            detail: 'Run automated API tests, security checks, and containerized deployment.',
          },
        ],
        capabilities: [
          'Node.js & TypeScript',
          'Express & Java Spring Boot',
          'PostgreSQL & Prisma',
          'Redis & Queues',
          'Gemini AI APIs',
          'Docker & CI/CD',
        ],
        outcomes: [
          'Strict role-based access control and validated backend inputs on every endpoint',
          'Real database persistence with structured error handling and audit trails',
          'Clear documentation and modular codebases your internal team can extend',
        ],
      }}
    />
  );
}
