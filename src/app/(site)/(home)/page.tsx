import type { Metadata } from "next";

import { HomeView } from "@/components/site/home";
import { getHistoryIndex } from "@/content/history/fetch";
import { composeHomeHistory } from "@/features/homepage/history";
import { selectOnThisDay } from "@/lib/history/select-today";
import { siteConfig } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: siteConfig.name,
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export default async function HomePage() {
  const entries = await getHistoryIndex(false).catch(() => []);
  const { matches, today } = selectOnThisDay(entries);
  const { lead } = composeHomeHistory(entries, matches, today);

  return <HomeView entries={entries} lead={lead} />;
}
