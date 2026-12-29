import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';
import { ScrollReveal } from '@/components/public/ScrollReveal';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Official Downloads, Forms & Circulars — Film Association of Bhutan',
  description:
    'Download official membership forms, Terms of Reference (TOR), National Film Awards guidelines, and signed circulars from the Film Association of Bhutan.',
};

export default async function DownloadsPage() {
  const supabase = await createServerSupabase();

  // Automatically pulls any published news/notices that have an attached PDF/document
  const { data: attachedDocs } = await supabase
    .from('news_notices')
    .select('id, title, slug, category, summary, attachment_url, published_at')
    .eq('is_published', true)
    .not('attachment_url', 'is', null)
    .order('published_at', { ascending: false });

  const docs = attachedDocs || [];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <div className="border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Secretariat Resource Center
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Downloads &amp; Official Documents
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Access official FAB circulars, membership guidelines, Terms of Reference (TOR), and downloadable forms.
        </p>
      </div>

      {/* Dynamic Uploaded Documents from Admin */}
      <section aria-labelledby="docs-heading" className="mt-8">
        <h2
          id="docs-heading"
          className="font-[family-name:var(--font-oswald)] text-2xl font-bold uppercase text-[#2C1A12]"
        >
          Published Circulars &amp; Attachments ({docs.length})
        </h2>

        {docs.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <p className="text-sm text-zinc-600">
              Any PDF circular, form, or official document uploaded in{' '}
              <strong className="text-zinc-800">News &amp; Notices</strong> inside the Admin Portal will automatically appear here for public download.
            </p>
            <Link
              href="/membership/guide"
              className="mt-4 inline-block text-sm font-bold text-[#B45309] hover:underline"
            >
              View Membership Guide &amp; TOR →
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((doc: any, idx: number) => (
              <ScrollReveal key={doc.id} delayMs={(idx % 3) * 50}>
                <div className="fab-card-hover flex h-full flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-[#EEF6FF] px-2.5 py-0.5 font-bold text-[#2C1A12]">
                        {doc.category}
                      </span>
                      <span className="text-zinc-400">{doc.published_at}</span>
                    </div>

                    <h3 className="mt-3 font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-zinc-900">
                      {doc.title}
                    </h3>

                    {doc.summary && (
                      <p className="mt-2 line-clamp-2 text-sm text-zinc-600">
                        {doc.summary}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
                    <Link
                      href={`/news/${doc.slug}`}
                      className="text-xs font-bold text-zinc-600 hover:text-[#2C1A12]"
                    >
                      View Notice
                    </Link>
                    <a
                      href={doc.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-[#2C1A12] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#B45309]"
                    >
                      Download PDF ↓
                    </a>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
