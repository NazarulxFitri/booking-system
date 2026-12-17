import type { Metadata } from 'next';
import { AdminAuthProvider } from '@/components/admin/AdminAuthContext';
import { getServerSiteConfig } from '@/lib/serverSiteConfig';

export async function generateMetadata(): Promise<Metadata> {
  const config = await getServerSiteConfig();
  return {
    title: config.seo.adminPageTitle || `Admin Panel | ${config.companyName}`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
