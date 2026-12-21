import type { MetadataRoute } from "next";

import { getArchiveEntities } from "@/content/archive/entities";
import { getDurableArchiveRecords } from "@/content/archive/fetch";
import {
  archiveEntityHref,
  isArchiveEntityIndexable,
  recordsForArchiveEntity,
} from "@/content/archive/search";
import { getPublishedEventsIndex } from "@/content/events/fetch";
import { getPublishedHistorySlugs } from "@/content/history/fetch";
import { getPublishedOriginalSlugs } from "@/content/originals/fetch";
import {
  getPublishedPodcastShowSlugs,
  getPublishedPodcastSlugs,
} from "@/content/podcasts/fetch";
import { eventsNavEligible } from "@/features/ingest/select";
import { publicStaticSitemapPaths } from "@/lib/seo/site";
import { WRITING_PIECES } from "@/content/writing/pieces";
import { isSampleOriginal } from "@/lib/originals/display";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [
    historySlugs,
    podcastShows,
    podcastEpisodes,
    originalSlugs,
    archiveEntities,
    archiveRecords,
    events,
  ] = await Promise.all([
    getPublishedHistorySlugs().catch(() => []),
    getPublishedPodcastShowSlugs().catch(() => []),
    getPublishedPodcastSlugs().catch(() => []),
    getPublishedOriginalSlugs().catch(() => []),
    getArchiveEntities().catch(() => []),
    getDurableArchiveRecords().catch(() => []),
    getPublishedEventsIndex().catch(() => []),
  ]);

  const indexableEntities = archiveEntities.filter((entity) =>
    isArchiveEntityIndexable(
      entity.description,
      recordsForArchiveEntity(archiveRecords, entity.facetType, entity.slug)
        .length,
    ),
  );

  return [
    ...publicStaticSitemapPaths({
      includeEvents: eventsNavEligible(events),
    }).map((path) => ({
      url: path === "/" ? siteConfig.url : `${siteConfig.url}${path}`,
      changeFrequency:
        path === "/" || path === "/today" || path === "/news"
          ? ("daily" as const)
          : path === "/privacy"
            ? ("yearly" as const)
            : ("weekly" as const),
      priority:
        path === "/"
          ? 1
          : path === "/history"
            ? 0.9
            : path === "/today" || path === "/podcasts"
              ? 0.8
              : path === "/news"
                ? 0.6
                : path === "/about"
                  ? 0.5
                  : path === "/support"
                    ? 0.4
                    : 0.2,
    })),
    ...WRITING_PIECES.map(({ slug }) => ({
      url: `${siteConfig.url}/writing/${slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...historySlugs.map(({ slug }) => ({
      url: `${siteConfig.url}/history/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...podcastShows.map(({ showSlug }) => ({
      url: `${siteConfig.url}/podcasts/${showSlug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...podcastEpisodes.map(({ showSlug, slug }) => ({
      url: `${siteConfig.url}/podcasts/${showSlug}/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...originalSlugs
      .filter(({ slug }) => !isSampleOriginal(slug))
      .map(({ slug }) => ({
        url: `${siteConfig.url}/originals/${slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ...indexableEntities.map((entity) => ({
      url: `${siteConfig.url}${archiveEntityHref(
        entity.facetType,
        entity.slug,
      )}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
