import React from 'react';
import { TrendingUp } from 'lucide-react';
import { ServicePageTemplate } from '../../components/marketing/ServicePageTemplate';

export function DigitalMarketingPage() {
  return (
    <ServicePageTemplate
      config={{
        path: '/services/digital-marketing',
        seoTitle: 'Digital Marketing & SEO Services | ELQYRA Technologies',
        seoDescription:
          'Data-driven SEO, search visibility, social media campaigns, and conversion optimization strategies by ELQYRA Technologies.',
        eyebrow: 'ELQYRA Technologies • Growth & SEO',
        title: 'Digital Marketing',
        subtitle:
          'Search engine optimization, social media growth, content strategy, and conversion-focused campaigns built on measurable analytics.',
        icon: <TrendingUp className="h-4 w-4" />,
        deliverables: [
          {
            title: 'Technical & On-Page SEO',
            description:
              'Keyword architecture, metadata optimization, structured schema markup, sitemaps, and crawl health.',
          },
          {
            title: 'Social Media & Brand Campaigns',
            description:
              'Consistent content calendars, LinkedIn/Instagram positioning, and audience engagement for B2B and EdTech.',
          },
          {
            title: 'Performance Advertising',
            description:
              'Targeted search and social lead-generation funnels aligned with cost-per-acquisition benchmarks.',
          },
          {
            title: 'Conversion Rate Optimization',
            description:
              'Landing page messaging, enquiry form simplification, and funnel drop-off diagnostics.',
          },
          {
            title: 'Content & Thought Leadership',
            description:
              'Product launch copy, case-study storytelling, and educational resources that build organic trust.',
          },
          {
            title: 'Monthly Analytics Reporting',
            description:
              'Clear traffic, ranking, and lead-quality dashboards without vanity metrics.',
          },
        ],
        processSteps: [
          {
            step: '01 / AUDIT',
            title: 'Baseline & Search Audit',
            detail: 'Evaluate current rankings, technical indexing, competitor positioning, and funnel leaks.',
          },
          {
            step: '02 / STRATEGY',
            title: 'Channel & Keyword Plan',
            detail: 'Prioritize high-intent search terms and audience segments aligned with revenue goals.',
          },
          {
            step: '03 / EXECUTION',
            title: 'Campaigns & SEO Rollout',
            detail: 'Publish optimized landing pages, structured data, and targeted campaign creatives.',
          },
          {
            step: '04 / OPTIMIZE',
            title: 'Measure & Refine',
            detail: 'Track conversions and iterate weekly based on real engagement and enquiry data.',
          },
        ],
        capabilities: [
          'Technical SEO',
          'JSON-LD Schema',
          'Google Search Console',
          'Meta & Google Ads',
          'Content Marketing',
          'Funnel Analytics',
        ],
        outcomes: [
          'Clean search-engine accessibility with proper canonicals, sitemaps, and robots rules',
          'Aligned messaging across landing pages, social channels, and enquiry forms',
          'Transparent monthly reporting tied to real qualified leads',
        ],
      }}
    />
  );
}
