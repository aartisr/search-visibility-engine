import { MarketingPage } from '@/components/site/MarketingPage';

export default async function SlugPage({ params }) {
  const { slug } = await params;
  return <MarketingPage slug={slug} />;
}
