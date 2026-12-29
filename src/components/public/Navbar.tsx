'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

interface NavSubItem {
  label: string;
  href: string;
}

interface NavGroup {
  label: string;
  href?: string;
  children?: NavSubItem[];
}

const MAIN_NAV: NavGroup[] = [
  {
    label: 'About',
    children: [
      { label: 'About the Association', href: '/about' },
      { label: 'Board of Trustees', href: '/about/board' },
      { label: 'Management & Secretariat', href: '/about/management' },
      { label: 'National Order of Merit (Gold)', href: '/about/order-of-merit' },
    ],
  },

  {
    label: 'Cinema & Talent',
    children: [
      { label: 'Bhutan Films (BMDB 1989+)', href: '/films' },
      { label: 'Film Professionals', href: '/professionals' },
      { label: 'Screenings & Releases', href: '/screenings' },
      { label: 'Theatres Across Bhutan & Abroad', href: '/theatres' },
      { label: 'Festival & National Film Awards', href: '/awards' },
    ],
  },
  {
    label: 'Membership',
    children: [
      { label: 'Update Member Profile', href: '/membership/update-profile' },
      { label: 'Apply / Renew Membership', href: '/membership/apply' },
      { label: 'Registered Member List (250+)', href: '/membership/directory' },
      { label: 'Member Services & Privileges', href: '/membership/services' },
      { label: 'Grievance Redressal', href: '/membership/grievance' },
      { label: 'Membership Guide & TOR', href: '/membership/guide' },
    ],
  },
  { label: 'News & Notices', href: '/news' },
  { label: 'Downloads', href: '/downloads' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const toggleAccordion = (label: string) => {
    setOpenAccordion((prev) => (prev === label ? null : label));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-[#F9FBFC]/95 backdrop-blur-md">
      {/* Top Secretariat Contact Bar */}
      <div className="bg-[#2C1A12] px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-amber-100/90 sm:text-xs">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center gap-x-4">
          <a
            href="tel:+9752333779"
            className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
          >
            <span>Tel - +975 02 333779</span>
          </a>
          <span className="hidden text-amber-500/40 sm:inline">|</span>
          <a
            href="mailto:filmassociationofbhutan2020@gmail.com"
            className="hidden items-center gap-1.5 transition hover:text-amber-300 sm:inline-flex"
          >
            <span>Email: filmassociationofbhutan2020@gmail.com</span>
          </a>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Bilingual Brand Identity (Equal Visual Size for Dzongkha & English) */}
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-amber-700/30 bg-white p-0.5 shadow-xs sm:h-12 sm:w-12">
            <Image
              src="/logo.png"
              alt="Film Association of Bhutan Logo"
              fill
              sizes="48px"
              className="object-contain"
              priority
            />
          </div>

          <div className="flex flex-col leading-tight">
            <span className="font-[family-name:var(--font-dzongkha)] text-base font-bold tracking-normal text-[#2C1A12] sm:text-lg">
              འབྲུག་གློག་བརྙན་ཚོགས་པ།
            </span>
            <span className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase tracking-wide text-[#B45309] sm:text-lg">
              Film Association of Bhutan
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main Navigation" className="hidden items-center gap-1 lg:flex">
          {MAIN_NAV.map((group) =>
            group.children ? (
              <div key={group.label} className="group relative">
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-[#2C1A12] transition hover:bg-[#EEF6FF] hover:text-[#B45309]"
                >
                  <span>{group.label}</span>
                  <svg
                    className="h-3.5 w-3.5 text-zinc-500 transition-transform duration-150 group-hover:rotate-180"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown Panel */}
                <div className="invisible absolute left-0 top-full z-50 w-64 pt-1.5 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                  <div className="rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg">
                    {group.children.map((sub) => {
                      const active = pathname === sub.href;
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                            active
                              ? 'bg-[#EEF6FF] font-semibold text-[#B45309]'
                              : 'text-zinc-700 hover:bg-[#F3F4F7] hover:text-[#2C1A12]'
                          }`}
                        >
                          {sub.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={group.label}
                href={group.href!}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  pathname === group.href
                    ? 'bg-[#EEF6FF] text-[#B45309]'
                    : 'text-[#2C1A12] hover:bg-[#EEF6FF] hover:text-[#B45309]'
                }`}
              >
                {group.label}
              </Link>
            )
          )}

          <Link
            href="/professionals"
            className="ml-2 rounded-lg bg-[#2C1A12] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B45309]"
          >
            Hire Talent
          </Link>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Navigation Menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white p-2 text-[#2C1A12] hover:bg-[#F3F4F7] lg:hidden"
        >
          {mobileOpen ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>
      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 pb-6 pt-3 shadow-xl lg:hidden">
          <nav aria-label="Mobile Navigation" className="space-y-1">
            {MAIN_NAV.map((group) =>
              group.children ? (
                <div key={group.label} className="border-b border-zinc-100 pb-1">
                  <button
                    type="button"
                    onClick={() => toggleAccordion(group.label)}
                    aria-expanded={openAccordion === group.label}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-bold text-[#2C1A12] hover:bg-[#F3F4F7]"
                  >
                    <span>{group.label}</span>
                    <svg
                      className={`h-4 w-4 text-zinc-500 transition-transform duration-150 ${
                        openAccordion === group.label ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {openAccordion === group.label && (
                    <div className="mt-1 space-y-1 pl-4">
                      {group.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                            pathname === sub.href
                              ? 'bg-[#EEF6FF] font-semibold text-[#B45309]'
                              : 'text-zinc-600 hover:bg-[#F3F4F7] hover:text-[#2C1A12]'
                          }`}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={group.label}
                  href={group.href!}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-bold ${
                    pathname === group.href
                      ? 'bg-[#EEF6FF] text-[#B45309]'
                      : 'text-[#2C1A12] hover:bg-[#F3F4F7]'
                  }`}
                >
                  {group.label}
                </Link>
              )
            )}

            <div className="pt-3">
              <Link
                href="/professionals"
                onClick={() => setMobileOpen(false)}
                className="block w-full rounded-lg bg-[#2C1A12] px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#B45309]"
              >
                Hire Film Professionals
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
