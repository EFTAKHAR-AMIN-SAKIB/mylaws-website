import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Cinzel, Hind_Siliguri, Inter, Lora, Noto_Sans_Bengali, Noto_Serif_Bengali } from 'next/font/google';
import React, { Suspense } from 'react';
import './globals.css';
import { SITE_URL } from '@/lib/siteUrl';
import { AppProvider } from '@/components/AppContext';
import { AuthProvider } from '@/components/AuthContext';
import { AuthModal } from '@/components/AuthModal';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NavigationProgressBar } from '@/components/NavigationProgressBar';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { LANG_BOOT_SCRIPT } from '@/lib/langBoot';

// Self-hosted at build time (next/font): no request to Google from the browser, no render-blocking CSS.
// Anek Bangla (headings, the LCP element) and Hind Siliguri (body) are preloaded; Cinzel and Inter are not.
const anek = Anek_Bangla({ subsets: ['bengali', 'latin'], variable: '--font-anek', display: 'swap' });
const hind = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-hind', display: 'swap' });
const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', display: 'swap', preload: false });
// Bangla mode (2026-12-09): Noto Sans Bengali for reading text and Noto Serif Bengali for headings, which
// keep conjuncts and vowel signs clear at small sizes (see the html[lang='bn'] rules in globals.css).
const notoSansBn = Noto_Sans_Bengali({ subsets: ['bengali', 'latin'], variable: '--font-bn-sans', display: 'swap' });
const notoSerifBn = Noto_Serif_Bengali({ subsets: ['bengali', 'latin'], variable: '--font-bn-serif', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap', preload: false });
const lora = Lora({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-lora', display: 'swap', preload: false });

// No maximum-scale or user-scalable=no: people must be able to zoom (WCAG 1.4.4).
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FFFFFF',
};

export const metadata: Metadata = {
  // Every page names www.mylaws.app as its address, whichever host served it (canonical per route).
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: './' },
  title: 'MyLaws — Intelligent Legal Assistance for Every Citizen of Bangladesh',
  description:
    'Understand your rights, view verified statutory grounding, get clear action checklists, and prepare print-ready complaints and General Diary drafts.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'MyLaws',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${anek.variable} ${hind.variable} ${cinzel.variable} ${inter.variable} ${notoSansBn.variable} ${notoSerifBn.variable} ${lora.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOT_SCRIPT }} />
      </head>
      {/* Browser extensions add attributes to <body> before React starts; that is not a page error. */}
      <body suppressHydrationWarning className="min-h-screen bg-bg-light text-primary-light transition-colors duration-200 relative selection:bg-accent-light/20 selection:text-primary-light">
        <AppProvider>
          <AuthProvider>
            {/* Top Navigation Loading Bar for Moving Between Pages */}
            <Suspense fallback={null}>
              <NavigationProgressBar />
            </Suspense>

            {/* Main Application Shell */}
            <div className="min-h-screen flex flex-col pb-16 lg:pb-0 relative z-10">
              {children}
            </div>

            <AuthModal />
            <MobileBottomNav />
            <ServiceWorkerRegister />
          </AuthProvider>
        </AppProvider>
      </body>
    </html>
  );
}
