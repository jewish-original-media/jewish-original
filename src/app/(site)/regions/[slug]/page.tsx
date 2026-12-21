import { HubPage, hubMetadata, hubSlugs } from "@/components/history/hub-page";

type PageProps = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await hubSlugs("region")).map((slug) => ({ slug: slug }));
}

export async function generateMetadata({ params }: PageProps) {
  return hubMetadata("region", (await params).slug);
}

export default async function Page({ params }: PageProps) {
  return <HubPage kind="region" slug={(await params).slug} />;
}
