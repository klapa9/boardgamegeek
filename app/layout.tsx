import { nlNL } from '@clerk/localizations';
import Link from 'next/link';
import Image from 'next/image';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import ProfileLauncher from '@/components/ProfileLauncher';
import PwaRegistration from '@/components/PwaRegistration';
import { createMetadata, siteConfig } from '@/lib/seo';

const defaultMetadata = createMetadata();

export const metadata: Metadata = {
  ...defaultMetadata,
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: {
    default: `${siteConfig.defaultTitle} | ${siteConfig.name}`,
    template: `%s | ${siteConfig.name}`
  },
  keywords: [
    'bordspelavond plannen',
    'bordspelavonden organiseren',
    'spelavond plannen',
    'bordspellenverzameling',
    'gezelschapsspellen organiseren',
    'beschikbaarheid prikken',
    'samen spellen kiezen'
  ],
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: siteConfig.name
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: [
      { url: '/icons/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icons/icon-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icons/icon-512x512.png', type: 'image/png', sizes: '512x512' }
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/icons/favicon-32x32.png']
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
  themeColor: '#0c1529'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" suppressHydrationWarning>
      <body>
        <ClerkProvider localization={nlNL} appearance={{ variables: { colorPrimary: '#14213d', borderRadius: '1rem' } }}>
          <PwaRegistration />
          <header className="vg-header"><div className="vg-wrap vg-bar">
            <Link href="/" className="vg-brand"><Image src="/brand/beeldmerk-op-donker.svg" alt="" width={38} height={38} />My Games</Link>
            <nav aria-label="My Games"><Link href="/spelavonden">Mijn spelavonden</Link><Link href="/collectie">Mijn collectie</Link><ProfileLauncher /></nav>
          </div></header>
          {children}
          <footer className="vg-footer"><div className="vg-wrap"><a href={process.env.NEXT_PUBLIC_WEBSITE_URL || 'https://vermeulengames.com'} aria-label="Naar de hoofdsite van Vermeulen Games">
            <Image src="/brand/logo-horizontaal-op-donker.svg" alt="Vermeulen Games" width={195} height={26} />
          </a><Link href="/">My Games</Link></div></footer>
        </ClerkProvider>
      </body>
    </html>
  );
}
