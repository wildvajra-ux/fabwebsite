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
    <footer className="border-t border-[#4A3228] text-amber-50/90">
      {/* TIER 1: Secondary Directory Band */}
      <div className="border-b border-[#4A3228] bg-[#362117]">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Column 1: Bhutan Films by Era & Genre */}
            <div className="space-y-4 lg:col-span-5">
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
                Bhutan Films by Era &amp; Genre
              </h2>

              <div className="flex flex-wrap gap-1.5">
                {FILM_YEAR_TAGS.map((tag) => (
                  <Link
                    key={tag.href}
                    href={tag.href}
                    className="rounded-md border border-amber-200/20 bg-white/5 px-2.5 py-1 text-xs text-amber-100/85 transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-white"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 border-t border-amber-200/10 pt-3">
                {FILM_GENRE_TAGS.map((tag) => (
                  <Link
                    key={tag.href}
                    href={tag.href}
                    className="rounded-md border border-amber-200/20 bg-white/5 px-2.5 py-1 text-xs text-amber-100/85 transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-white"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 2: Film Professionals Directory */}
            <div className="space-y-4 lg:col-span-4">
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
                Film Professionals Directory
              </h2>

              <div className="flex flex-wrap gap-1.5">
                {PROFESSIONAL_ROLE_TAGS.map((tag) => (
                  <Link
                    key={tag.href}
                    href={tag.href}
                    className="rounded-md border border-amber-200/20 bg-white/5 px-2.5 py-1 text-xs text-amber-100/85 transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-white"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Column 3: Quick Links */}
            <div className="space-y-3 lg:col-span-3">
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
                Quick Links
              </h2>
              <ul className="space-y-2 text-xs text-amber-100/80">
                {QUICK_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition hover:text-amber-300">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
            {/* TIER 2: Main Organizational Footer */}
      <div className="bg-[#2C1A12]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Column 1 (Left): Brand, Mandate & Brand-Colored Social Media */}
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-amber-500/40 bg-white p-0.5">
                  <Image
                    src="/logo.png"
                    alt="Film Association of Bhutan Logo"
                    fill
                    sizes="48px"
                    className="object-contain"
                  />
                </div>
                <div>
                  <p className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase tracking-wide text-amber-400 sm:text-lg">
                    Film Association of Bhutan
                  </p>
                </div>
              </div>

              <p className="max-w-md text-sm leading-relaxed text-amber-100/75">
                The apex civil society organization representing Bhutanese filmmakers, artists, technicians, and production houses since 1989. Conferred the{' '}
                <span className="font-semibold text-amber-300">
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
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-sm transition hover:scale-105 hover:brightness-110"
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
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow-sm transition hover:scale-105 hover:brightness-110"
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
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF0000] text-white shadow-sm transition hover:scale-105 hover:brightness-110"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Column 2 (Middle): Secretariat & Contact */}
            <div className="space-y-3 lg:col-span-3">
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
                Secretariat &amp; Contact
              </h2>
              <ul className="space-y-3 text-xs text-amber-100/80">
                <li className="flex items-start gap-2.5">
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
                </li>

                <li className="flex items-center gap-2.5">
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
                    className="transition hover:text-amber-300"
                  >
                    +975 02 333779
                  </a>
                </li>

                <li className="flex items-center gap-2.5">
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
                      d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                    />
                  </svg>
                  <a
                    href="mailto:filmassociationofbhutan2020@gmail.com"
                    className="break-all transition hover:text-amber-300"
                  >
                    filmassociationofbhutan2020@gmail.com
                  </a>
                </li>

                <li className="flex items-start gap-2.5 text-amber-100/65">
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
                  <span>Mon – Fri: 9:00 AM – 5:00 PM (BST)</span>
                </li>
              </ul>
            </div>

                      {/* Column 3 (Right): Institutional & Ecosystem Partners */}
            <div className="space-y-3 lg:col-span-4">
              <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
                Institutional &amp; Ecosystem Partners
              </h2>
              <ul className="space-y-2.5 text-xs text-amber-100/80">
                {PARTNER_LINKS.map((partner) => (
                  <li key={partner.label}>
                    <a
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
                  </li>
                ))}
              </ul>
            </div>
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
