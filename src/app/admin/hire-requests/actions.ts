'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export async function deleteHireRequestAction(requestId: string) {
  const supabase = await createServerSupabase();

  const { error } = await supabase
    .from('hire_requests')
    .delete()
    .eq('id', requestId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/hire-requests');
  return { ok: true };
}
