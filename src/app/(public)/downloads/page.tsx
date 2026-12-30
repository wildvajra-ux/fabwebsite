import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabase } from '@/lib/supabase/server';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Official Downloads, Forms & Circulars — Film Association of Bhutan',
  description:
    'Download official Articles of Association, Strategic Plan, membership forms, Terms of Reference (TOR), and signed circulars from the Film Association of Bhutan.',
};

interface CoreDocument {
  id: string;
  refCode: string;
  title: string;
  category:
    | 'Governance & Constitutional Charters'
    | 'Strategic Plans & Roadmaps'
    | 'Membership Forms & Terms of Reference';
  summary: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX';
  fileSize: string;
  updatedAt: string;
}

const CORE_DOCUMENTS: CoreDocument[] = [
  {
    id: 'article-of-association-2027',
    refCode: 'FAB-GOV-01',
    title: 'Articles of Association (2027)',
    category: 'Governance & Constitutional Charters',
    summary:
      'Foundational constitutional charter, governance framework, and organizational rules of FAB.',
    fileName: 'Article of association 2027.pdf',
    fileType: 'PDF',
    fileSize: '480 KB',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'fab-strategic-plan-2027-2029',
    refCode: 'FAB-STR-01',
    title: 'FAB Strategic Plan (2027 – 2029)',
    category: 'Strategic Plans & Roadmaps',
    summary:
      'Three-year roadmap for Bhutanese cinema, digital exhibition infrastructure, and talent welfare.',
    fileName: 'FAB Strategic Plan 2027–2029_v2.pdf',
    fileType: 'PDF',
    fileSize: '635 KB',
    updatedAt: '25 Nov 2026',
  },
  {
    id: 'membership-registration-form',
    refCode: 'FAB-MEM-01',
    title: 'Membership Registration Form',
    category: 'Membership Forms & Terms of Reference',
    summary:
      'Official application form for directors, actors, technicians, and production houses.',
    fileName: 'Membership Registration Form.docx',
    fileType: 'DOCX',
    fileSize: '86 KB',
    updatedAt: '30 Dec 2026',
  },
  {
    id: 'tor-members-draft',
    refCode: 'FAB-MEM-02',
    title: 'Terms of Reference (TOR) for Members (Draft)',
    category: 'Membership Forms & Terms of Reference',
    summary:
      'Draft guidelines outlining rights, professional code of conduct, and obligations for members.',
    fileName: 'TOR members (Draft).pdf',
    fileType: 'PDF',
    fileSize: '280 KB',
    updatedAt: '30 Dec 2026',
  },
];

const CATEGORIES: CoreDocument['category'][] = [
  'Governance & Constitutional Charters',
  'Strategic Plans & Roadmaps',
  'Membership Forms & Terms of Reference',
];

function DocumentMiniCard({ fileType }: { fileType: 'PDF' | 'DOCX' }) {
  const isPdf = fileType === 'PDF';

  return (
    <div
      aria-hidden="true"
      className="relative flex h-12 w-10 shrink-0 flex-col justify-between overflow-hidden rounded-md border border-zinc-300/90 bg-white shadow-2xs"
    >
      {/* Top Color Header Bar */}
      <div
        className={`h-1.5 w-full ${isPdf ? 'bg-[#B91C1C]' : 'bg-[#1D4ED8]'}`}
      />
      {/* Simulated Document Text Lines */}
      <div className="space-y-1 px-1.5 pt-1">
        <div className="h-0.5 w-full rounded bg-zinc-300" />
        <div className="h-0.5 w-4/5 rounded bg-zinc-200" />
        <div className="h-0.5 w-3/5 rounded bg-zinc-200" />
      </div>
      {/* Bottom Format Badge */}
      <div
        className={`py-0.5 text-center text-[8px] font-black tracking-wider text-white ${
          isPdf ? 'bg-[#B91C1C]' : 'bg-[#1D4ED8]'
        }`}
      >
        {fileType}
      </div>
    </div>
  );
}
export default async function DownloadsPage() {
  const supabase = await createServerSupabase();

  const { data: attachedDocs } = await supabase
    .from('news_notices')
    .select('id, title, slug, category, summary, attachment_url, published_at')
    .eq('is_published', true)
    .not('attachment_url', 'is', null)
    .order('published_at', { ascending: false });

  const docs = attachedDocs || [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Downloads & Official Documents — Film Association of Bhutan',
    description:
      'Official governance charters, strategic plans, membership registration forms, and Terms of Reference of the Film Association of Bhutan.',
    publisher: {
      '@type': 'Organization',
      name: 'Film Association of Bhutan',
    },
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Page Header */}
      <div className="animate-page-enter border-b border-zinc-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
          Secretariat Resource Center
        </span>
        <h1 className="mt-1 font-[family-name:var(--font-oswald)] text-3xl font-bold uppercase tracking-tight text-[#2C1A12] sm:text-5xl">
          Downloads &amp; Official Documents
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600 sm:text-base">
          Categorical registry of official FAB governance charters, strategic plans, membership guidelines, Terms of Reference (TOR), and downloadable forms.
        </p>
      </div>

      {/* Section 1: Categorical Compact Excel-Style Document Ledger */}
      <section aria-labelledby="core-docs-heading" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="core-docs-heading"
            className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12] sm:text-2xl"
          >
            Official Document Registry ({CORE_DOCUMENTS.length})
          </h2>
          <span className="text-xs font-medium text-zinc-500">
            Preview PDFs online or download directly
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-2xs">
          {/* Desktop Spreadsheet Column Header */}
          <div className="hidden border-b border-zinc-300 bg-[#2C1A12] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 lg:grid lg:grid-cols-12 lg:items-center lg:gap-4">
            <div className="col-span-1">Ref #</div>
            <div className="col-span-6">Document Title &amp; Description</div>
            <div className="col-span-1 text-center">Format</div>
            <div className="col-span-1 text-right">Size</div>
            <div className="col-span-1 text-right">Updated</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {/* Grouped by Category */}
          {CATEGORIES.map((category) => {
            const categoryDocs = CORE_DOCUMENTS.filter(
              (doc) => doc.category === category
            );

            return (
              <div key={category} className="border-b border-zinc-200 last:border-b-0">
                {/* Category Sub-header Band */}
                <div className="flex items-center justify-between border-b border-zinc-200 bg-[#F5F0EB] px-4 py-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#78350F]">
                    {category}
                  </span>
                  <span className="rounded bg-amber-900/10 px-2 py-0.5 text-[10px] font-bold text-[#78350F]">
                    {categoryDocs.length}{' '}
                    {categoryDocs.length === 1 ? 'File' : 'Files'}
                  </span>
                </div>

                {/* Compact Rows */}
                <div className="divide-y divide-zinc-200">
                  {categoryDocs.map((doc) => {
                    const fileHref = encodeURI(`/downloads/${doc.fileName}`);
                    const isPdf = doc.fileType === 'PDF';

                    return (
                      <article
                        key={doc.id}
                        className="group flex flex-col gap-3 px-4 py-3 transition duration-200 hover:bg-amber-50/60 lg:grid lg:grid-cols-12 lg:items-center lg:gap-4"
                      >
                        <div className="hidden font-mono text-[11px] font-semibold text-zinc-500 lg:col-span-1 lg:block">
                          {doc.refCode}
                        </div>

                        <div className="flex items-start gap-3.5 lg:col-span-6 lg:items-center">
                          <div className="transition-transform duration-200 group-hover:scale-105">
                            <DocumentMiniCard fileType={doc.fileType} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[10px] font-bold text-zinc-400 lg:hidden">
                                {doc.refCode}
                              </span>
                              <h3 className="text-sm font-bold text-zinc-900 transition-colors group-hover:text-[#9A3412]">
                                {doc.title}
                              </h3>
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-xs text-zinc-600 lg:line-clamp-1">
                              {doc.summary}
                            </p>
                          </div>
                        </div>

                        <div className="hidden text-center lg:col-span-1 lg:block">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-[10px] font-extrabold ${
                              isPdf
                                ? 'border border-red-200 bg-red-50 text-red-700'
                                : 'border border-blue-200 bg-blue-50 text-blue-700'
                            }`}
                          >
                            {doc.fileType}
                          </span>
                        </div>

                        <div className="hidden text-right font-mono text-xs text-zinc-600 tabular-nums lg:col-span-1 lg:block">
                          {doc.fileSize}
                        </div>

                        <div className="hidden text-right font-mono text-xs text-zinc-500 tabular-nums lg:col-span-1 lg:block">
                          {doc.updatedAt}
                        </div>

                        <div className="flex items-center justify-between border-t border-zinc-100 pt-2.5 lg:col-span-2 lg:justify-end lg:border-t-0 lg:pt-0">
                          <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500 lg:hidden">
                            <span>{doc.fileSize}</span>
                            <span>&bull;</span>
                            <span>{doc.updatedAt}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            {isPdf && (
                              <a
                                href={fileHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-900"
                              >
                                Preview
                              </a>
                            )}
                            <a
                              href={fileHref}
                              download={doc.fileName}
                              className="inline-flex items-center gap-1 rounded bg-[#2C1A12] px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-[#B45309] hover:text-white active:scale-95"
                            >
                              <span>Download</span>
                              <span aria-hidden="true">&darr;</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      {/* Section 2: Dynamic Published Circulars from Admin */}
      <section aria-labelledby="docs-heading" className="mt-12">
        <h2
          id="docs-heading"
          className="font-[family-name:var(--font-oswald)] text-xl font-bold uppercase text-[#2C1A12] sm:text-2xl"
        >
          Published Circulars &amp; Attachments ({docs.length})
        </h2>

        {docs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center">
            <p className="text-sm text-zinc-600">
              Any PDF circular, form, or official document uploaded in{' '}
              <strong className="text-zinc-800">News &amp; Notices</strong> inside the Admin Portal will automatically appear here for public download.
            </p>
            <Link
              href="/membership/guide"
              className="mt-3 inline-block text-xs font-bold text-[#B45309] hover:underline"
            >
              View Membership Guide &amp; TOR &rarr;
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-2xs">
            <div className="divide-y divide-zinc-200">
              {docs.map((doc: any) => (
                <article
                  key={doc.id}
                  className="group flex flex-col justify-between gap-3 px-4 py-3 transition duration-200 hover:bg-amber-50/60 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5 sm:items-center">
                    <div className="transition-transform duration-200 group-hover:scale-105">
                      <DocumentMiniCard fileType="PDF" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded bg-[#EEF6FF] px-2 py-0.5 text-[10px] font-bold text-[#2C1A12]">
                          {doc.category}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-400">
                          {doc.published_at}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-zinc-900 group-hover:text-[#9A3412]">
                        {doc.title}
                      </h3>
                      {doc.summary && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-zinc-600">
                          {doc.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-zinc-100 pt-2 sm:border-t-0 sm:pt-0">
                    <Link
                      href={`/news/${doc.slug}`}
                      className="rounded border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-900"
                    >
                      Notice
                    </Link>
                    <a
                      href={doc.attachment_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded bg-[#2C1A12] px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-[#B45309] hover:text-white active:scale-95"
                    >
                      <span>Download PDF</span>
                      <span aria-hidden="true">&darr;</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
