import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import '@fontsource-variable/urbanist';
import '@fontsource-variable/space-grotesk';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import './theme.css';
import './landing.css';
import './study-landing.css';
import './vault.css';
import './app-vault.css';
import './app-shapes.css';
import './transitions.css';
import './bloom.css';
import './study.css';
import './orbit.css';
import './reader.css';
import './elements.css';
import './atlas.css';
import './clips.css';
import { Providers } from '@/components/providers';
import { PageTransitions } from '@/components/page-transitions';
import { Header, Footer } from '@/components/site-shell';
import { AkoCompanion } from '@/components/ako-companion';
import { ArtworkMotion } from '@/components/artwork-motion';
import { NotesDock } from '@/components/notes-dock';
import { siteUrl, siteDescription } from '@/lib/seo';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Akoizo | Free Science Olympiad Study Tools', template: '%s | Akoizo' },
  description: siteDescription,
  applicationName: 'Akoizo',
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  icons: { icon: [{ url: '/favicon.svg?v=rat-blue-1', type: 'image/svg+xml', sizes: 'any' }] },
};
const themeScript = `(function(){document.documentElement.dataset.entry='';try{var t=localStorage.getItem('akoizo-theme');document.documentElement.dataset.theme=t==='dark'?'dark':'light';var m=localStorage.getItem('akoizo-motion');document.documentElement.dataset.motion=m||(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on');}catch(e){document.documentElement.dataset.theme='light';}})();`;
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers>
          <ArtworkMotion />
          <AkoCompanion />
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header />
          <PageTransitions>{children}</PageTransitions>
          <NotesDock />
          <Footer />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
