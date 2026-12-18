import React from 'react';
import { Palette } from 'lucide-react';
import { ServicePageTemplate } from '../../components/marketing/ServicePageTemplate';

export function GraphicDesignPage() {
  return (
    <ServicePageTemplate
      config={{
        path: '/services/graphic-design',
        seoTitle: 'Graphic Design, Branding & UI/UX | ELQYRA Technologies',
        seoDescription:
          'Brand identity systems, UI/UX product interfaces, marketing collateral, and design systems crafted by ELQYRA Technologies.',
        eyebrow: 'ELQYRA Technologies • Brand & UI/UX',
        title: 'Graphic Design',
        subtitle:
          'Purposeful brand identity, accessible UI/UX interfaces, and cohesive visual collateral that make technology products clear and memorable.',
        icon: <Palette className="h-4 w-4" />,
        deliverables: [
          {
            title: 'Brand Identity & Logo Systems',
            description:
              'Visual marks, color palettes, typography scales, and brand guidelines built for digital and print clarity.',
          },
          {
            title: 'UI/UX Product Design',
            description:
              'Clean wireframes, interactive prototypes, and component libraries for web and mobile SaaS apps.',
          },
          {
            title: 'Design Systems & Tokens',
            description:
              'Reusable Tailwind-ready button, card, form, and table standards with consistent light and dark themes.',
          },
          {
            title: 'Pitch Decks & Corporate Collateral',
            description:
              'Investor presentations, institutional brochures, and product one-pagers with crisp visual hierarchy.',
          },
          {
            title: 'Social & Campaign Creatives',
            description:
              'Consistent event banners, academy announcements, and social templates aligned with brand standards.',
          },
          {
            title: 'Accessibility & Contrast Review',
            description:
              'Legible typography, WCAG-conscious color pairings, and clean visual spacing across every screen.',
          },
        ],
        processSteps: [
          {
            step: '01 / BRIEF',
            title: 'Brand & Audience Alignment',
            detail: 'Clarify positioning, tone, visual references, and primary use cases.',
          },
          {
            step: '02 / EXPLORE',
            title: 'Concepts & Wireframes',
            detail: 'Develop focused visual directions and user-flow layouts without clutter.',
          },
          {
            step: '03 / REFINE',
            title: 'Design System Polish',
            detail: 'Standardize spacing, typography, states, and responsive breakpoints.',
          },
          {
            step: '04 / HANDOFF',
            title: 'Production Assets',
            detail: 'Deliver clean vector/web assets and developer-ready UI specifications.',
          },
        ],
        capabilities: [
          'Brand Identity',
          'UI/UX Design',
          'Design Systems',
          'Figma Prototyping',
          'Pitch Decks',
          'Marketing Collateral',
        ],
        outcomes: [
          'Consistent visual hierarchy that prioritizes readability and user trust',
          'Seamless light/dark theme parity across web products',
          'Developer-ready assets engineered for direct implementation',
        ],
      }}
    />
  );
}
