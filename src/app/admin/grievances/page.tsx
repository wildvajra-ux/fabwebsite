import { createServerSupabase } from '@/lib/supabase/server';
import {
  GrievancesInbox,
  type GrievanceRecord,
} from '@/components/admin/GrievancesInbox';

export const dynamic = 'force-dynamic';

export default async function AdminGrievancesPage() {
  const supabase = await createServerSupabase();

  const [memberGrievRes, legacyGrievRes] = await Promise.all([
    supabase
      .from('member_grievances')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('grievances')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  const normalized: GrievanceRecord[] = [
    ...(memberGrievRes.data || []).map((g: any) => ({
      id: g.id,
      source_table: 'member_grievances' as const,
      fab_member_id: g.fab_member_id || null,
      full_name: g.full_name,
      cid_number: g.cid_number || null,
      phone: g.phone,
      email: g.email || null,
      grievance_type: g.grievance_type,
      subject: g.subject || g.grievance_type,
      details: g.details,
      status: g.status || 'pending',
      created_at: g.created_at,
    })),
    ...(legacyGrievRes.data || []).map((g: any) => ({
      id: g.id,
      source_table: 'grievances' as const,
      fab_member_id: g.fab_member_id || null,
      full_name: g.complainant_name,
      cid_number: null,
      phone: g.contact_phone,
      email: g.contact_email || null,
      grievance_type: g.grievance_type,
      subject: g.grievance_type,
      details: g.description,
      status: g.status === 'open' ? 'pending' : g.status || 'pending',
      created_at: g.created_at,
    })),
  ].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
          Grievance Redressal Inbox ({normalized.length})
        </h2>
        <p className="text-xs text-zinc-500">
          Review, investigate, and resolve formal member grievances, copyright/royalty disputes, and welfare complaints.
        </p>
      </div>

      <GrievancesInbox initialItems={normalized} />
    </div>
  );
}
