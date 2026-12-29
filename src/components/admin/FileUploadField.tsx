'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface Props {
  label: string;
  // In src/components/admin/FileUploadField.tsx, update the folder type on line 8:
folder: 'members' | 'mandates' | 'receipts' | 'posters' | 'awards' | 'news';

  accept: string;
  value: string;
  onUploaded: (url: string) => void;
  hint?: string;
}

export function FileUploadField({
  label,
  folder,
  accept,
  value,
  onUploaded,
  hint,
}: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop();
      const fileName = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('fab-uploads')
        .upload(fileName, file, { upsert: true });

      if (uploadErr) throw uploadErr;

      const { data } = supabase.storage
        .from('fab-uploads')
        .getPublicUrl(fileName);

      onUploaded(data.publicUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 p-3.5 transition-colors hover:border-amber-500">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-800">{label}</span>
        {value && (
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium text-emerald-700 underline"
          >
            View Uploaded ✓
          </a>
        )}
      </div>
      {hint && <p className="mt-0.5 text-[11px] text-zinc-500">{hint}</p>}

      <div className="mt-2 flex items-center gap-3">
        <input
          type="file"
          accept={accept}
          disabled={uploading}
          onChange={handleFile}
          className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-amber-700"
        />
      </div>

      {uploading && (
        <p className="mt-1.5 text-xs font-medium text-amber-700">
          Uploading to Supabase...
        </p>
      )}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

