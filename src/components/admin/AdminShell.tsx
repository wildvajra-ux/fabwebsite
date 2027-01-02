'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard Overview' },
  { href: '/admin/members', label: 'Members Directory (250+)' },
  { href: '/admin/members/new', label: '+ Register Member' },
  { href: '/admin/production-companies', label: 'Production Houses' },
  { href: '/admin/professionals', label: 'Film Professionals (BMDB)' },
  { href: '/admin/films', label: 'BMDB Films (1989+)' },
  { href: '/admin/theatres', label: 'Theatres & Screenings' },
  { href: '/admin/awards', label: 'National Film Awards' },
  { href: '/admin/news', label: 'News & Notices' },
  { href: '/admin/showcase', label: 'Hero Showcase Cards' },
  { href: '/admin/hire-requests', label: 'Hire Requests' },
  { href: '/admin/grievances', label: 'Grievance Redressal' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [newOnlineCount, setNewOnlineCount] = useState(0);

  useEffect(() => {
    const fetchCount = () => {
      supabase
        .from('members')
        .select('id', { count: 'exact', head: true })
        .ilike('admin_notes', 'Online %')
        .then(({ count }) => setNewOnlineCount(count ?? 0));
    };

    fetchCount();
    window.addEventListener('member-reviewed', fetchCount);
    return () => window.removeEventListener('member-reviewed', fetchCount);
  }, [supabase]);

  async function handleSignOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 lg:flex">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 lg:hidden">
        <span className="text-sm font-bold tracking-tight text-amber-800">
          FAB Admin Portal
        </span>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </header>

      {/* Mobile Backdrop */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      {/* Responsive Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 transform flex-col border-r border-zinc-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-zinc-200 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Film Association of Bhutan
          </p>
          <h1 className="mt-0.5 text-base font-bold text-zinc-900">
            Admin Dashboard
          </h1>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <div
                key={item.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex-1"
                >
                  {item.label}
                </Link>
                {item.href === '/admin/members' && newOnlineCount > 0 && (
                  <Link
                    href="/admin/members?review=1"
                    onClick={() => setOpen(false)}
                    title="View updated & new profiles pending review"
                    className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white transition hover:bg-red-700"
                  >
                    {newOnlineCount} New
                  </Link>
                )}
              </div>
            );
          })}

        </nav>

        <div className="space-y-3 border-t border-zinc-200 p-4">
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex w-full items-center justify-center rounded-lg border border-red-200 bg-red-50/80 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
          >
            {signingOut ? 'Signing out...' : 'Sign Out'}
          </button>

          <Link
            href="/"
            className="block text-xs font-medium text-zinc-500 hover:text-amber-700"
          >
            ← View Public Website
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-[1440px]">{children}</div>
      </main>

    </div>
  );
}
