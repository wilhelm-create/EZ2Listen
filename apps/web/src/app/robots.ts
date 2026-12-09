import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/download', '/broadcasters', '/privacy', '/embed', '/llms.txt'],
        disallow: ['/api/'],
      },
    ],
    sitemap: 'https://ez2listen.com/sitemap.xml',
    host: 'https://ez2listen.com',
  };
}
