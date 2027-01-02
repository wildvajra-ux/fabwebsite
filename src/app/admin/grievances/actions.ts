'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export async function updateGrievanceStatusAction(
  id: string,
  sourceTable: 'member_grievances' | 'grievances',
  nextStatus: string
) {
  const supabase = await createServerSupabase();

  const { error } = await supabase
    .from(sourceTable)
    .update({ status: nextStatus })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/grievances');
  revalidatePath('/admin');
  return { ok: true };
}

export async function deleteGrievanceAction(
  id: string,
  sourceTable: 'member_grievances' | 'grievances'
) {
  const supabase = await createServerSupabase();

  const { error } = await supabase.from(sourceTable).delete().eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/grievances');
  revalidatePath('/admin');
  return { ok: true };
}
