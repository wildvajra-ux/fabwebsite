'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

interface NavSubItem {
  label: string;
  desc: string;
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
      {
        label: 'About the Association',
        desc: 'History, Royal Vision & Strategic Plan 2027–2029',
        href: '/about',
      },
      {
        label: 'Board of Trustees',
        desc: 'Elected guild representatives & leadership',
        href: '/about/board',
      },
      {
        label: 'Management & Secretariat',
        desc: 'Executive Director & Secretariat officers',
        href: '/about/management',
      },
      {
        label: 'National Order of Merit (Gold)',
        desc: 'Royal conferment & institutional recognition',
        href: '/about/order-of-merit',
      },
    ],
  },
  {
    label: 'Cinema & Talent',
    children: [
      {
        label: 'Bhutan Films (BMDB 1989+)',
        desc: 'Official archive of Bhutanese motion pictures',
        href: '/films',
      },
      {
        label: 'Film Professionals',
        desc: 'Verified directors, actors, crew & studios',
        href: '/professionals',
      },
      {
        label: 'Theatres & Screenings',
        desc: 'Interactive Dzongkhag map & daily showtimes',
        href: '/theatres',
      },
      {
        label: 'Festival & National Film Awards',
        desc: 'Annual awards, winners & festival showcases',
        href: '/awards',
      },
    ],
  },
  {
    label: 'Membership',
    children: [
      {
        label: 'Update Member Profile',
        desc: 'Verify CID to edit your official FAB record',
        href: '/membership/update-profile',
      },
      {
        label: 'Apply / Renew Membership',
        desc: 'Online 3-column registration for new members',
        href: '/membership/apply',
      },
      {
        label: 'Registered Member List (250+)',
        desc: 'Searchable directory of verified FAB members',
        href: '/membership/directory',
      },
      {
        label: 'Member Services & Privileges',
        desc: 'Endorsements, welfare, training & accreditation',
        href: '/membership/services',
      },
      {
        label: 'Grievance Redressal',
        desc: 'Confidential appeals & contract mediation',
        href: '/membership/grievance',
      },
    ],
  },
  { label: 'News & Notices', href: '/news' },
  { label: 'Downloads', href: '/downloads' },
];

const MOBILE_QUICK_LINKS = [
  { label: 'Films (BMDB)', href: '/films' },
  { label: 'Hire Talent', href: '/professionals' },
  { label: 'Theatres & Showtimes', href: '/theatres' },
  { label: 'Member Directory', href: '/membership/directory' },
  { label: 'News', href: '/news' },
  { label: 'Downloads', href: '/downloads' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeGroupLabel =
    MAIN_NAV.find((group) =>
      group.children?.some(
        (sub) => pathname === sub.href || pathname.startsWith(`${sub.href}/`)
      )
    )?.label || null;

  const [openAccordion, setOpenAccordion] = useState<string | null>(
    activeGroupLabel
  );

  useEffect(() => {
    setMobileOpen(false);
    if (activeGroupLabel) {
      setOpenAccordion(activeGroupLabel);
    }
  }, [pathname, activeGroupLabel]);

  const toggleAccordion = (label: string) => {
    setOpenAccordion((prev) => (prev === label ? null : label));
  };
  return (
    <>
      {/* Top Accent & Contact Bar (scrolls away on mobile, stays in sticky header on desktop) */}
      <div className="bg-white lg:hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#B45309] via-[#F59E0B] to-[#991B1B]" />
        <div className="bg-[#2C1A12] px-4 py-1.5 text-[11px] font-medium tracking-wide text-amber-100/90 sm:px-6">
          <div className="mx-auto flex max-w-[1440px] items-center justify-center sm:justify-between">
            <div className="flex items-center gap-x-4">
              <a
                href="tel:+97502333779"
                className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
              >
                <span>Tel: +975 02 333779</span>
              </a>
              <span className="hidden text-amber-500/40 sm:inline">|</span>
              <a
                href="mailto:filmassociationofbhutan2020@gmail.com"
                className="hidden items-center gap-1.5 transition hover:text-amber-300 sm:inline-flex"
              >
                <span>filmassociationofbhutan2020@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-zinc-200/90 bg-white/95 shadow-2xs backdrop-blur-md">
        {/* Desktop-only Accent & Contact Bar */}
        <div className="hidden lg:block">
          <div className="h-1 w-full bg-gradient-to-r from-[#B45309] via-[#F59E0B] to-[#991B1B]" />
          <div className="bg-[#2C1A12] px-8 py-1.5 text-[11px] font-medium tracking-wide text-amber-100/90">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/90">
                Apex Civil Society Organization for Bhutanese Cinema &bull; Est. 1989
              </p>
              <div className="flex items-center gap-x-4">
                <a
                  href="tel:+97502333779"
                  className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
                >
                  <span>Tel: +975 02 333779</span>
                </a>
                <span className="text-amber-500/40">|</span>
                <a
                  href="mailto:filmassociationofbhutan2020@gmail.com"
                  className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
                >
                  <span>filmassociationofbhutan2020@gmail.com</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Main Header Row (Always sticky on both mobile & desktop) */}
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8">

        {/* Bilingual Brand Identity */}
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-amber-700/35 bg-white p-0.5 shadow-xs transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12">
            <Image
              src="/logo.png"
              alt="Film Association of Bhutan Logo"
              fill
              sizes="48px"
              className="object-contain"
              priority
            />
          </div>

          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-[family-name:var(--font-dzongkha)] text-sm font-bold tracking-normal text-[#2C1A12] sm:text-lg">
              འབྲུག་གློག་བརྙན་ཚོགས་པ།
            </span>
            <span className="truncate font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wide text-[#B45309] sm:text-lg">
              Film Association of Bhutan
            </span>
          </div>
        </Link>

        {/* Desktop Menu Bar */}
        <nav aria-label="Main Navigation" className="hidden items-center gap-1 lg:flex">
          {MAIN_NAV.map((group) => {
            const isGroupActive =
              activeGroupLabel === group.label || pathname === group.href;

            return group.children ? (
              <div key={group.label} className="group relative">
                <button
                  type="button"
                  className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-bold tracking-tight transition after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:origin-left after:rounded-full after:bg-[#B45309] after:transition-transform after:duration-200 ${
                    isGroupActive
                      ? 'text-[#B45309] after:scale-x-100'
                      : 'text-[#2C1A12] after:scale-x-0 hover:text-[#B45309] group-hover:after:scale-x-100'
                  }`}
                >
                  <span>{group.label}</span>
                  <svg
                    className={`h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180 ${
                      isGroupActive ? 'text-[#B45309]' : 'text-zinc-400'
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.4}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Rich Dropdown Panel */}
                <div className="invisible absolute left-0 top-full z-50 w-80 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                  <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white p-2 shadow-xl ring-1 ring-black/5">
                    {group.children.map((sub) => {
                      const active = pathname === sub.href;
                      return (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className={`group/item flex items-start justify-between gap-2 rounded-xl px-3.5 py-2.5 transition ${
                            active
                              ? 'bg-amber-50/90 text-[#9A3412]'
                              : 'text-zinc-800 hover:bg-[#FAF8F5]'
                          }`}
                        >
                          <div>
                            <p
                              className={`text-sm font-bold leading-snug ${
                                active
                                  ? 'text-[#B45309]'
                                  : 'text-[#2C1A12] group-hover/item:text-[#B45309]'
                              }`}
                            >
                              {sub.label}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-snug text-zinc-500">
                              {sub.desc}
                            </p>
                          </div>
                          {active && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#B45309]" />
                          )}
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
                className={`relative px-3.5 py-2.5 text-sm font-bold tracking-tight transition after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5 after:origin-left after:rounded-full after:bg-[#B45309] after:transition-transform after:duration-200 ${
                  isGroupActive
                    ? 'text-[#B45309] after:scale-x-100'
                    : 'text-[#2C1A12] after:scale-x-0 hover:text-[#B45309] hover:after:scale-x-100'
                }`}
              >
                {group.label}
              </Link>
            );
          })}

          {/* Vertical Divider + Signature CTA */}
          <span aria-hidden="true" className="mx-2 h-5 w-px bg-zinc-200" />

          <Link
            href="/professionals"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2C1A12] to-[#4A2C1E] px-4 py-2 text-sm font-bold text-amber-300 shadow-xs ring-1 ring-amber-500/30 transition hover:from-[#B45309] hover:to-[#D97706] hover:text-white"
          >
            <span>Hire Talent</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Navigation Menu"
          aria-expanded={mobileOpen}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-300 bg-[#FAF8F5] px-3 py-2 text-xs font-bold text-[#2C1A12] transition hover:border-[#B45309] lg:hidden"
        >
          <span>{mobileOpen ? 'Close' : 'Menu'}</span>
          {mobileOpen ? (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>
        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-zinc-200 bg-white px-4 pb-6 pt-3 shadow-xl lg:hidden">
            <nav aria-label="Mobile Navigation" className="space-y-2">
              {MAIN_NAV.map((group) => {
                const isGroupActive = activeGroupLabel === group.label;

                return group.children ? (
                  <div
                    key={group.label}
                    className="overflow-hidden rounded-xl border border-zinc-200/80 bg-[#FAF8F5]"
                  >
                    <button
                      type="button"
                      onClick={() => toggleAccordion(group.label)}
                      aria-expanded={openAccordion === group.label}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm font-bold transition ${
                        isGroupActive ? 'text-[#B45309]' : 'text-[#2C1A12]'
                      }`}
                    >
                      <span>{group.label}</span>
                      <svg
                        className={`h-4 w-4 text-zinc-500 transition-transform duration-150 ${
                          openAccordion === group.label ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {openAccordion === group.label && (
                      <div className="space-y-1 border-t border-zinc-200/70 bg-white p-2">
                        {group.children.map((sub) => {
                          const active = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={() => setMobileOpen(false)}
                              className={`block rounded-lg px-3 py-2 transition ${
                                active
                                  ? 'bg-amber-50 text-[#B45309]'
                                  : 'text-zinc-700 hover:bg-[#FAF8F5]'
                              }`}
                            >
                              <p className="text-xs font-bold">{sub.label}</p>
                              <p className="text-[11px] text-zinc-500">{sub.desc}</p>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={group.label}
                    href={group.href!}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl border px-3.5 py-2.5 text-sm font-bold ${
                      pathname === group.href
                        ? 'border-amber-300 bg-amber-50 text-[#B45309]'
                        : 'border-zinc-200/80 bg-[#FAF8F5] text-[#2C1A12]'
                    }`}
                  >
                    {group.label}
                  </Link>
                );
              })}

              <div className="space-y-2.5 pt-2">
                <Link
                  href="/professionals"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2C1A12] px-4 py-3 text-center text-sm font-bold text-amber-300 shadow-xs hover:bg-[#B45309] hover:text-white"
                >
                  <span>Hire Film Professionals &rarr;</span>
                </Link>

                <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                  <a
                    href="tel:+97502333779"
                    className="flex items-center justify-center rounded-xl border border-zinc-200 bg-[#FAF8F5] py-2.5 text-[#2C1A12]"
                  >
                    Call Secretariat
                  </a>
                  <a
                    href="mailto:filmassociationofbhutan2020@gmail.com"
                    className="flex items-center justify-center rounded-xl border border-zinc-200 bg-[#FAF8F5] py-2.5 text-[#2C1A12]"
                  >
                    Email Secretariat
                  </a>
                </div>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* 1-Tap Mobile Quick-Access Bar (Scrolls away naturally on mobile) */}
      <nav
        aria-label="Mobile Quick Access"
        className="flex w-full max-w-full items-center gap-1.5 overflow-x-auto border-b border-zinc-200/80 bg-[#FAF8F5] px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden"
      >
        {MOBILE_QUICK_LINKS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                active
                  ? 'bg-[#2C1A12] text-amber-300'
                  : 'bg-white text-[#2C1A12] ring-1 ring-zinc-200/80 hover:text-[#B45309]'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
