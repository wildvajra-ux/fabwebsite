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

export function Footer() {
  return (
    <footer className="border-t border-[#4A3228] bg-[#2C1A12] text-amber-50/90">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Bilingual Brand & Mandate */}
          <div className="space-y-4 lg:col-span-4">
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
                <p className="font-[family-name:var(--font-dzongkha)] text-base font-bold text-white sm:text-lg">
                  འབྲུག་གློག་བརྙན་ཚོགས་པ།
                </p>
                <p className="font-[family-name:var(--font-oswald)] text-base font-bold uppercase tracking-wide text-amber-400 sm:text-lg">
                  Film Association of Bhutan
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-amber-100/75">
              The apex civil society organization representing Bhutanese filmmakers, artists, technicians, and production houses since 1989. Conferred the{' '}
              <span className="font-semibold text-amber-300">
                National Order of Merit (Gold)
              </span>
              .
            </p>

            <div className="space-y-1 text-xs text-amber-100/70">
              <p>Secretariat: Thimphu, Kingdom of Bhutan</p>
              <p>Email: info@filmassociation.bt</p>
            </div>
          </div>

          {/* Column 2: Browse Bhutan Films by Year & Genre (SEO Tags) */}
          <div className="space-y-4 lg:col-span-3">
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

            <div className="flex flex-wrap gap-1.5 pt-1">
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

          {/* Column 3: Browse Film Professionals by Role (SEO Tags) */}
          <div className="space-y-4 lg:col-span-3">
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

          {/* Column 4: Quick Governance & Portal Links */}
          <div className="space-y-3 lg:col-span-2">
            <h2 className="font-[family-name:var(--font-oswald)] text-sm font-bold uppercase tracking-wider text-amber-400">
              Quick Links
            </h2>
            <ul className="space-y-2 text-xs text-amber-100/80">
              <li>
                <Link href="/screenings" className="hover:text-amber-300">
                  Now Showing &amp; Releases
                </Link>
              </li>
              <li>
                <Link href="/theatres" className="hover:text-amber-300">
                  Theatres Across Bhutan &amp; Abroad
                </Link>
              </li>
              <li>
                <Link href="/membership/apply" className="hover:text-amber-300">
                  Apply / Renew Membership
                </Link>
              </li>
              <li>
                <Link href="/membership/grievance" className="hover:text-amber-300">
                  Grievance Redressal
                </Link>
              </li>
              <li>
                <Link href="/downloads" className="hover:text-amber-300">
                  Official Forms &amp; Downloads
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-amber-300">
                  News &amp; Official Notices
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-amber-200/15 pt-6 text-xs text-amber-100/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Film Association of Bhutan (འབྲུག་གློག་བརྙན་ཚོགས་པ།). All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-amber-300">
              About FAB
            </Link>
            <Link href="/membership/guide" className="hover:text-amber-300">
              Membership TOR
            </Link>
            <Link href="/admin" className="hover:text-amber-300">
              Secretariat Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
