'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export interface HireRequestPayload {
  professional_id: string;
  professional_name: string;
  client_name: string;
  organization_name: string | null;
  client_email: string;
  client_phone: string | null;
  project_type: string;
  project_details: string;
}

export async function submitHireRequestAction(payload: HireRequestPayload) {
  const supabase = await createServerSupabase();

  const orgPrefix = payload.organization_name?.trim()
    ? `[${payload.organization_name.trim()}] `
    : '';

  const { error } = await supabase.from('hire_requests').insert({
    professional_id: payload.professional_id,
    professional_name: payload.professional_name,
    client_name: payload.client_name.trim(),
    organization_name: payload.organization_name?.trim() || null,
    client_email: payload.client_email.trim(),
    client_phone: payload.client_phone?.trim() || null,
    project_type: payload.project_type,
    project_details: payload.project_details.trim(),
    message: `${orgPrefix}${payload.project_details.trim()}`,
    status: 'pending',
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/hire-requests');
  return { ok: true };
}
