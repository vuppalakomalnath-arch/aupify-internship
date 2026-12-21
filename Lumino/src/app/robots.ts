import type { MetadataRoute } from 'next';
import { getEnv } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getEnv().appUrl;
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/courses', '/playground', '/community', '/verify/'],
      disallow: ['/dashboard', '/settings', '/learn', '/instructor', '/admin', '/orders', '/checkout', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
