'use client';

import { useState, useTransition } from 'react';
import {
  saveNewsNoticeAction,
  deleteNewsNoticeAction,
  type NewsNoticePayload,
} from '@/app/admin/news/actions';
import { FileUploadField } from '@/components/admin/FileUploadField';

export interface NewsNoticeRecord {
  id: string;
  title: string;
  slug: string;
  category: 'News' | 'Notice' | 'Announcement' | 'Press Release';
  summary: string | null;
  content: string;
  image_url: string | null;
  attachment_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  published_at: string;
}

const CATEGORIES: NewsNoticePayload['category'][] = [
  'News',
  'Notice',
  'Announcement',
  'Press Release',
];

export function NewsManager({ initialItems }: { initialItems: NewsNoticeRecord[] }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsNoticeRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsNoticePayload['category']>('News');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [publishedAt, setPublishedAt] = useState(
    new Date().toISOString().split('T')[0]
  );

  const openCreateForm = () => {
    setEditingItem(null);
    setTitle('');
    setCategory('News');
    setSummary('');
    setContent('');
    setImageUrl('');
    setAttachmentUrl('');
    setIsFeatured(false);
    setIsPublished(true);
    setPublishedAt(new Date().toISOString().split('T')[0]);
    setErrorMsg(null);
    setIsFormOpen(true);
  };

  const openEditForm = (item: NewsNoticeRecord) => {
    setEditingItem(item);
    setTitle(item.title);
    setCategory(item.category);
    setSummary(item.summary || '');
    setContent(item.content);
    setImageUrl(item.image_url || '');
    setAttachmentUrl(item.attachment_url || '');
    setIsFeatured(item.is_featured);
    setIsPublished(item.is_published);
    setPublishedAt(item.published_at);
    setErrorMsg(null);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setErrorMsg('Title and body content are required.');
      return;
    }

    startTransition(async () => {
      const res = await saveNewsNoticeAction(
        {
          title,
          category,
          summary,
          content,
          image_url: imageUrl,
          attachment_url: attachmentUrl,
          is_featured: isFeatured,
          is_published: isPublished,
          published_at: publishedAt,
        },
        editingItem?.id
      );

      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setIsFormOpen(false);
        setEditingItem(null);
      }
    });
  };

  const handleDelete = (id: string, itemTitle: string) => {
    if (!confirm(`Delete "${itemTitle}"? This cannot be undone.`)) return;
    startTransition(async () => {
      await deleteNewsNoticeAction(id);
    });
  };

  const filteredItems = initialItems.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      (item.summary || '').toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      categoryFilter === 'ALL' || item.category === categoryFilter;
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'PUBLISHED' && item.is_published) ||
      (statusFilter === 'DRAFT' && !item.is_published) ||
      (statusFilter === 'FEATURED' && item.is_featured);
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Filter & Action Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search news or notice title..."
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-amber-600 focus:outline-none sm:w-64"
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 focus:border-amber-600 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 focus:border-amber-600 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="FEATURED">Featured</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="w-full rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-800 sm:w-auto"
        >
          + Add News / Notice
        </button>
      </div>
      {/* Create / Edit Form Panel */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-amber-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h2 className="text-base font-bold text-zinc-900">
              {editingItem ? 'Edit News / Notice' : 'Create News / Official Notice'}
            </h2>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-800"
            >
              Cancel
            </button>
          </div>

          {errorMsg && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {errorMsg}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700">
                Headline / Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Call for Submissions: 22nd National Film Awards"
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as NewsNoticePayload['category'])
                }
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Publish Date
              </label>
              <input
                type="date"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <FileUploadField
              label="Cover Photo (Optional)"
              folder="news"
              accept="image/*"
              value={imageUrl}
              onUploaded={(url) => setImageUrl(url)}
              hint="JPG, PNG, or WebP (under 500 KB recommended)"
            />

            <FileUploadField
              label="Official Circular / PDF (Optional)"
              folder="news"
              accept=".pdf,.doc,.docx,image/*"
              value={attachmentUrl}
              onUploaded={(url) => setAttachmentUrl(url)}
              hint="Upload PDF notice or downloadable document"
            />
          </div>


          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Short Excerpt / Summary (SEO Meta &amp; Front-End Cards)
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief 1–2 sentence preview for the homepage and search engines..."
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Full Details / Notice Content *
            </label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the full news article or official circular details..."
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-amber-700 focus:ring-amber-600"
              />
              <span>Pin as Featured Announcement</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-amber-700 focus:ring-amber-600"
              />
              <span>Publish Immediately (Live on Website)</span>
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="w-full rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-50 sm:w-auto"
            >
              {isPending
                ? 'Saving...'
                : editingItem
                ? 'Update Post'
                : 'Publish Post'}
            </button>
          </div>
        </form>
      )}

      {/* Responsive List / Empty State */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center sm:p-12">
          <p className="text-sm text-zinc-500">
            No news or notices found for this filter. Click{' '}
            <button
              type="button"
              onClick={openCreateForm}
              className="font-semibold text-amber-700 hover:underline"
            >
              + Add News / Notice
            </button>{' '}
            to create one.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800 ring-1 ring-amber-200">
                    {item.category}
                  </span>
                  {item.is_featured && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      Featured
                    </span>
                  )}
                  {!item.is_published && (
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-semibold text-zinc-600">
                      Draft
                    </span>
                  )}
                  <span className="text-zinc-400">{item.published_at}</span>
                </div>

                <h3 className="text-base font-bold text-zinc-900">
                  {item.title}
                </h3>

                {item.summary && (
                  <p className="line-clamp-2 text-sm text-zinc-600">
                    {item.summary}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditForm(item)}
                  className="flex-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 sm:flex-initial"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(item.id, item.title)}
                  className="flex-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50 sm:flex-initial"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
