import type { MetadataRoute } from 'next';
import { createServerSupabase } from '@/lib/supabase/server';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createServerSupabase();

  const [filmsRes, prosRes, newsRes] = await Promise.all([
    supabase.from('films').select('slug, updated_at'),
    supabase
      .from('film_professionals')
      .select('slug, updated_at')
      .eq('is_published', true),
    supabase
      .from('news_notices')
      .select('slug, updated_at')
      .eq('is_published', true),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/films`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/professionals`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/theatres`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/news`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/awards`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
  ];

  const filmRoutes = (filmsRes.data || [])
    .filter((f) => f.slug)
    .map((f) => ({
      url: `${SITE_URL}/films/${f.slug}`,
      lastModified: f.updated_at ? new Date(f.updated_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  const proRoutes = (prosRes.data || [])
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${SITE_URL}/professionals/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));

  const newsRoutes = (newsRes.data || [])
    .filter((n) => n.slug)
    .map((n) => ({
      url: `${SITE_URL}/news/${n.slug}`,
      lastModified: n.updated_at ? new Date(n.updated_at) : new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...filmRoutes, ...proRoutes, ...newsRoutes];
}
