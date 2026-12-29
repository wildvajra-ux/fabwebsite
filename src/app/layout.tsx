import type { Metadata, Viewport } from 'next';
import { Oswald, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-oswald',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2C1A12',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://vercel.app'),
  title: {
    default: 'Film Association of Bhutan | འབྲུག་གློག་བརྙན་ཚོགས་པ།',
    template: '%s | Film Association of Bhutan',
  },
  description:
    'Official portal of the Film Association of Bhutan (FAB) — National Order of Merit (Gold) recipient. Explore Now Showing cinema schedules, Bhutan Movie Database (BMDB), film professionals, festivals, membership, and official notices.',
  keywords: [
    'Film Association of Bhutan',
    'FAB Bhutan',
    'འབྲུག་གློག་བརྙན་ཚོགས་པ།',
    'Bhutanese Movies',
    'Bhutan Movie Database',
    'BMDB',
    'Now Showing Thimphu',
    'Bhutan Film Professionals',
    'National Film Awards Bhutan',
  ],
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Film Association of Bhutan (FAB)',
    title: 'Film Association of Bhutan | འབྲུག་གློག་བརྙན་ཚོགས་པ།',
    description:
      'Discover Bhutanese cinema, Now Showing theatre schedules across Bhutan & abroad, verified film professionals, and official FAB announcements.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Film Association of Bhutan',
    alternateName: ['FAB', 'འབྲུག་གློག་བརྙན་ཚོགས་པ།'],
    url: 'https://vercel.app',
    logo: 'https://vercel.app',
    award: 'National Order of Merit (Gold)',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Thimphu',
      addressCountry: 'BT',
    },
  };

  return (
    <html lang="en" className={`${oswald.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#F9FBFC] text-zinc-900 antialiased selection:bg-[#2C1A12] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        {children}
      </body>
    </html>
  );
}
