import type { Metadata } from 'next';
import { ServicesView } from '@/components/public/ServicesView';
import {
  getServerActiveOfferings,
  getServerServicesPageContent,
  getServerSiteConfig,
} from '@/lib/serverSiteConfig';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getServerSiteConfig();
  const { seo, companyName, logoUrl } = config;

  const title = seo.servicesPageTitle || `Services & Products | ${companyName}`;
  const description = seo.servicesMetaDescription || seo.metaDescription;
  const shareImage = seo.ogImageUrl || logoUrl || undefined;

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: companyName,
      title,
      description,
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

export default async function ServicesPage() {
  const [initialContent, initialOfferings] = await Promise.all([
    getServerServicesPageContent(),
    getServerActiveOfferings(),
  ]);

  return <ServicesView initialContent={initialContent} initialOfferings={initialOfferings} />;
}
