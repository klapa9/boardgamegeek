import { nlNL } from '@clerk/localizations';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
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
  manifest: '/manifest.webmanifest?v=20261129',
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
      { url: '/favicon.ico?v=20261129', type: 'image/x-icon', sizes: '16x16 32x32 48x48' },
      { url: '/icons/favicon-16x16.png?v=20261129', type: 'image/png', sizes: '16x16' },
      { url: '/icons/favicon-32x32.png?v=20261129', type: 'image/png', sizes: '32x32' },
      { url: '/icons/icon-192x192.png?v=20261129', type: 'image/png', sizes: '192x192' },
      { url: '/icons/icon-512x512.png?v=20261129', type: 'image/png', sizes: '512x512' }
    ],
    apple: [{ url: '/icons/apple-touch-icon.png?v=20261129', sizes: '180x180', type: 'image/png' }],
    shortcut: ['/favicon.ico?v=20261129']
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
          <SiteHeader />
          {children}
          <SiteFooter />
        </ClerkProvider>
      </body>
    </html>
  );
}
