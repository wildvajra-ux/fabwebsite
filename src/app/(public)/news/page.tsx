import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'News & Official Announcements — Film Association of Bhutan',
  description:
    'Latest news, official notices, circulars, National Film Awards updates, and press releases from the Film Association of Bhutan (FAB).',
};

const CATEGORIES = ['All', 'News', 'Notice', 'Announcement', 'Press Release'];

function getCategoryStyle(category: string) {
  switch (category) {
    case 'Announcement':
      return 'bg-amber-100 text-[#9A3412] ring-1 ring-amber-300/70';
    case 'Press Release':
      return 'bg-red-100 text-[#991B1B] ring-1 ring-red-300/70';
    case 'Notice':
      return 'bg-blue-100 text-[#1E40AF] ring-1 ring-blue-300/70';
    default:
      return 'bg-emerald-100 text-[#065F46] ring-1 ring-emerald-300/70';
  }
}

function hasValidImage(url?: string | null) {
  return Boolean(
    url &&
      (url.startsWith('/') || url.startsWith('http')) &&
      !url.includes('facebook.com/photo')
  );
}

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

  const showLeadBanner = activeCategory === 'All' && posts.length > 1;
  const leadPost = showLeadBanner ? posts[0] : null;
  const gridPosts = showLeadBanner ? posts.slice(1) : posts;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'News & Official Announcements — Film Association of Bhutan',
    description:
      'Official circulars, festival calls for entries, and press releases from the Film Association of Bhutan.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: posts.slice(0, 10).map((post: any, idx: number) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `https://filmassociation.bt{post.slug}`,
        name: post.title,
      })),
    },
  };
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Page Header with Clean Editorial Underline Tabs (No Pills) */}
      <div className="border-b border-zinc-200">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-semibold text-zinc-500"
          >
            <Link href="/" className="hover:text-[#2C1A12]">
              Home
            </Link>
            <span>/</span>
            <span className="font-bold uppercase tracking-wider text-[#B45309]">
              Circulars, Press Releases &amp; Updates
            </span>
          </nav>

          <Link
            href="/downloads"
            className="text-xs font-semibold text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-[#B45309]"
          >
            Official Forms &amp; Downloads &rarr;
          </Link>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
              News &amp; Official Announcements
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs text-zinc-600 sm:text-base">
              Stay informed with official circulars, festival calls for entries, and industry updates from the Film Association of Bhutan.
            </p>
          </div>

          <span className="self-start font-mono text-xs font-semibold text-zinc-500 sm:self-end">
            Showing {posts.length} {posts.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {/* Sleek Newspaper Underline Tab Bar */}
        <nav
          aria-label="Filter News by Category"
          className="-mb-px mt-6 flex items-center gap-6 overflow-x-auto"
        >
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            const href =
              cat === 'All' ? '/news' : `/news?category=${encodeURIComponent(cat)}`;
            return (
              <Link
                key={cat}
                href={href}
                className={`whitespace-nowrap border-b-2 pb-3 text-xs font-bold uppercase tracking-wider transition sm:text-sm ${
                  isSelected
                    ? 'border-[#B45309] text-[#2C1A12]'
                    : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-[#2C1A12]'
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Empty State */}
      {posts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
          No published notices found under <strong>{activeCategory}</strong>.
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Featured Editorial Lead Story */}
          {leadPost && (
            <ScrollReveal>
              <article className="fab-card-hover group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs lg:grid lg:grid-cols-12">
                <div className="relative min-h-[240px] bg-gradient-to-br from-[#2C1A12] via-[#3E2418] to-[#1E110B] sm:min-h-[300px] lg:col-span-6">
                  {hasValidImage(leadPost.image_url) ? (
                    <img
                      src={leadPost.image_url}
                      alt={leadPost.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-103"
                    />
                  ) : (
                    <div className="flex h-full min-h-[240px] flex-col items-center justify-center p-8 text-center">
                      <div className="relative h-14 w-14 overflow-hidden rounded-full border border-amber-400/40 bg-white p-1">
                        <Image
                          src="/logo.png"
                          alt="FAB Crest"
                          fill
                          sizes="56px"
                          className="object-contain"
                        />
                      </div>
                      <span className="mt-3 font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-widest text-amber-300">
                        Official Secretariat Notice
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${getCategoryStyle(
                          leadPost.category
                        )}`}
                      >
                        {leadPost.category}
                      </span>
                      {leadPost.is_featured && (
                        <span className="rounded-md bg-[#2C1A12] px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                          Featured Lead
                        </span>
                      )}
                      <span className="font-mono text-zinc-400">
                        {leadPost.published_at}
                      </span>
                    </div>

                    <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase leading-tight text-[#2C1A12] sm:text-3xl">
                      <Link
                        href={`/news/${leadPost.slug}`}
                        className="transition group-hover:text-[#B45309]"
                      >
                        {leadPost.title}
                      </Link>
                    </h2>

                    <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-zinc-600">
                      {leadPost.summary || leadPost.content}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
                    <Link
                      href={`/news/${leadPost.slug}`}
                      className="text-sm font-bold text-[#B45309] transition hover:text-[#78350F]"
                    >
                      Read Full Announcement &rarr;
                    </Link>

                    {leadPost.attachment_url && (
                      <a
                        href={leadPost.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-[#2C1A12] px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-[#B45309] hover:text-white"
                      >
                        Download PDF &darr;
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </ScrollReveal>
          )}

          {/* Uniform 3-Column News Grid */}
          {gridPosts.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post: any, idx: number) => (
                <ScrollReveal key={post.id} delayMs={(idx % 3) * 60}>
                  <article className="fab-card-hover group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs transition hover:border-amber-400/70 hover:shadow-md">
                    <div>
                      {/* Uniform Top Visual Header (Image OR Branded Crest Banner) */}
                      <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-[#2C1A12] via-[#3E2418] to-[#1E110B]">
                        {hasValidImage(post.image_url) ? (
                          <img
                            src={post.image_url}
                            alt={post.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                            <div className="relative h-11 w-11 overflow-hidden rounded-full border border-amber-400/40 bg-white p-0.5">
                              <Image
                                src="/logo.png"
                                alt="Film Association of Bhutan"
                                fill
                                sizes="44px"
                                className="object-contain"
                              />
                            </div>
                            <span className="mt-2.5 font-[family-name:var(--font-oswald)] text-xs font-bold uppercase tracking-widest text-amber-300/90">
                              FAB Official {post.category}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${getCategoryStyle(
                              post.category
                            )}`}
                          >
                            {post.category}
                          </span>
                          {post.is_featured && (
                            <span className="rounded-md bg-[#2C1A12] px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                              Featured
                            </span>
                          )}
                          <span className="font-mono text-zinc-400">
                            {post.published_at}
                          </span>
                        </div>

                        <h2 className="mt-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase leading-snug text-zinc-900">
                          <Link
                            href={`/news/${post.slug}`}
                            className="transition group-hover:text-[#B45309]"
                          >
                            {post.title}
                          </Link>
                        </h2>

                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">
                          {post.summary || post.content}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-3.5 sm:px-6">
                      <Link
                        href={`/news/${post.slug}`}
                        className="text-xs font-bold text-[#B45309] transition hover:text-[#78350F] sm:text-sm"
                      >
                        Read Full Details &rarr;
                      </Link>
                      {post.attachment_url && (
                        <a
                          href={post.attachment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md bg-[#EEF6FF] px-2.5 py-1 text-xs font-semibold text-[#2C1A12] transition hover:bg-amber-100"
                        >
                          PDF &darr;
                        </a>
                      )}
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
