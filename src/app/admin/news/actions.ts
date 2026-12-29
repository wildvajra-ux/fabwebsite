'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabase } from '@/lib/supabase/server';

export interface NewsNoticePayload {
  title: string;
  category: 'News' | 'Notice' | 'Announcement' | 'Press Release';
  summary?: string;
  content: string;
  image_url?: string;
  attachment_url?: string;
  is_featured: boolean;
  is_published: boolean;
  published_at: string;
}

export async function saveNewsNoticeAction(
  payload: NewsNoticePayload,
  id?: string
) {
  const supabase = await createServerSupabase();

  const baseSlug = payload.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = id ? baseSlug : `${baseSlug}-${Date.now().toString().slice(-5)}`;

  if (payload.is_featured) {
    await supabase
      .from('news_notices')
      .update({ is_featured: false })
      .eq('is_featured', true);
  }

  const recordData = {
    title: payload.title.trim(),
    ...(id ? {} : { slug }),
    category: payload.category,
    summary: payload.summary?.trim() || null,
    content: payload.content.trim(),
    image_url: payload.image_url?.trim() || null,
    attachment_url: payload.attachment_url?.trim() || null,
    is_featured: payload.is_featured,
    is_published: payload.is_published,
    published_at: payload.published_at || new Date().toISOString().split('T')[0],
    updated_at: new Date().toISOString(),
  };

  if (id) {
    const { error } = await supabase
      .from('news_notices')
      .update(recordData)
      .eq('id', id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from('news_notices').insert(recordData);
    if (error) return { error: error.message };
  }

  revalidatePath('/admin/news');
  revalidatePath('/');
  revalidatePath('/news');
  return { success: true };
}

function extractStoragePath(publicUrl: string | null) {
  if (!publicUrl || !publicUrl.includes('/storage/v1/object/public/')) {
    return null;
  }
  const afterPublic = publicUrl.split('/storage/v1/object/public/')[1];
  if (!afterPublic) return null;
  const slashIndex = afterPublic.indexOf('/');
  if (slashIndex === -1) return null;

  return {
    bucket: afterPublic.slice(0, slashIndex),
    path: decodeURIComponent(afterPublic.slice(slashIndex + 1)),
  };
}

export async function deleteNewsNoticeAction(id: string) {
  const supabase = await createServerSupabase();

  // 1. Fetch file URLs before deleting the database record
  const { data: existing } = await supabase
    .from('news_notices')
    .select('image_url, attachment_url')
    .eq('id', id)
    .single();

  // 2. Remove associated image & PDF attachment from Supabase Storage
  if (existing) {
    const filesToDelete = [
      extractStoragePath(existing.image_url),
      extractStoragePath(existing.attachment_url),
    ].filter((item): item is { bucket: string; path: string } => item !== null);

    for (const file of filesToDelete) {
      await supabase.storage.from(file.bucket).remove([file.path]);
    }
  }

  // 3. Delete the database row
  const { error } = await supabase.from('news_notices').delete().eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/news');
  revalidatePath('/');
  revalidatePath('/news');
  return { success: true };
}
