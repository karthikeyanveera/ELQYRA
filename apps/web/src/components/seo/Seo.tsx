import React from 'react';
import { Helmet } from 'react-helmet-async';

const SITE_URL = 'https://elqyra.netlify.app';

export const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ELQYRA',
  alternateName: ['ELQYRA Technologies', 'ELQYRA IT Academy'],
  url: SITE_URL,
  description:
    'ELQYRA combines full-cycle technology services (web, software, mobile apps, digital marketing, graphic design) with an AI-powered IT Academy and multi-college placement ecosystem.',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'contact@elqyra.edu',
    availableLanguage: ['English', 'Tamil'],
  },
};

export const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'ELQYRA',
  url: SITE_URL,
};

interface SeoProps {
  title: string;
  description: string;
  path: string;
  includeGlobalSchemas?: boolean;
  structuredData?: Record<string, unknown>;
}

export function Seo({
  title,
  description,
  path,
  includeGlobalSchemas = false,
  structuredData,
}: SeoProps) {
  const canonicalUrl = `${SITE_URL}${path === '/' ? '/' : path}`;
  const fullTitle = title.includes('ELQYRA') ? title : `${title} | ELQYRA`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="ELQYRA" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />

      {includeGlobalSchemas && (
        <script type="application/ld+json">{JSON.stringify(ORGANIZATION_SCHEMA)}</script>
      )}
      {includeGlobalSchemas && (
        <script type="application/ld+json">{JSON.stringify(WEBSITE_SCHEMA)}</script>
      )}
      {structuredData && (
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      )}
    </Helmet>
  );
}
