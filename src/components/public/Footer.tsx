import Link from 'next/link';
import Image from 'next/image';

const FILM_YEAR_TAGS = [
  { label: '2025 – 2026 Releases', href: '/films?era=2025-2026' },
  { label: '2020 – 2024 Films', href: '/films?era=2020-2024' },
  { label: '2010 – 2019 Era', href: '/films?era=2010-2019' },
  { label: '2000 – 2009 Era', href: '/films?era=2000-2009' },
  { label: '1989 – 1999 Classics', href: '/films?era=1989-1999' },
];

const FILM_GENRE_TAGS = [
  { label: 'Drama', href: '/films?genre=Drama' },
  { label: 'Historical & Cultural', href: '/films?genre=Historical' },
  { label: 'Documentary', href: '/films?genre=Documentary' },
  { label: 'Comedy', href: '/films?genre=Comedy' },
  { label: 'Thriller & Mystery', href: '/films?genre=Thriller' },
  { label: 'Spiritual & Folklore', href: '/films?genre=Spiritual' },
];

const PROFESSIONAL_ROLE_TAGS = [
  { label: 'Directors', href: '/professionals?role=Director' },
  { label: 'Actors & Actresses', href: '/professionals?role=Actor' },
  { label: 'Producers', href: '/professionals?role=Producer' },
  { label: 'Cinematographers (DOP)', href: '/professionals?role=Cinematographer' },
  { label: 'Film Editors', href: '/professionals?role=Editor' },
  { label: 'Scriptwriters', href: '/professionals?role=Writer' },
  { label: 'Sound & Music', href: '/professionals?role=Sound' },
  { label: 'Makeup & Costume', href: '/professionals?role=Makeup' },
];

const QUICK_LINKS = [
  { label: 'Now Showing & Releases', href: '/screenings' },
  { label: 'Theatres Across Bhutan & Abroad', href: '/theatres' },
  { label: 'Apply / Renew Membership', href: '/membership/apply' },
  { label: 'Grievance Redressal', href: '/membership/grievance' },
  { label: 'Official Forms & Downloads', href: '/downloads' },
  { label: 'News & Official Notices', href: '/news' },
];

const PARTNER_LINKS = [
  {
    label: 'BICMA (Bhutan InfoComm & Media Authority)',
    href: 'https://bicma.gov.bt',
  },
  {
    label: 'MoICE (Ministry of Industry, Commerce & Employment)',
    href: 'https://moice.gov.bt',
  },
  {
    label: 'CSOA (Civil Society Organizations Authority)',
    href: 'https://csoa.gov.bt',
  },
  {
    label: 'Department of Culture and Dzongkha Development (DCDD)',
    href: 'https://moha.gov.bt',
  },
  {
    label: '21st Tech (Digital Infrastructure & Cinema Network Partner)',
    href: 'https://tech.bt',
  },
];

export function Footer() {
  return (
    <footer className="mt-16 text-amber-50/95">
      {/* Bhutanese Saffron-Gold-to-Crimson Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#B45309] via-[#F59E0B] to-[#991B1B]" />

      {/* TIER 1: Rich Warm Mocha Secondary Directory Band */}
      <div className="border-b border-amber-200/15 bg-[#4E342E]">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Column 1: Bhutan Films by Era & Genre */}
            <nav
              aria-label="Browse Bhutanese Films by Era and Genre"
              className="space-y-4 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-300">
                  Bhutan Films by Era &amp; Genre
                </h2>
                <Link
                  href="/films"
                  className="text-xs font-semibold text-amber-200 transition hover:text-white"
                >
                  All Films &rsaquo;
                </Link>
              </div>

              {/* Era Pills (Amber-Gold Accent) */}
              <div className="flex flex-wrap gap-2">
                {FILM_YEAR_TAGS.map((tag) => (
                  <Link
                    key={tag.href}
                    href={tag.href}
                    className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-100 transition hover:border-amber-300 hover:bg-amber-400 hover:text-[#2C1A12]"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>

              {/* Genre Pills (Warm Terracotta-Coral Accent) */}
              <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3.5">
                {FILM_GENRE_TAGS.map((tag) => (
                  <Link
                    key={tag.href}
                    href={tag.href}
                    className="rounded-lg border border-orange-300/30 bg-red-950/35 px-3 py-1.5 text-xs font-medium text-orange-100 transition hover:border-orange-300 hover:bg-orange-500 hover:text-white"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            </nav>

            {/* Column 2: Film Professionals Directory */}
            <nav
              aria-label="Browse Bhutanese Film Professionals"
              className="space-y-4 lg:col-span-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-300">
                  Film Professionals Directory
                </h2>
                <Link
                  href="/professionals"
                  className="text-xs font-semibold text-amber-200 transition hover:text-white"
                >
                  Full Roster &rsaquo;
                </Link>
              </div>

              <div className="flex flex-wrap gap-2">
                {PROFESSIONAL_ROLE_TAGS.map((tag) => (
                  <Link
                    key={tag.href}
                    href={tag.href}
                    className="rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:border-amber-300 hover:bg-white hover:text-[#2C1A12]"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            </nav>

            {/* Column 3: Quick Links */}
            <nav aria-label="Quick Portal Links" className="space-y-3.5 lg:col-span-3">
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-300">
                Quick Links
              </h2>
              <ul className="space-y-2.5 text-xs font-medium text-amber-50/90">
                {QUICK_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 transition hover:translate-x-0.5 hover:text-amber-300"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
      {/* TIER 2: Main Organizational Footer */}
      <div className="bg-[#2C1A12] text-amber-50/90">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Column 1 (Left): Brand, Mandate & Brand-Colored Social Media */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center gap-3.5">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-amber-400/60 bg-white p-0.5 shadow-md">
                  <Image
                    src="/logo.png"
                    alt="Film Association of Bhutan Logo"
                    fill
                    sizes="48px"
                    className="object-contain"
                  />
                </div>
                <div>
                  <p className="font-[family-name:var(--font-oswald)] text-lg font-bold uppercase tracking-wide text-amber-400 sm:text-xl">
                    Film Association of Bhutan
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-amber-200/70">
                    Established 1989 &bull; Thimphu, Bhutan
                  </p>
                </div>
              </div>

              <p className="max-w-md text-sm leading-relaxed text-amber-100/80">
                The apex civil society organization representing Bhutanese filmmakers, artists, technicians, and production houses. Conferred the{' '}
                <span className="inline-block rounded border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
                  National Order of Merit (Gold)
                </span>
                .
              </p>

              {/* Social Media Icons in Original Brand Colors */}
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Film Association of Bhutan on Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-sm transition hover:scale-105 hover:brightness-110"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                  </svg>
                </a>

                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Film Association of Bhutan on Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-sm transition hover:scale-105 hover:brightness-110"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Film Association of Bhutan on YouTube"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF0000] text-white shadow-sm transition hover:scale-105 hover:brightness-110"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Column 2 (Middle): Secretariat & Contact */}
            <div className="space-y-3.5 lg:col-span-3">
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
                Secretariat &amp; Contact
              </h2>
              <div className="space-y-3 text-xs text-amber-100/85">
                <div className="flex items-start gap-2.5">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                  <span>Secretariat: Thimphu, Kingdom of Bhutan</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <svg
                    className="h-4 w-4 shrink-0 text-amber-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                    />
                  </svg>
                  <a
                    href="tel:+97502333779"
                    className="font-medium transition hover:text-amber-300"
                  >
                    +975 02 333779
                  </a>
                </div>

                <div className="flex items-start gap-2.5">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                    />
                  </svg>
                  <a
                    href="mailto:filmassociationofbhutan2020@gmail.com"
                    className="break-all transition hover:text-amber-300"
                  >
                    filmassociationofbhutan2020@gmail.com
                  </a>
                </div>

                <div className="flex items-start gap-2.5 text-amber-100/65">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400/80"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>Mon &ndash; Fri: 9:00 AM &ndash; 5:00 PM (BST)</span>
                </div>
              </div>
            </div>
            {/* Column 3 (Right): Institutional & Ecosystem Partners */}
            <nav
              aria-label="Institutional and Ecosystem Partners"
              className="space-y-3.5 lg:col-span-4"
            >
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
                Institutional &amp; Ecosystem Partners
              </h2>
              <div className="flex flex-col space-y-2.5 text-xs text-amber-100/85">
                {PARTNER_LINKS.map((partner) => (
                  <a
                    key={partner.label}
                    href={partner.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition hover:text-amber-300"
                  >
                    <span>{partner.label}</span>
                    <svg
                      className="h-3 w-3 shrink-0 text-amber-400/80"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
                      />
                    </svg>
                  </a>
                ))}
              </div>
            </nav>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-amber-200/15 pt-6 text-xs text-amber-100/60 sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} Film Association of Bhutan. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/about" className="transition hover:text-amber-300">
                About FAB
              </Link>
              <Link href="/membership/guide" className="transition hover:text-amber-300">
                Membership TOR
              </Link>
              <Link href="/admin" className="transition hover:text-amber-300">
                Secretariat Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
