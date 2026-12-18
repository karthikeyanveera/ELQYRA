import React from 'react';
import { Globe } from 'lucide-react';
import { ServicePageTemplate } from '../../components/marketing/ServicePageTemplate';

export function WebsiteDevelopmentPage() {
  return (
    <ServicePageTemplate
      config={{
        path: '/services/website-development',
        seoTitle: 'Website Development Services | ELQYRA Technologies',
        seoDescription:
          'Responsive business websites, high-converting landing pages, and full-stack web applications engineered by ELQYRA Technologies.',
        eyebrow: 'ELQYRA Technologies • Web Engineering',
        title: 'Website Development',
        subtitle:
          'Fast, accessible, SEO-ready corporate websites and interactive React/TypeScript web applications engineered for desktop, tablet, and mobile.',
        icon: <Globe className="h-4 w-4" />,
        deliverables: [
          {
            title: 'Corporate & Institutional Websites',
            description:
              'Clean multi-page company, startup, and college websites designed around clear information hierarchy and brand credibility.',
          },
          {
            title: 'Custom React Web Applications',
            description:
              'Single-page applications with role-based dashboards, real-time API integration, and strong TypeScript safety.',
          },
          {
            title: 'Technical SEO & Core Web Vitals',
            description:
              'Semantic HTML, canonical URLs, structured JSON-LD metadata, sitemap generation, and fast asset bundling.',
          },
          {
            title: 'CMS & Content Workflows',
            description:
              'Structured editorial publishing, service catalogs, and dynamic enquiry capture wired directly to your database.',
          },
          {
            title: 'E-Commerce & Booking Portals',
            description:
              'Secure checkout flows, catalog filtering, and customer account portals built with responsive Tailwind UI.',
          },
          {
            title: 'Maintenance & Hosting Setup',
            description:
              'Automated CI/CD pipelines, Netlify/Cloudflare/Docker deployment, uptime monitoring, and ongoing enhancements.',
          },
        ],
        processSteps: [
          {
            step: '01 / DISCOVERY',
            title: 'Information Architecture',
            detail: 'Audit business goals, audience journeys, sitemap structure, and content requirements.',
          },
          {
            step: '02 / DESIGN',
            title: 'Responsive UI Systems',
            detail: 'Create clean, mobile-first layouts with accessible contrast and clear typography.',
          },
          {
            step: '03 / ENGINEERING',
            title: 'Frontend & API Integration',
            detail: 'Build modular React + TypeScript components connected to secure REST endpoints.',
          },
          {
            step: '04 / LAUNCH',
            title: 'SEO & Performance QA',
            detail: 'Verify responsive breakpoints, metadata, sitemap/robots, and production bundle speed.',
          },
        ],
        capabilities: [
          'React & TypeScript',
          'Next.js / Vite',
          'Tailwind CSS',
          'REST & GraphQL APIs',
          'Technical SEO',
          'Netlify & Cloud Hosting',
        ],
        outcomes: [
          'Clean mobile-first responsiveness across phone, tablet, and desktop viewports',
          'Structured SEO metadata, canonical tags, and crawlable sitemaps out of the box',
          'Maintainable component architecture with zero proprietary lock-in',
        ],
      }}
    />
  );
}
