import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Public pages (home, live map, privacy, terms) are open to search and AI crawlers so the
// product can be found and cited. Account areas, auth callbacks and the live-data API are not.
const DISALLOW = ['/dashboard', '/alerts', '/settings', '/onboarding', '/auth/', '/api/'];
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Bytespider',
  'meta-externalagent',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      { userAgent: AI_BOTS, allow: '/', disallow: DISALLOW },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
