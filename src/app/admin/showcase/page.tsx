'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface HeroSlide {
  id: string;
  badge_label: string | null;
  title: string;
  subtitle: string | null;
  image_url: string;
  cta_label: string | null;
  cta_href: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
}

export default function AdminHeroShowcasePage() {
  const supabase = useMemo(() => createClient(), []);

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [badgeLabel, setBadgeLabel] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaHref, setCtaHref] = useState('');
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);

  async function loadSlides() {
    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from('hero_showcase_cards')
      .select(
        'id, badge_label, title, subtitle, image_url, cta_label, cta_href, display_order, is_active, created_at'
      )

      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setSlides((data as HeroSlide[]) || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadSlides();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openNewForm() {
    setEditingId(null);
    setBadgeLabel('Film Association of Bhutan');
    setTitle('');
    setSubtitle('');
    setImageUrl('');
    setCtaLabel('Explore Films');
    setCtaHref('/films');
    setDisplayOrder(slides.length + 1);
    setIsActive(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowForm(true);
  }

  function openEditForm(slide: HeroSlide) {
    setEditingId(slide.id);
    setBadgeLabel(slide.badge_label || '');
    setTitle(slide.title || '');
    setSubtitle(slide.subtitle || '');
    setImageUrl(slide.image_url || '');

    setCtaLabel(slide.cta_label || '');
    setCtaHref(slide.cta_href || '');
    setDisplayOrder(slide.display_order ?? 1);
    setIsActive(slide.is_active ?? true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowForm(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);

    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = 'hero-' + Date.now() + '.' + ext;
    const filePath = 'hero-banners/' + fileName;

    const { error: uploadError } = await supabase.storage
      .from('fab-assets')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      setErrorMsg('Upload failed: ' + uploadError.message);
      setUploading(false);
      return;
    }

    const { data: pubData } = supabase.storage
      .from('fab-assets')
      .getPublicUrl(filePath);

    if (pubData?.publicUrl) {
      setImageUrl(pubData.publicUrl);
    }

    setUploading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setErrorMsg('Banner headline title is required.');
      return;
    }
    if (!imageUrl.trim()) {
      setErrorMsg('Background banner image URL (or file upload) is required.');
      return;
    }

    setSaving(true);

    const payload = {
      badge_label: badgeLabel.trim() || null,
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      image_url: imageUrl.trim(),

      cta_label: ctaLabel.trim() || null,
      cta_href: ctaHref.trim() || null,
      display_order: Number(displayOrder) || 1,
      is_active: isActive,
      updated_at: new Date().toISOString(),
    };

    if (editingId) {
      const { error } = await supabase
        .from('hero_showcase_cards')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        setErrorMsg(error.message);
        setSaving(false);
        return;
      }
      setSuccessMsg('Hero slide updated.');
    } else {
      const { error } = await supabase
        .from('hero_showcase_cards')
        .insert(payload);

      if (error) {
        setErrorMsg(error.message);
        setSaving(false);
        return;
      }
      setSuccessMsg('New hero slide added.');
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    await loadSlides();
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this hero banner slide?')) return;
    setErrorMsg(null);

    const { error } = await supabase
      .from('hero_showcase_cards')
      .delete()
      .eq('id', id);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setSuccessMsg('Hero slide deleted.');
      await loadSlides();
    }
  }
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Homepage Top Banner • KenBurnsHero
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900">
            Hero Showcase Cards
          </h1>
          <p className="mt-1 text-xs text-zinc-600">
            Manage up to 4 full-bleed rotating hero banners displayed at the top of the public homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-amber-800"
        >
          + Add Hero Slide
        </button>
      </div>

      {/* Status Alerts */}
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {successMsg}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h2 className="text-base font-bold text-zinc-900">
              {editingId ? 'Edit Hero Slide' : 'New Hero Slide'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-800"
            >
              Cancel
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Top Badge Pill Text (no link)
            </label>
            <input
              type="text"
              value={badgeLabel}
              onChange={(e) => setBadgeLabel(e.target.value)}
              placeholder="e.g., Bhutan Movie Database (BMDB) • Official Portal"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Banner Headline Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Celebrating 35+ Years of Bhutanese Cinema"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
              />
            </div>


            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Display Order (1–4)
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Subtitle / Description
            </label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short supporting line displayed beneath the headline..."
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Background Image URL *
              </label>
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or upload below"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Or Upload Banner Image (JPG / PNG / WebP)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="mt-1 block w-full text-xs text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-amber-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-amber-800 hover:file:bg-amber-100"
              />
              {uploading && (
                <p className="mt-1 text-[11px] font-medium text-amber-700">
                  Uploading image to Supabase Storage...
                </p>
              )}
            </div>
          </div>

          {imageUrl && (
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-900">
              <img
                src={imageUrl}
                alt="Banner preview"
                className="h-44 w-full object-cover opacity-90"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Button Label (CTA)
              </label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="e.g., Explore BMDB Catalog"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Button Destination Link
              </label>
              <input
                type="text"
                value={ctaHref}
                onChange={(e) => setCtaHref(e.target.value)}
                placeholder="e.g., /films or /theatre"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-900 focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-amber-700 focus:ring-amber-600"
              />
              Active (visible on public homepage)
            </label>

            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-amber-700 px-5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-amber-800 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Update Slide' : 'Save Slide'}
            </button>
          </div>
        </form>
      )}

      {/* Existing Slides List */}
      {loading ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center text-xs text-zinc-500">
          Loading hero showcase slides...
        </div>
      ) : slides.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-zinc-800">
            No hero showcase slides added yet.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Click &ldquo;+ Add Hero Slide&rdquo; above to upload your first homepage banner.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs"
            >
              <div className="relative h-44 w-full bg-zinc-900">
                <img
                  src={slide.image_url}
                  alt={slide.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                  <span className="rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-bold text-white">
                    Order #{slide.display_order}
                  </span>
                  <span
                    className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                      slide.is_active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-700 text-zinc-200'
                    }`}
                  >
                    {slide.is_active ? 'Active' : 'Hidden'}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  {slide.badge_label && (
                    <span className="mb-1.5 inline-block rounded-full bg-amber-100/80 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                      {slide.badge_label}
                    </span>
                  )}
                  <h3 className="text-sm font-bold text-zinc-900">
                    {slide.title}
                  </h3>
                                      <p className="mt-1 line-clamp-2 text-xs text-zinc-600">
                      {slide.subtitle}
                    </p>

                  {slide.cta_label && (
                    <span className="mt-2 inline-block rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      Button: {slide.cta_label} ({slide.cta_href || '#'})
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-end gap-4 border-t border-zinc-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditForm(slide)}
                    className="text-xs font-semibold text-zinc-700 hover:text-amber-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(slide.id)}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
