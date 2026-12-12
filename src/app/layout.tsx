import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { I18nProvider } from '../i18n/I18nContext.tsx';
import { ThemeProvider } from '../theme/ThemeContext.tsx';
import { SwRegister } from '../ui/components/SwRegister.tsx';
import './globals.css';

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const basePath =
  rawBasePath && rawBasePath !== '/' ? rawBasePath.replace(/\/+$/, '') : '';

export const metadata: Metadata = {
  title: 'உயிர் வேலிகள் (Uyir Veli) — ஐந்திணை உயிர் வேலி பரிந்துரை செயலி',
  description:
    'Ainthinai Bio-Fencing Knowledge Base & Recommendation Engine for Tamil Nadu Agroecology.',
  referrer: 'strict-origin-when-cross-origin',
  openGraph: {
    title: 'உயிர் வேலிகள் (Uyir Veli)',
    description:
      'Ainthinai Bio-Fencing Knowledge Base & Recommendation Engine for Tamil Nadu Agroecology.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'உயிர் வேலி',
  },
  icons: {
    icon: [{ url: `${basePath}/icon.svg`, type: 'image/svg+xml' }],
    apple: [{ url: `${basePath}/apple-touch-icon.png` }],
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  themeColor: '#1B5E20',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ta" suppressHydrationWarning>
      <head>
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src={`${basePath}/theme-init.js`} />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <I18nProvider>
            <SwRegister />
            {children}
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
