import type { MetadataRoute } from "next";

import {
  getHistoryIndex,
  getPublishedHistorySlugs,
} from "@/content/history/fetch";
import { collectHubs } from "@/content/history/hubs";
import {
  getPublishedPodcastShowSlugs,
  getPublishedPodcastSlugs,
} from "@/content/podcasts/fetch";
import { WRITING_PIECES } from "@/content/writing/pieces";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;

const PAGES = [
  "",
  "/history",
  "/today",
  "/podcasts",
  "/about",
  "/support",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // A failed read must fail the refresh, so Google keeps the last good sitemap
  // instead of seeing every story disappear.
  const [stories, entries, shows, episodes] = await Promise.all([
    getPublishedHistorySlugs(),
    getHistoryIndex(false),
    getPublishedPodcastShowSlugs(),
    getPublishedPodcastSlugs(),
  ]);
  const hubs = (["topic", "region", "month"] as const).flatMap((kind) =>
    collectHubs(entries, kind),
  );
  const at = (path: string, lastModified?: string) => ({
    url: `${siteConfig.url}${path}`,
    lastModified,
  });

  return [
    ...PAGES.map((path) => at(path)),
    ...hubs.map((hub) => at(hub.path)),
    ...WRITING_PIECES.map(({ slug, published }) =>
      at(`/writing/${slug}`, published),
    ),
    ...stories.map(({ slug, _updatedAt }) =>
      at(`/history/${slug}`, _updatedAt),
    ),
    ...shows.map(({ showSlug }) => at(`/podcasts/${showSlug}`)),
    ...episodes.map(({ showSlug, slug, _updatedAt }) =>
      at(`/podcasts/${showSlug}/${slug}`, _updatedAt),
    ),
  ];
}
