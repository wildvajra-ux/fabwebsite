import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'News & Official Announcements',
  description:
    'Latest news, official notices, circulars, and press releases from the Film Association of Bhutan (FAB).',
};

const CATEGORIES = ['All', 'News', 'Notice', 'Announcement', 'Press Release'];

export default async function PublicNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = category && category !== 'All' ? category : 'All';

  const supabase = await createServerSupabase();
  let query = supabase
    .from('news_notices')
    .select('*')
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false });

  if (activeCategory !== 'All') {
    query = query.eq('category', activeCategory);
  }

  const { data: items } = await query;
  const posts = items || [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      {/* Page Header */}
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Circulars, Press Releases &amp; Updates
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          News &amp; Official Announcements
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Stay informed with official circulars, festival calls for entries, and industry updates from the Film Association of Bhutan.
        </p>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            const href = cat === 'All' ? '/news' : `/news?category=${encodeURIComponent(cat)}`;
            return (
              <Link
                key={cat}
                href={href}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  isSelected
                    ? 'bg-[#2C1A12] text-white shadow-xs'
                    : 'bg-[#F3F4F7] text-zinc-700 hover:bg-[#EEF6FF] hover:text-[#2C1A12]'
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      </div>

      {/* News Grid */}
      {posts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
          No published notices found under <strong>{activeCategory}</strong>.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post: any, idx: number) => (
            <ScrollReveal key={post.id} delayMs={(idx % 3) * 60}>
              <article className="fab-card-hover flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
                <div>
                  {post.image_url &&
                    (post.image_url.startsWith('/') ||
                      post.image_url.startsWith('http')) &&
                    !post.image_url.includes('facebook.com/photo') && (
                      <div className="relative h-52 w-full bg-[#2C1A12]">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#2C1A12] px-2.5 py-0.5 font-semibold text-amber-300">
                        {post.category}
                      </span>
                      {post.is_featured && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-[#B45309]">
                          Featured
                        </span>
                      )}
                      <span className="text-zinc-400">{post.published_at}</span>
                    </div>

                    <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase leading-snug text-zinc-900">
                      <Link href={`/news/${post.slug}`} className="hover:text-[#B45309]">
                        {post.title}
                      </Link>
                    </h2>

                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">
                      {post.summary || post.content}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 px-6 py-4">
                  <Link
                    href={`/news/${post.slug}`}
                    className="text-sm font-bold text-[#B45309] hover:underline"
                  >
                    Read Full Details →
                  </Link>
                  {post.attachment_url && (
                    <a
                      href={post.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-[#EEF6FF] px-2.5 py-1 text-xs font-semibold text-[#2C1A12] hover:bg-amber-100"
                    >
                      PDF ↓
                    </a>
                  )}
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
