import type { Metadata } from 'next';
import React from 'react';
import { AppProviders } from '@/src/components/providers/AppProviders';
import './globals.css';

export const metadata: Metadata = {
  title: 'Identity — Multi-Tenant Campus Management Platform',
  description:
    'Enterprise multi-tenant campus management platform with strict 2-level Main School and Branch hierarchy, unified role workspaces, and 7-day free trial self-registration.',
  icons: {
    icon: '/assets/aistudio/Identity_Logo_on_Blue_c69bd41f.png',
  },
  openGraph: {
    title: 'Identity — Multi-Tenant Campus Management Platform',
    description:
      'Enterprise multi-tenant campus management platform with strict 2-level Main School and Branch hierarchy, unified role workspaces, and 7-day free trial self-registration.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-indigo-100 selection:text-indigo-900">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
