import type { MetadataRoute } from 'next';
import { getEnv } from '@/lib/env';
import { readPlatform } from '@/lib/data/platformStore';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getEnv().appUrl;
  const state = await readPlatform();

  const publishedCourses = state.courses
    .filter((c) => c.status === 'published')
    .map((c) => ({
      url: `${baseUrl}/courses/${c.slug}`,
      lastModified: new Date(c.updatedAt),
    }));

  return [
    { url: baseUrl, lastModified: new Date() },
    { url: `${baseUrl}/courses`, lastModified: new Date() },
    { url: `${baseUrl}/playground`, lastModified: new Date() },
    { url: `${baseUrl}/community`, lastModified: new Date() },
    ...publishedCourses,
  ];
}
