import { HubPage, hubMetadata, hubSlugs } from "@/components/history/hub-page";

type PageProps = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await hubSlugs("topic")).map((slug) => ({ slug: slug }));
}

export async function generateMetadata({ params }: PageProps) {
  return hubMetadata("topic", (await params).slug);
}

export default async function Page({ params }: PageProps) {
  return <HubPage kind="topic" slug={(await params).slug} />;
}
