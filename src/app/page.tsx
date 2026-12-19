import { HomeView } from '@/components/public/HomeView';
import {
  getServerActiveOfferings,
  getServerHomePageContent,
} from '@/lib/serverSiteConfig';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [initialContent, initialOfferings] = await Promise.all([
    getServerHomePageContent(),
    getServerActiveOfferings(),
  ]);

  return <HomeView initialContent={initialContent} initialOfferings={initialOfferings} />;
}
