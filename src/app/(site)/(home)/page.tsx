import type { Metadata } from "next";

import { HomeView } from "@/components/site/home";
import { getHistoryIndex } from "@/content/history/fetch";
import { composeHomeHistory } from "@/features/homepage/history";
import { selectOnThisDay } from "@/lib/history/select-today";
import { buildPageMetadata } from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  title: "Jewish Original Media: Jewish History, Podcast and Games",
  absolute: true,
  description: siteConfig.description,
  path: "/",
});

export default async function HomePage() {
  const entries = await getHistoryIndex(false).catch(() => []);
  const { matches, today } = selectOnThisDay(entries);
  const { lead } = composeHomeHistory(entries, matches, today);

  return <HomeView entries={entries} lead={lead} />;
}
