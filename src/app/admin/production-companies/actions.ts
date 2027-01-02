'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';
import { validateBhutanPhone, validateEmail } from '@/lib/validation';

export interface ProductionCompanyPayload {
  company_name: string;
  owner_member_id: string | null;
  bicma_license_no: string;
  office_dzongkhag: string;
  office_address: string;
  contact_phone: string;
  contact_email: string;
  logo_url: string;
  is_active: boolean;
}

export async function saveProductionCompanyAction(
  payload: ProductionCompanyPayload,
  companyId?: string
) {
  const supabase = await createServerSupabase();

  if (!payload.company_name.trim()) {
    return { error: 'Production company name is required.' };
  }

  if (payload.contact_phone.trim()) {
    const phoneErr = validateBhutanPhone(payload.contact_phone);
    if (phoneErr) return { error: phoneErr };
  }

  if (payload.contact_email.trim()) {
    const emailErr = validateEmail(payload.contact_email);
    if (emailErr) return { error: emailErr };
  }

  const record = {
    company_name: payload.company_name.trim(),
    owner_member_id: payload.owner_member_id || null,
    bicma_license_no: payload.bicma_license_no.trim() || null,
    office_dzongkhag: payload.office_dzongkhag.trim() || null,
    office_address: payload.office_address.trim() || null,
    contact_phone: payload.contact_phone.trim() || null,
    contact_email: payload.contact_email.trim() || null,
    logo_url: payload.logo_url.trim() || null,
    is_active: Boolean(payload.is_active),
    updated_at: new Date().toISOString(),
  };

  let targetCompanyId = companyId;

  if (companyId) {
    const { error } = await supabase
      .from('production_companies')
      .update(record)
      .eq('id', companyId);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from('production_companies')
      .insert(record)
      .select('id')
      .single();
    if (error || !data) {
      return { error: error?.message || 'Failed to create production company.' };
    }
    targetCompanyId = data.id;
  }

  // Sync producer/owner link back to members.production_company_id
  if (targetCompanyId) {
    // Clear any previous member pointing to this company if owner changed
    await supabase
      .from('members')
      .update({ production_company_id: null })
      .eq('production_company_id', targetCompanyId);

    if (payload.owner_member_id) {
      await supabase
        .from('members')
        .update({ production_company_id: targetCompanyId })
        .eq('id', payload.owner_member_id);
    }
  }

  revalidatePath('/admin/production-companies');
  revalidatePath('/admin/members');
  revalidatePath('/admin/films');
  return { ok: true };
}

export async function deleteProductionCompanyAction(companyId: string) {
  const supabase = await createServerSupabase();

  await supabase
    .from('members')
    .update({ production_company_id: null })
    .eq('production_company_id', companyId);

  const { error } = await supabase
    .from('production_companies')
    .delete()
    .eq('id', companyId);

  if (error) return { error: error.message };

  revalidatePath('/admin/production-companies');
  revalidatePath('/admin/members');
  revalidatePath('/admin/films');
  return { ok: true };
}
