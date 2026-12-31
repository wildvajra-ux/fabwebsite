import { createServerSupabase } from '@/lib/supabase/server';
import { DeleteHireRequestButton } from '@/components/admin/DeleteHireRequestButton';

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
            <div key={r.id} className="rounded-xl border border-zinc-200 bg-white p-4 text-xs shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-zinc-900">
                  {r.client_name}
                  {r.organization_name ? ` (${r.organization_name})` : ''} &rarr;{' '}
                  <span className="text-amber-800">{r.professional_name || 'Talent Inquiry'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {r.created_at && (
                    <span className="text-[11px] text-zinc-400">
                      {new Date(r.created_at).toLocaleDateString('en-GB')}
                    </span>
                  )}
                  <DeleteHireRequestButton
                    requestId={r.id}
                    clientName={r.client_name || 'this client'}
                  />
                </div>
              </div>
              <div className="mt-1 text-zinc-600">
                {r.project_type} • {r.client_phone || 'No phone'} • {r.client_email}
              </div>
              {(r.project_details || r.message) && (
                <p className="mt-2 whitespace-pre-line rounded-lg bg-zinc-50 p-2.5 text-zinc-700">
                  {r.project_details || r.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
