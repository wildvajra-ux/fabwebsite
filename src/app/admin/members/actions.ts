'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export type MemberStatus =
  | 'registered'
  | 'active'
  | 'suspended'
  | 'resigned'
  | 'deceased';

export async function updateMemberStatusAction(memberId: string, status: MemberStatus) {
  const supabase = await createServerSupabase();

  const { error } = await supabase
    .from('members')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', memberId);

  if (error) return { error: error.message };

  // Keep public BMDB directory visibility synced with active status
  await supabase
    .from('film_professionals')
    .update({ is_published: status === 'active', updated_at: new Date().toISOString() })
    .eq('member_id', memberId);

  revalidatePath('/admin/members');
  revalidatePath('/admin');
  revalidatePath('/membership/directory');
  revalidatePath('/bmdb/professionals');
  return { success: true };
}

export async function activateMemberAction(memberId: string) {
  const supabase = await createServerSupabase();

  const { error } = await supabase
    .from('members')
    .update({
      status: 'active',
      admin_notes: 'Reviewed & Activated by Admin',
      updated_at: new Date().toISOString(),
    })
    .eq('id', memberId);

  if (error) return { error: error.message };

  await supabase
    .from('film_professionals')
    .update({ is_published: true, updated_at: new Date().toISOString() })
    .eq('member_id', memberId);

  revalidatePath('/admin/members');
  revalidatePath('/admin');
  revalidatePath('/membership/directory');
  revalidatePath('/bmdb/professionals');
  return { ok: true };
}

export async function deleteMemberAction(memberId: string) {
  const supabase = await createServerSupabase();

  const { error } = await supabase.from('members').delete().eq('id', memberId);

  if (error) return { error: error.message };

  revalidatePath('/admin/members');
  revalidatePath('/admin');
  revalidatePath('/membership/directory');
  revalidatePath('/bmdb/professionals');
  return { success: true };
}

export async function markMemberReviewedAction(id: string) {
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from('members')
    .update({ admin_notes: 'Reviewed by Admin' })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }
  revalidatePath('/admin/members');
  revalidatePath('/admin');
  return { ok: true };
}
