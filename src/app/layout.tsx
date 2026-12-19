import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { SiteProvider } from '@/components/providers/SiteProvider';
import { getServerSiteConfig, safeMetadataBase } from '@/lib/serverSiteConfig';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getServerSiteConfig();
  const { seo, companyName, logoUrl } = config;

  const title = seo.siteTitle || `${companyName} — Online Booking & Company Website`;
  const description = seo.metaDescription || config.footer.description;
  const keywords = seo.keywords
    ? seo.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    : undefined;
  const shareImage = seo.ogImageUrl || logoUrl || undefined;
  const metadataBase = safeMetadataBase(seo.canonicalUrl);

  return {
    title,
    description,
    keywords,
    metadataBase,
    alternates: metadataBase ? { canonical: '/' } : undefined,
    robots: {
      index: seo.robotsIndex !== false,
      follow: seo.robotsIndex !== false,
    },
    icons: seo.faviconUrl ? { icon: seo.faviconUrl, apple: seo.faviconUrl } : undefined,
    openGraph: {
      type: 'website',
      siteName: companyName,
      title,
      description,
      url: metadataBase ? metadataBase.toString() : undefined,
      images: shareImage ? [{ url: shareImage, alt: title }] : undefined,
    },
    twitter: {
      card: shareImage ? 'summary_large_image' : 'summary',
      title,
      description,
      images: shareImage ? [shareImage] : undefined,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialSiteConfig = await getServerSiteConfig();

  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider options={{ key: 'mui' }}>
          <SiteProvider initialSiteConfig={initialSiteConfig}>{children}</SiteProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
