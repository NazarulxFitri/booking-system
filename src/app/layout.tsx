import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { SiteProvider } from '@/components/providers/SiteProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Aurelia Studio — Online Booking & Company Website',
  description:
    'Book services online with real-time slot availability or browse curated studio products.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider options={{ key: 'mui' }}>
          <SiteProvider>{children}</SiteProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
