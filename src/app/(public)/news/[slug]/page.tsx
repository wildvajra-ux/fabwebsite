import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase/server';
import { ShareNoticeBar } from '@/components/public/ShareNoticeBar';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createServerSupabase();
  const { data: post } = await supabase
    .from('news_notices')
    .select('title, summary, content, image_url, published_at, category')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!post) {
    return { title: 'Notice Not Found' };
  }

  const description = post.summary || post.content.slice(0, 160);

  return {
    title: post.title,
    description,
    openGraph: {
      type: 'article',
      publishedTime: post.published_at,
      section: post.category,
      title: post.title,
      description,
      images: post.image_url ? [post.image_url] : ['/logo.png'],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabase();

  const [postRes, recentRes] = await Promise.all([
    supabase
      .from('news_notices')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .single(),
    supabase
      .from('news_notices')
      .select('id, title, slug, category, published_at, is_featured')
      .eq('is_published', true)
      .neq('slug', slug)
      .order('published_at', { ascending: false })
      .limit(6),
  ]);

  const post = postRes.data;
  if (!post) {
    notFound();
  }

  const otherNews = recentRes.data || [];
  const wordCount = post.content.trim().split(/\s+/).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const seoTags = [
    { label: post.category, href: `/news?category=${encodeURIComponent(post.category)}` },
    { label: 'Film Association of Bhutan', href: '/about' },
    { label: 'Official Circulars', href: '/news?category=Notice' },
    { label: 'Bhutan Cinema', href: '/films' },
    { label: 'Member Updates', href: '/membership/directory' },
  ];

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    datePublished: post.published_at,
    articleSection: post.category,
    description: post.summary || post.content.slice(0, 160),
    image: post.image_url ? [post.image_url] : ['https://vercel.app'],
    publisher: {
      '@type': 'Organization',
      name: 'Film Association of Bhutan',
      alternateName: 'འབྲུག་གློག་བརྙན་ཚོགས་པ།',
      logo: {
        '@type': 'ImageObject',
        url: 'https://vercel.app',
      },
    },
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* Breadcrumb Bar */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500"
      >
        <Link href="/" className="hover:text-[#2C1A12]">
          Home
        </Link>
        <span>/</span>
        <Link href="/news" className="hover:text-[#2C1A12]">
          News &amp; Announcements
        </Link>
        <span>/</span>
        <Link
          href={`/news?category=${encodeURIComponent(post.category)}`}
          className="text-[#B45309] hover:underline"
        >
          {post.category}
        </Link>
      </nav>

      {/* Main 12-Column Grid: 8 Cols Article + 4 Cols Sticky Right Sidebar */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Left / Main Article Column */}
        <article className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-[#2C1A12] px-3 py-1 font-bold text-amber-300">
              {post.category}
            </span>
            {post.is_featured && (
              <span className="rounded-full bg-amber-100 px-3 py-1 font-bold text-[#B45309]">
                Featured Notice
              </span>
            )}
            <time dateTime={post.published_at} className="font-medium text-zinc-500">
              Published: {post.published_at}
            </time>
            <span className="text-zinc-300">•</span>
            <span className="font-medium text-zinc-500">{readMinutes} min read</span>
          </div>

          <h1 className="mt-4 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase leading-tight text-[#2C1A12] sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>

          {post.summary && (
            <p className="mt-5 rounded-xl border-l-4 border-[#B45309] bg-[#EEF6FF]/75 p-4 text-sm font-medium leading-relaxed text-zinc-800 sm:p-5 sm:text-base">
              {post.summary}
            </p>
          )}

          <div className="mt-6">
            <ShareNoticeBar title={post.title} />
          </div>

          {/* Cover Photo */}
          {post.image_url &&
            (post.image_url.startsWith('/') || post.image_url.startsWith('http')) &&
            !post.image_url.includes('https://facebook.com') && (
              <figure className="mt-6 overflow-hidden rounded-xl border border-zinc-200 bg-[#2C1A12]">
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="max-h-[600px] w-full object-contain"
                />
              </figure>
            )}

          {/* Article Body */}
          <div className="mt-8 space-y-5 whitespace-pre-line text-base leading-relaxed text-zinc-800 sm:text-[17px]">
            {post.content}
          </div>

          {/* Downloadable Circular / PDF Attachment */}
          {post.attachment_url && (
            <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-amber-300/70 bg-[#F3F4F7] p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  Official Document Attachment
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#2C1A12]">
                  Download the full signed circular or supporting document
                </p>
              </div>
              <a
                href={post.attachment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-lg bg-[#2C1A12] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#B45309]"
              >
                Download Document ↓
              </a>
            </div>
          )}

          {/* Crawlable SEO Topic Tags */}
          <div className="mt-10 border-t border-zinc-200 pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Related Topics &amp; Tags
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {seoTags.map((tag) => (
                <Link
                  key={tag.label}
                  href={tag.href}
                  className="rounded-full border border-zinc-200 bg-[#F9FBFC] px-3.5 py-1.5 text-xs font-semibold text-[#2C1A12] transition hover:border-[#B45309] hover:bg-[#EEF6FF] hover:text-[#B45309]"
                >
                  #{tag.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-zinc-200 pt-6">
            <Link
              href="/news"
              className="text-sm font-bold text-[#2C1A12] hover:text-[#B45309] hover:underline"
            >
              ← Back to All News &amp; Announcements
            </Link>
          </div>
        </article>

        {/* Right Sticky Floating Sidebar (4 Columns) */}
        <aside
          aria-label="More News and Quick Navigation"
          className="space-y-6 lg:sticky lg:top-24 lg:col-span-4"
        >
          {/* Widget 1: Latest News & Notices */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase tracking-tight text-[#2C1A12]">
                More News &amp; Notices
              </h2>
              <Link
                href="/news"
                className="text-xs font-bold text-[#B45309] hover:underline"
              >
                View All →
              </Link>
            </div>

            {otherNews.length === 0 ? (
              <p className="mt-4 text-xs text-zinc-500">
                No other announcements published yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-zinc-100">
                                {otherNews.map((item: any) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold uppercase text-[#B45309]">
                        {item.category}
                      </span>
                      <span className="text-zinc-400">{item.published_at}</span>
                    </div>
                    <Link
                      href={`/news/${item.slug}`}
                      className="mt-1 block font-[family-name:var(--font-oswald)] text-base font-bold uppercase leading-snug text-zinc-900 transition hover:text-[#B45309]"
                    >
                      {item.title}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Widget 2: Browse by Category */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <h2 className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase tracking-tight text-[#2C1A12]">
              Browse Categories
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {['News', 'Notice', 'Announcement', 'Press Release'].map((cat) => (
                <Link
                  key={cat}
                  href={`/news?category=${encodeURIComponent(cat)}`}
                  className="rounded-lg border border-zinc-200 bg-[#F3F4F7] px-3 py-1.5 text-xs font-bold text-[#2C1A12] transition hover:border-[#B45309] hover:bg-[#EEF6FF] hover:text-[#B45309]"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Widget 3: Secretariat & Member Portal Card */}
          <div className="rounded-2xl border border-amber-500/30 bg-[#2C1A12] p-6 text-white shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              FAB Secretariat Services
            </span>
            <h2 className="mt-1 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-white">
              Membership &amp; Official Forms
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-amber-100/80">
              Register or renew your FAB membership, download official TOR documents, or explore certified Bhutanese film professionals.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/membership/apply"
                className="rounded-lg bg-[#B45309] px-4 py-2 text-center text-xs font-bold text-white transition hover:bg-[#D97706]"
              >
                Apply / Renew Membership
              </Link>
              <Link
                href="/downloads"
                className="rounded-lg border border-amber-300/30 bg-white/5 px-4 py-2 text-center text-xs font-semibold text-amber-200 transition hover:bg-white/10"
              >
                Official Downloads
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
