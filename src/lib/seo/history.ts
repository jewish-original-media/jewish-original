import type { Metadata } from "next";

import type {
  HistoryEntry,
  HistoryEntrySummary,
} from "@/content/history/types";
import { formatHistoricalDate } from "@/lib/history/format-date";
import { serializeJsonLd } from "@/lib/seo/serialize";
import { describe } from "@/lib/seo/describe";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  publisherJsonLd,
  SHARE_IMAGES,
} from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

export function historyEntryUrl(slug: string) {
  return `${siteConfig.url}/history/${slug}`;
}

export function historyArchiveUrl() {
  return `${siteConfig.url}/history`;
}

const archiveTitle = "On This Day in Jewish History";
const archiveDescription =
  "What happened today in Jewish history? Read today’s story, find your birthday, and walk through the year with Jewish Original.";

export function buildHistoryArchiveMetadata(options: {
  browsing: boolean;
  preview: boolean;
  title?: string;
}): Metadata {
  return buildPageMetadata({
    title: options.title || archiveTitle,
    description: archiveDescription,
    path: "/history",
    index: !options.preview && !options.browsing,
    image: SHARE_IMAGES.history,
  });
}

export function buildHistoryArchiveJsonLd(entries: HistoryEntrySummary[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: archiveTitle,
    description: archiveDescription,
    url: historyArchiveUrl(),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    hasPart: entries.map((entry) => ({
      "@type": "Article",
      headline: entry.title,
      url: historyEntryUrl(entry.slug),
    })),
  };
}

const TITLE_MAX = 62;
const BRAND = ` | ${siteConfig.shortName}`;

/** The first version that fits in a search result, with the brand if it can. */
export function fitTitle(...titles: [string, ...string[]]) {
  return (
    titles
      .flatMap((title) => [`${title}${BRAND}`, title])
      .find((candidate) => candidate.length <= TITLE_MAX) ?? titles.at(-1)!
  );
}

/** The date and brand go in when they fit; the story's own title always does. */
export function historySearchTitle(
  entry: Pick<HistoryEntry, "title" | "historicalDate" | "entryKind">,
) {
  const { title } = entry;
  const date = entry.historicalDate;
  const day =
    entry.entryKind !== "recurringObservance" &&
    date?.precision === "day" &&
    date.calendarSystem === "gregorian"
      ? ` (${formatHistoricalDate(date, entry.entryKind)})`
      : "";
  return fitTitle(`${title}${day}`, title);
}

function bodyText(entry: HistoryEntry) {
  return entry.body
    .flatMap((block) =>
      block._type === "block" && Array.isArray(block.children)
        ? [block.children.map((child) => child.text ?? "").join("")]
        : [],
    )
    .join(" ")
    .slice(0, 600);
}

export function historyDescription(entry: HistoryEntry) {
  return (
    entry.seo?.description ||
    describe(entry.excerpt, bodyText(entry)) ||
    `${entry.title}: a story from On This Day in Jewish History.`
  );
}

export function buildHistoryMetadata(
  entry: HistoryEntry,
  preview: boolean,
): Metadata {
  const image = entry.primaryImage;
  const metadata = buildPageMetadata({
    title: entry.seo?.title || historySearchTitle(entry),
    absolute: true,
    description: historyDescription(entry),
    path: `/history/${entry.slug}`,
    index: !preview && !entry.seo?.noIndex,
    type: "article",
    image: image
      ? { url: image.asset.url, alt: image.alt }
      : SHARE_IMAGES.history,
  });
  return {
    ...metadata,
    // A share card shows the site name already, so it gets the plain title.
    openGraph: {
      ...metadata.openGraph,
      title: entry.seo?.openGraphTitle || entry.title,
    },
    twitter: { ...metadata.twitter, title: entry.title },
  };
}

export function buildHistoryJsonLd(entry: HistoryEntry) {
  const url = historyEntryUrl(entry.slug);
  const about = [
    ...entry.topics,
    ...entry.people,
    ...entry.places,
    ...entry.geographicRegions,
  ].map((item) => item.name);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: entry.title,
    description: historyDescription(entry),
    url,
    mainEntityOfPage: url,
    datePublished: entry._createdAt,
    dateModified: entry._updatedAt,
    temporalCoverage: formatHistoricalDate(
      entry.historicalDate,
      entry.entryKind,
      entry.observanceRule,
    ),
    author: publisherJsonLd,
    publisher: publisherJsonLd,
    about: about.length ? [...new Set(about)] : undefined,
    citation: entry.citations
      .filter((citation) => citation.verificationStatus === "verified")
      .map((citation) => citation.url || citation.title)
      .filter(Boolean),
    image:
      entry.primaryImage?.asset.url ??
      `${siteConfig.url}${SHARE_IMAGES.history.url}`,
  };
}

export { serializeJsonLd };

export function buildHistoryBreadcrumbJsonLd(entry?: {
  title: string;
  slug: string;
}) {
  const items = [
    { name: "Jewish Original", path: "/" },
    { name: "On This Day", path: "/history" },
  ];
  if (entry) {
    items.push({ name: entry.title, path: `/history/${entry.slug}` });
  }
  return breadcrumbJsonLd(items);
}
