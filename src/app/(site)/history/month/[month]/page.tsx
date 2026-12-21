import { HubPage, hubMetadata, hubSlugs } from "@/components/history/hub-page";

type PageProps = { params: Promise<{ month: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await hubSlugs("month")).map((slug) => ({ month: slug }));
}

export async function generateMetadata({ params }: PageProps) {
  return hubMetadata("month", (await params).month);
}

export default async function Page({ params }: PageProps) {
  return <HubPage kind="month" slug={(await params).month} />;
}
