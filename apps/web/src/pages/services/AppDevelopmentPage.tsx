import React from 'react';
import { Smartphone } from 'lucide-react';
import { ServicePageTemplate } from '../../components/marketing/ServicePageTemplate';

export function AppDevelopmentPage() {
  return (
    <ServicePageTemplate
      config={{
        path: '/services/app-development',
        seoTitle: 'Mobile & App Development | ELQYRA Technologies',
        seoDescription:
          'Modern iOS, Android, and cross-platform mobile applications with offline-ready workflows and real-time backend sync by ELQYRA.',
        eyebrow: 'ELQYRA Technologies • Mobile Engineering',
        title: 'App Development',
        subtitle:
          'Modern cross-platform mobile applications and progressive web apps delivering responsive performance, clean UX, and reliable cloud sync.',
        icon: <Smartphone className="h-4 w-4" />,
        deliverables: [
          {
            title: 'Cross-Platform iOS & Android Apps',
            description:
              'Single-codebase mobile experiences built for smooth navigation, native gestures, and fast startup.',
          },
          {
            title: 'Progressive Web Apps (PWAs)',
            description:
              'Installable, mobile-first web apps that deliver app-like workflows directly through mobile browsers.',
          },
          {
            title: 'Real-Time Notifications & Sync',
            description:
              'Push alerts, live status updates via Socket.IO/WebSockets, and resilient token refresh handling.',
          },
          {
            title: 'Student, Campus & Field Apps',
            description:
              'Role-aware mobile interfaces for attendance, assessments, delivery tracking, and field operations.',
          },
          {
            title: 'Secure Mobile API Integration',
            description:
              'Optimized JSON payloads, pagination, local caching, and safe authentication flows.',
          },
          {
            title: 'Store Readiness & QA',
            description:
              'Cross-device viewport testing, accessibility checks, crash diagnostics, and release packaging.',
          },
        ],
        processSteps: [
          {
            step: '01 / UX FLOWS',
            title: 'Mobile Journey Mapping',
            detail: 'Simplify multi-step workflows for thumb-friendly mobile navigation and quick tasks.',
          },
          {
            step: '02 / PROTOTYPE',
            title: 'Interactive Screens',
            detail: 'Validate navigation hierarchy, form validation, and loading/empty states early.',
          },
          {
            step: '03 / BUILD',
            title: 'App & Backend Sync',
            detail: 'Integrate authentication, notifications, and resilient API error recovery.',
          },
          {
            step: '04 / RELEASE',
            title: 'Device Verification',
            detail: 'Test across mobile and tablet screen sizes prior to store or web rollout.',
          },
        ],
        capabilities: [
          'React Native & Expo',
          'Flutter',
          'Progressive Web Apps',
          'Socket.IO Real-Time',
          'Push Notifications',
          'REST API Sync',
        ],
        outcomes: [
          'Consistent responsive layouts from 360px mobile screens up to tablets',
          'Graceful offline/network error banners and automatic session refresh',
          'Clean handoff with reproducible build and release workflows',
        ],
      }}
    />
  );
}
