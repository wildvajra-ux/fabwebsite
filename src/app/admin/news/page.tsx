import { createServerSupabase } from '@/lib/supabase/server';
import { NewsManager, type NewsNoticeRecord } from '@/components/admin/NewsManager';

export const dynamic = 'force-dynamic';

export default async function AdminNewsPage() {
  const supabase = await createServerSupabase();

  const { data: items, error } = await supabase
    .from('news_notices')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          News &amp; Official Notices
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Publish announcements, circulars, press releases, and featured updates for the public website.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Error loading news &amp; notices: {error.message}
        </div>
      ) : (
        <NewsManager initialItems={(items as NewsNoticeRecord[]) || []} />
      )}
    </div>
  );
}
