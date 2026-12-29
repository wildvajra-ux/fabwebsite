import type { Metadata } from 'next';
import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Film Association of Bhutan (FAB) — Official Portal & BMDB',
    template: '%s | Film Association of Bhutan (FAB)',
  },
  description:
    'Official portal of the Film Association of Bhutan (འབྲུག་གློག་བརྙན་ཚོགས་པ།). Explore the Bhutan Movie Database (BMDB 1989–Present), live cinema showtimes, and hire verified Bhutanese film professionals.',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  keywords: [
    'Film Association of Bhutan',
    'FAB Bhutan',
    'Bhutan Movie Database',
    'BMDB',
    'Bhutanese films',
    'Dzongkha movies',
    'Bhutan cinema showtimes',
    'Hire Bhutanese film crew',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Film Association of Bhutan (FAB)',
    title: 'Film Association of Bhutan (FAB) — Official Portal & BMDB',
    description:
      'Preserving Bhutanese cinematic heritage since 1989. Browse films, check theatre showtimes across 20 Dzongkhags & abroad, and hire verified film talent.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Film Association of Bhutan (FAB)',
    description:
      'Official portal of the Film Association of Bhutan & Bhutan Movie Database (BMDB).',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Film Association of Bhutan',
    alternateName: 'འབྲུག་གློག་བརྙན་ཚོགས་པ།',
    url: SITE_URL,
    foundingDate: '1989',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Thimphu',
      addressCountry: 'BT',
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F9FBFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd),
        }}
      />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
