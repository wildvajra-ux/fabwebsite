import { createServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function HireRequestsPage() {
  const supabase = await createServerSupabase();
  const { data: requests } = await supabase
    .from('hire_requests')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-4">
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-xl font-bold text-zinc-900">Hire Requests</h2>
        <p className="text-xs text-zinc-500">Incoming booking inquiries for FAB film professionals.</p>
      </div>

      {!requests?.length ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-xs text-zinc-500">
          No hire requests received yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {requests.map((r) => (
            <div key={r.id} className="rounded-xl border border-zinc-200 bg-white p-4 text-xs">
              <div className="font-bold text-zinc-900">{r.client_name} → {r.professional_name}</div>
              <div className="mt-1 text-zinc-600">{r.project_type} • {r.client_phone} • {r.client_email}</div>
              {r.message && <p className="mt-2 text-zinc-700">{r.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
