import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: 'My Games',
    description: siteConfig.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0c1529',
    theme_color: '#0c1529',
    lang: 'nl',
    icons: [
      {
        src: '/icons/icon-192x192.png?v=20261129',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icons/icon-512x512.png?v=20261129',
        sizes: '512x512',
        type: 'image/png'
      }
    ]
  };
}
