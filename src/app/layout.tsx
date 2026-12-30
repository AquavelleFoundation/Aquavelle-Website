// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

import type { Metadata, Viewport } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dev.aquavelle.in';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Aquavelle — For the living world.',
  description:
    'Local-first living aquatic ecosystems, botanical research, community stewardship, and responsible trade — crafted in Frosted Aqua Glassmorphism.',
  icons: {
    icon: [{ url: '/brand/aquavelle-mark.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    title: 'Aquavelle — Local-First Living World & Aquatic Workspace',
    description:
      'For the living world. Offline-first native desktop, mobile, tablet, foldable, and watch software for stewards, aquascapers, and field researchers.',
    url: siteUrl,
    siteName: 'Aquavelle',
    type: 'website',
  },
};

export const viewport: Viewport = {
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-appearance="dark" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
