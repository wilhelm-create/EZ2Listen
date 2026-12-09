import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@ez2listen/core'],
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/broadcasters',
        destination: '/privacy',
        permanent: true,
      },
      {
        source: '/en',
        destination: '/',
        permanent: true,
      },
      {
        source: '/en/:path*',
        destination: '/:path*',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/embed',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'self' https://ez2stay.com https://*.ez2stay.com https://*.ez2stay.site https: https://localhost:* http://localhost:*",
          },
        ],
      },
      {
        source: '/:path((?!embed).*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
