import type { MetadataRoute } from 'next';
import { NON_DEFAULT_LOCALES, SITE_BASE_URL } from '../lib/i18n/locales';

const AI_AND_SEARCH_USER_AGENTS = [
  'Googlebot',
  'Bingbot',
  'Applebot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'PerplexityBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Google-Extended',
  'Applebot-Extended',
  '*',
] as const;

const ALLOWED_PATHS = [
  '/',
  '/download',
  '/privacy',
  ...NON_DEFAULT_LOCALES.map((locale) => `/${locale}`),
  '/llms.txt',
  '/llms-full.txt',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: AI_AND_SEARCH_USER_AGENTS.map((userAgent) => ({
      userAgent,
      allow: [...ALLOWED_PATHS],
      disallow: ['/api/'],
    })),
    sitemap: `${SITE_BASE_URL}/sitemap.xml`,
    host: SITE_BASE_URL,
  };
}
